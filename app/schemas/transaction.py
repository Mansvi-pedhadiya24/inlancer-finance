from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# --- BASE SCHEMA ---
class TransactionBase(BaseModel):
    amount: float
    mode: int  # 1: Direct, 2: Between, 3: Other
    details: Optional[str] = None


class TransactionCreate(TransactionBase):
    type: int # 1: Debit, 2: Credit
    from_userac_id: Optional[int] = None
    to_userac_id: Optional[int] = None
    
#  for between users
class MoneyTransfer(BaseModel):
    from_account_id: int
    from_sub_id: Optional[int] = None
    
    to_account_id: int
    to_sub_id: Optional[int] = None

    amount: float
    details: Optional[str] = "Fund Transfer"

# --- UPDATE SCHEMA ---
class TransactionUpdate(BaseModel):
    details: Optional[str] = None
    status: Optional[int] = None # e.g., 1 to 0 if cancelled

# --- RESPONSE SCHEMA ---
class TransactionResponse(TransactionBase):
    id: int
    parent_id: Optional[int] = None
    date: datetime
    type: int
    from_userac_id: Optional[int] = None
    to_userac_id: Optional[int] = None
    balance: float
    status: int

# --- LIST RESPONSE ---
class TransactionListResponse(BaseModel):
    status: bool
    message: str
    data: List[TransactionResponse]

    class Config:
        from_attributes = True