from sqlalchemy import Column,Integer,String,DateTime,Boolean,ForeignKey
from sqlalchemy.sql import func 
from app.models.base import Base
from sqlalchemy.orm import relationship

class Registration(Base):
    __tablename__="registration"

    id=Column(Integer,primary_key=True,index=True)
    first_name = Column(String(255),nullable=False)
    last_name = Column(String(255),nullable=False)
    email=Column(String(255),nullable=False)
    password=Column(String(255),nullable=False)
    status = Column(Integer, default=0)

    role_id = Column(Integer, default=1)# 1 for Admin, 2 for user
    
    created_at=Column(DateTime,server_default=func.now(),nullable=False)
    updated_at=Column(DateTime,onupdate=func.now())
    deleted_at=Column(DateTime,nullable=True) 

    

