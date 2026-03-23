from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from enum import IntEnum

class AccountBase(BaseModel):
    name: str
    description : Optional[str] = None
    


class AccountCreate(AccountBase):
    pass 

class AccountResponse (BaseModel):
    id:int
    name:str
    # status:int
    description: str
    
   
class AccountListResponse(BaseModel):
    status:bool
    message:str
    data:list[AccountResponse]
    
class AccountUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class Config:
    from_attributes=True

