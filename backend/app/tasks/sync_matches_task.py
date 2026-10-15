import asyncio
import logging
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional
from .celery_app import celery_app
from ..database import SessionLocal
from ..models import User, SyncJob
from ..models.sync_job import JobStatus
from ..services import DotaAPIService, SteamAuthService
from .sync_helpers import sync_matches as sync_matches_helper
from celery import Task

logger = logging.getLogger(__name__)


class DatabaseTask(Task):
    """Base task with database session"""
    _db: Optional[Session] = None

    @property
    def db(self) -> Session:
        if self._db is None:
            self._db = SessionLocal()
        return self._db

    def after_return(self, *args, **kwargs):
        if self._db is not None:
            self._db.close()
            self._db = None


@celery_app.task(base=DatabaseTask, bind=True)
def sync_matches(self, user_id: int, job_id: int, full_sync: bool = False):
    """
    Single-phase sync: Fetch match history and save complete matches.

    For Valve: Uses GetMatchHistory data only (no GetMatchDetails call)
    For OpenDota: Calls GetMatchDetails for each match immediately

    Args:
        user_id: User ID
        job_id: SyncJob ID
        full_sync: If True, sync all historical matches. If False, only new matches.
    """
    logger.info(f"Starting sync task for user_id={user_id}, job_id={job_id}, full_sync={full_sync}")

    db: Session = self.db
    steam_auth = SteamAuthService()

    # Get sync job
    sync_job = db.query(SyncJob).filter(SyncJob.id == job_id).first()
    if not sync_job:
        logger.error(f"Sync job {job_id} not found")
        return {"error": "Sync job not found"}

    # Update job status
    sync_job.status = JobStatus.RUNNING
    sync_job.started_at = datetime.utcnow()
    sync_job.task_id = self.request.id
    db.commit()
    logger.info(f"Job {job_id} status updated to RUNNING")

    try:
        # Get user
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            logger.error(f"User {user_id} not found")
            raise Exception("User not found")

        # Initialize API service with sync job's API provider
        dota_api = DotaAPIService(provider=sync_job.api_provider)
        logger.info(f"Using {sync_job.api_provider} API for user {user_id}, job {job_id}")

        account_id = steam_auth.steam_id_to_account_id(user.steam_id)
        logger.debug(f"Steam ID {user.steam_id} converted to account_id {account_id}")

        # Sync matches (single-phase)
        result = asyncio.run(sync_matches_helper(db, user, account_id, sync_job, dota_api, full_sync))

        # Update job status
        sync_job.status = JobStatus.COMPLETED
        sync_job.completed_at = datetime.utcnow()
        db.commit()

        logger.info(f"Job {job_id} completed successfully. Synced {result.get('matches_synced', 0)} matches ({result.get('matches_failed', 0)} failed)")
        return result

    except Exception as e:
        logger.error(f"Job {job_id} failed with error: {str(e)}", exc_info=True)
        sync_job.status = JobStatus.FAILED
        sync_job.error_message = str(e)
        sync_job.completed_at = datetime.utcnow()
        db.commit()
        raise
