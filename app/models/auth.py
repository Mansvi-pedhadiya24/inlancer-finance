from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm

from app.db.session import get_db
from app.servies import user_service
from app.core.security import create_access_token
from app.schemas.users import UserCreate

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register")
def register(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):
    # print("role",UserCreate.role)
    user_data.role="admin"
    return user_service.create_user(db, user_data)



@router.post("/login/")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = user_service.authenticate_user(
        db,
        form_data.username,   
        form_data.password
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token, expiry = create_access_token(
    {
        "sub": str(user.id)
    })
    user_service.create_user_session(
        db,
        user.id,
        token,
        expires_at=expiry
    )
    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_at":expiry,
    }





