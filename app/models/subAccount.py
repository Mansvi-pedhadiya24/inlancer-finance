from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.models.base import Base

class SubAccount(Base):
    __tablename__ = "sub_accounts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False) # E.g., "SBI Bank Account"
    description = Column(String(255), nullable=True)
    
    # Financial 
    balance = Column(Float, default=0.0) # Current Balance: 12,34,567.00
    total_debit = Column(Float, default=0.0) # Total Withdraw
    total_credit = Column(Float, default=0.0) # Total Deposit
    
    # Relationships
    user_id = Column(Integer, ForeignKey("users.id"))
    ac_id = Column(Integer, ForeignKey("accounts.id")) # Account Type (Bank, Wallet, etc.)
    userac_id = Column(Integer, ForeignKey("user_account.id")) # Parent Account link

    created_at = Column(DateTime, default=datetime.utcnow)
    deleted_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, onupdate=datetime.utcnow)

    # Relationships for easy data fetching
    user = relationship("User")
    account_type = relationship("Account")