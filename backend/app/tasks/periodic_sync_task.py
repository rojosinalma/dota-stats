import logging
from .celery_app import celery_app
from ..database import SessionLocal
from ..models import User, SyncJob
from ..models.sync_job import JobStatus, JobType
from .sync_matches_task import sync_matches

logger = logging.getLogger(__name__)


@celery_app.task
def daily_incremental_sync():
    """Daily task to sync all users using incremental sync (new matches only)"""
    db = SessionLocal()
    try:
        users = db.query(User).all()
        logger.info(f"Starting daily incremental sync for {len(users)} users")

        for user in users:
            # Create incremental sync job
            sync_job = SyncJob(
                user_id=user.id,
                job_type=JobType.SYNC_INCREMENTAL,
                api_provider=user.api_provider,
                status=JobStatus.PENDING
            )
            db.add(sync_job)
            db.commit()
            db.refresh(sync_job)

            # Trigger incremental sync
            task = sync_matches.delay(user.id, sync_job.id, full_sync=False)
            sync_job.task_id = task.id
            db.commit()

            logger.info(f"Queued incremental sync for user {user.id}")

        return {"synced_users": len(users), "sync_type": "incremental"}
    finally:
        db.close()
