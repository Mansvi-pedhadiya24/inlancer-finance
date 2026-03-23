from sqlalchemy import Column,Integer,String,DateTime,Boolean,ForeignKey
from sqlalchemy.sql import func 
from app.models.base import Base
from sqlalchemy.orm import relationship
import uuid

class User(Base):
    __tablename__="users"

    id=Column(Integer,primary_key=True,index=True)
    first_name = Column(String(255),nullable=False)
    last_name = Column(String(255),nullable=False)
    customer_id =Column(String, unique=True, default=lambda: f"BNK-{uuid.uuid4().hex[:6].upper()}")
    email=Column(String(255),nullable=False)
    
    phone_code = Column(String(10), default="+91", nullable=False)
    contact=Column(String(25),nullable=False)
    password=Column(String(255),nullable=False)
    status = Column(Integer, default=0)
    role_id = Column(Integer, default=1)  # 1 for Admin, 2 for user

    last_seen = Column(DateTime, server_default=func.now(), onupdate=func.now(), nullable=True)
    profile_image = Column(String(255), nullable=True)

    created_at=Column(DateTime,server_default=func.now(),nullable=False)
    updated_at=Column(DateTime,onupdate=func.now())
    deleted_at=Column(DateTime,nullable=True) 

    accounts = relationship("UserAccount", back_populates="user")

class UserOTP(Base):
    __tablename__ = "user_otps"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), index=True)
    otp = Column(String(255))
    expire_at = Column(DateTime)