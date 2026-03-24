from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from enum import IntEnum
from datetime import datetime
from app.models.users import User

class UserBase(BaseModel):
    first_name: str
    last_name: str
    # customer_id: str
    email: EmailStr
    phone_code:str
    contact:int
    password:str
    role_id:int
    status:int
    profile_image:str 

class UserCreate(UserBase):
    pass 

class UserResponse (BaseModel):
    id:int
    first_name:str
    last_name:str
    customer_id:str
    email:EmailStr
    phone_code:str
    contact:str
    last_seen: Optional[datetime] = None 
    profile_image: Optional[str] = None   

class UserListResponse(BaseModel):
    status:bool
    message:str
    data:list[UserResponse]
    
class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    email: Optional[EmailStr] = None
    contact: Optional[str] = None
    profile_image: Optional[str] = None
    password: Optional[str] = None

class ChangePassword(BaseModel):
    email:EmailStr
    new_password:str=Field(...,min_length=6)

class ForgotPasswordRequest(BaseModel):
    email:EmailStr

class ResetPasswordRequests(BaseModel):
    token:str
    new_password:str


class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserRegistration(BaseModel):
    first_name:str
    last_name:str
    email:EmailStr
    password:str
    status:int
    role_id:int

class RegistrationResponse(BaseModel):
    id:int
    first_name:str
    last_name:str
    email:EmailStr

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordWithOTP(BaseModel):
    email: EmailStr
    otp: str
    new_password: str
     
    
class Config:
    from_attributes=True

