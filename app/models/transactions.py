from sqlalchemy import Column,Integer,String,DateTime,Float,ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.models.base import Base
from datetime import datetime  

class Transaction(Base):
    __tablename__="transaction"

    id=Column(Integer,primary_key=True,index=True)
    parent_id=Column(Integer,nullable=True)
    date = Column(DateTime ,default=datetime.utcnow, server_default=func.now(), nullable=False)

    # 1=debit , 2=credit parent 
    type=Column(Integer,default=1,nullable=False)

    # 1=direct , 2=between , 3=other
    mode=Column(Integer,nullable=False)

    to_userac_id=Column(Integer,ForeignKey("user_account.id"),nullable=True)
    from_userac_id=Column(Integer,ForeignKey("user_account.id"),nullable=True)

    from_sub_id=Column(Integer,ForeignKey("sub_accounts.id"),nullable=True)  
    to_sub_id=Column(Integer,ForeignKey("sub_accounts.id"),nullable=True)

    amount=Column(Integer,nullable=False)
    balance=Column(Float,nullable=False)
    details=Column(String(255),nullable=True)
    status=Column(Integer,default=1)

    created_at=Column(DateTime,server_default=func.now(),nullable=False)
    updated_at=Column(DateTime,onupdate=func.now())
    deleted_at=Column(DateTime,nullable=True) 

