from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.models import Module
from app.schemas.schemas import ModuleOut
from app.auth import get_current_user
from app.models.models import User

router = APIRouter(prefix="/modules", tags=["Modules"])


@router.get("", response_model=List[ModuleOut])
def get_modules(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Module).all()


@router.get("/{module_id}", response_model=ModuleOut)
def get_module(
    module_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    module = db.query(Module).filter(Module.id == module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")
    return module
