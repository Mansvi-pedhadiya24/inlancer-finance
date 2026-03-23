from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.models.base import Base 
from datetime import datetime

class UserSession(Base):
    __tablename__ = "user_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    jwt_token = Column(String(500), nullable=False)
    expiry = Column(DateTime, default=datetime.utcnow, server_default=func.now(), nullable=False)
    
    status = Column(Integer, default=1) # 1=Active, 0=Logged Out
    
    
    created_at=Column(DateTime,server_default=func.now(),nullable=False)
    updated_at=Column(DateTime,onupdate=func.now())
    deleted_at=Column(DateTime,nullable=True) 