from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


# Auth schemas
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


# Module schemas
class ModuleOut(BaseModel):
    id: int
    title: str
    category: str
    difficulty: str
    description: str
    resource_link: Optional[str] = None

    class Config:
        from_attributes = True


# Progress schemas
class ProgressCreate(BaseModel):
    module_id: int
    status: str  # "pending" or "completed"


class ProgressOut(BaseModel):
    id: int
    user_id: int
    module_id: int
    status: str
    updated_at: datetime
    module: ModuleOut

    class Config:
        from_attributes = True


class DashboardStats(BaseModel):
    total_topics: int
    devops_topics: int
    aws_topics: int
    completed_topics: int
    pending_topics: int
    progress_percentage: float
