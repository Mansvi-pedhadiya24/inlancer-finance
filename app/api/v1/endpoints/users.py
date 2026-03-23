from fastapi import APIRouter, Depends, HTTPException,Form,Request
from sqlalchemy.orm import Session
from fastapi.responses import HTMLResponse,RedirectResponse
from app.api.deps import get_current_user, admin_required , get_current_user
from app.db.session import get_db
from app.schemas.users import UserCreate, UserResponse, UserUpdate , ChangePassword ,UserListResponse,UserRegistration,ForgotPasswordRequest, ResetPasswordWithOTP
from app.servies import user_servies
from app.models.users import User
from datetime import datetime

from app.schemas.users import UserLogin
from app.core.security import create_access_token

from fastapi.templating import Jinja2Templates

from fastapi import WebSocket, WebSocketDisconnect
import json

from fastapi import File, UploadFile, Form

#admin

router = APIRouter(prefix="/users", tags=["Users"])

# @router.post("/create-users",response_model=UserResponse)
# def create(user:UserCreate,db:Session=Depends(get_db)):
#      return user_servies.create_user(db,user)


@router.post("/create-users", response_model=UserResponse)
def create(
    first_name: str = Form(...),
    last_name: str = Form(...),
    email: str = Form(...),
    phone_code: str = Form(...),
    contact: str = Form(...),
    password: str = Form(...),
    role_id: int = Form(1),
    status: int = Form(0),
    profile_image: UploadFile = File(None), # File yahan aayegi
    db: Session = Depends(get_db)
):
    user_data = {
        "first_name": first_name,
        "last_name": last_name,
        "email": email,
        "phone_code": phone_code,
        "contact": contact,
        "password": password,
        "role_id": role_id,
        "status": status
    }
    return user_servies.create_user(db, user_data, profile_image)


@router.get("/get-all/")
def get_all_users(
    db: Session = Depends(get_db),
    # admin: User = Depends(admin_required)
):
    return {
        "status":True,
        "message":"user fetched succeesfully",
        "data":user_servies.get_users(db)
    }
    

#grt by id
@router.get("/get-byid/{user_id}", response_model=UserListResponse)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(admin_required)
):
    user = user_servies.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "status":True,
        "message":"user fetched succeesfully",
        "data":[user]
    }

#update
@router.put("/update-user/{user_id}", response_model=UserListResponse)
def update_user(
    user_id: int,
    user: UserUpdate,
    db: Session = Depends(get_db),
    # admin: User = Depends(admin_required) 
):
    updated = user_servies.update_user(db, user_id, user)
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "status":True,
        "message":"user updated succeesfully",
        "data":[updated]
    }

@router.delete("/delete-user/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(admin_required)
):
    deleted = user_servies.soft_delete_user(db, user_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "status":True,
        "message":"user DELETED",
        "data":["admin deleted successfully"]
    }


#change
@router.put("/change-password")
def change_password(
    data:ChangePassword,
    db:Session=Depends(get_db),
    admin: User = Depends(admin_required)
):
    user=user_servies.change_password(
        db,
        data.email,
        data.new_password
    )
    if not user:
        raise HTTPException(
            status_code=404,detail="Email not found"
            )
    
    return {"Message":"Password changed successfully"}


@router.post("/login")
def login(data: UserLogin, db: Session = Depends(get_db)):
    
    user = user_servies.authenticate_user(db, data.email, data.password)
    
    if not user:
        raise HTTPException(status_code=401, detail="only Admin can required")

    
    if user.status == 1:
        raise HTTPException(status_code=403, detail="Account is inactive")
    elif user.status == 2:
        raise HTTPException(status_code=403, detail="Account is pending approval")

    
    access_token, expire = create_access_token(data={"sub": str(user.email),"role_id":user.role_id})

    from app.models.user_session import UserSession 
    new_session = UserSession(
        user_id=user.id,
        jwt_token=access_token,
        expiry=expire, 
        status=1
    )
    db.add(new_session)
    db.commit()
    
    return {
        "status": True,
        "access_token": access_token,
        "token_type": "bearer",
        "role":user.role_id,
        "user_detils":{
            "name":f"{user.first_name} {user.last_name}",
            "email":user.email
        }
    }

#registration
@router.post("/registration",response_model=UserRegistration)
def create(user:UserRegistration,db:Session=Depends(get_db)):
     return user_servies.registration(db,user)
   

#generte otp

@router.post("/forgot-password-otp")
def request_otp(data: ForgotPasswordRequest, db: Session = Depends(get_db)):
    # Check if user exists
    user = db.query(User).filter(User.email == data.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="Email not registered")
    
    otp = user_servies.generate_otp(db, data.email)
   
    print(f"DEBUG: OTP for {data.email} is {otp}")
    
    return {"status": True, "message": "OTP sent to email"}

@router.post("/reset-password-otp")
def reset_password(data: ResetPasswordWithOTP, db: Session = Depends(get_db)):
    result = user_servies.verify_otp_and_reset_password(
        db, data.email, data.otp, data.new_password
    )
    
    if not result["status"]:
        raise HTTPException(status_code=400, detail=result["message"])
        
    return {"status": True, "message": result["message"]}






