from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class SubAccountBase(BaseModel):
    name: str
    description: Optional[str] = None
    balance: float = 0.0
    user_id: int
    ac_id: int
    # userac_id: int

class SubAccountCreate(SubAccountBase):
    pass

class SubAccountUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    balance: Optional[float] = None

class SubAccountResponse(SubAccountBase):
    id: int
    total_debit: float
    total_credit: float
    created_at: datetime
    deleted_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class SubAccountListResponse(BaseModel):
    status: bool
    message: str
    data: List[SubAccountResponse]