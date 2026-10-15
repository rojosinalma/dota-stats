from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from ..database import get_db
from ..models import User
from ..schemas import UserResponse
from .auth import get_current_user

router = APIRouter(prefix="/user", tags=["user"])


class UpdateAPIProviderRequest(BaseModel):
    api_provider: str  # "valve" or "opendota"


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    user: User = Depends(get_current_user),
):
    """Get current user information"""
    return user


@router.patch("/api-provider")
async def update_api_provider(
    request: UpdateAPIProviderRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update user's API provider preference"""
    if request.api_provider not in ["valve", "opendota"]:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Invalid API provider. Must be 'valve' or 'opendota'")

    user.api_provider = request.api_provider
    db.commit()

    return {"api_provider": user.api_provider, "message": "API provider updated successfully"}
