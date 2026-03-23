from sqlalchemy import Column,Integer,String,DateTime,Float,Text
from sqlalchemy.sql import func 
from app.models.base import Base
from sqlalchemy.orm import relationship

class Account(Base):
    __tablename__="accounts"

    id=Column(Integer,primary_key=True,index=True)
    name = Column(String(255),nullable=False)
    status=Column(Integer,default=0,nullable=False)

    description = Column(Text, nullable=True)
    
    created_at=Column(DateTime,server_default=func.now(),nullable=False)
    updated_at=Column(DateTime,onupdate=func.now())
    deleted_at=Column(DateTime,nullable=True) 
    
    