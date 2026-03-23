from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.users import User
from app.models.user_session import UserSession
from app.core.config import settings
from datetime import datetime

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/users/login" 
)

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_email: str = payload.get("sub")
        
        if user_email is None:
            raise HTTPException(status_code=401, detail="Invalid token")

    except JWTError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    # 1. Database se User Fetch karein
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    user.last_seen=datetime.now()
    db.commit()

    # 2. SESSION VALIDATION (Decorator Logic)
    db_session = db.query(UserSession).filter(
        UserSession.jwt_token == token,
        UserSession.user_id == user.id,
        UserSession.status == 1
    ).first()

    if not db_session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, 
            detail="Session expired or logged out. Please login again."
        )

    # 3. Expiry Check (Optional but Recommended)
    if db_session.expiry < datetime.utcnow():
        db_session.status = 0 
        db.commit()
        raise HTTPException(status_code=401, detail="Session expired")

    return user

def admin_required(
    current_user: User = Depends(get_current_user)
):
    if not current_user.role_id or current_user.role_id != 1:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return current_user

