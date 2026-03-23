from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from enum import IntEnum

class UserAccountBase(BaseModel):
    user_id: int
    user_name: str
    ac_id: int
    status:int
    

class UserAccountCreate(UserAccountBase):
    pass 

class UserAccountResponse (BaseModel):
    id:int
    user_id: int
    ac_id: int
    ac_no: int
    balance: float = 0.0
    user_name: str
    ac_unique_id: int
    status:int
    
class UserAccountrListResponse(BaseModel):
    status:bool
    message:str
    data:list[UserAccountResponse]
    
class UserAccountUpdate(BaseModel):
    user_id:Optional[int]=None
    ac_id: Optional[int]=None
    ac_no: Optional[int]=None
    user_name: Optional[str]=None
    balance: Optional[float]=None
    ac_unique_id: Optional[str]=None
    status:Optional[int]=None


class Config:
    from_attributes=True

