from sqlalchemy import Column,Integer,String,DateTime,Float,ForeignKey,SmallInteger,BigInteger
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.models.base import Base

class UserAccount(Base):
    __tablename__="user_account"

    id=Column(Integer,primary_key=True,index=True)
    user_id=Column(Integer,ForeignKey("users.id"),nullable=False)
    ac_id=Column(Integer,unique=True,nullable=False)
    ac_no = Column(BigInteger, unique=True, index=True) 
    ac_unique_id = Column(BigInteger, unique=True,nullable=False)
    status=Column(SmallInteger,default=0,nullable=False)

    user_name = Column(String(255), nullable=False) 
    balance = Column(Float, default=0.0)

    total_debit = Column(Float, default=0.0)
    total_credit = Column(Float, default=0.0)

    created_at=Column(DateTime,server_default=func.now(),nullable=False)
    updated_at=Column(DateTime,onupdate=func.now())
    deleted_at=Column(DateTime,nullable=True) 


    user = relationship("User", back_populates="accounts")
    
