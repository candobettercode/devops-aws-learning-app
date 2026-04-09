from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.models import Progress, Module
from app.schemas.schemas import ProgressCreate, ProgressOut, DashboardStats
from app.auth import get_current_user
from app.models.models import User

router = APIRouter(prefix="/progress", tags=["Progress"])


@router.post("", response_model=ProgressOut)
def upsert_progress(
    payload: ProgressCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    module = db.query(Module).filter(Module.id == payload.module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")

    if payload.status not in ("pending", "completed"):
        raise HTTPException(status_code=400, detail="Status must be 'pending' or 'completed'")

    existing = (
        db.query(Progress)
        .filter(Progress.user_id == current_user.id, Progress.module_id == payload.module_id)
        .first()
    )
    if existing:
        existing.status = payload.status
        db.commit()
        db.refresh(existing)
        return existing

    progress = Progress(user_id=current_user.id, module_id=payload.module_id, status=payload.status)
    db.add(progress)
    db.commit()
    db.refresh(progress)
    return progress


@router.get("/dashboard", response_model=DashboardStats)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total = db.query(Module).count()
    devops = db.query(Module).filter(Module.category == "DevOps").count()
    aws = db.query(Module).filter(Module.category == "AWS").count()

    completed = (
        db.query(Progress)
        .filter(Progress.user_id == current_user.id, Progress.status == "completed")
        .count()
    )
    pending = total - completed
    pct = round((completed / total * 100), 1) if total > 0 else 0.0

    return DashboardStats(
        total_topics=total,
        devops_topics=devops,
        aws_topics=aws,
        completed_topics=completed,
        pending_topics=pending,
        progress_percentage=pct,
    )


@router.get("/{user_id}", response_model=List[ProgressOut])
def get_user_progress(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    return db.query(Progress).filter(Progress.user_id == user_id).all()
