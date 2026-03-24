from sqlalchemy.orm import Session
from app.models.users import User,UserOTP
from app.models.registration import Registration
from app.schemas.users import UserCreate,UserResponse,UserUpdate,UserListResponse,UserRegistration
from datetime import datetime,timedelta
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from fastapi import HTTPException
import uuid

from app.core.security import hash_password,verify_password
from datetime import datetime,timedelta
import secrets
import os
import shutil

UPLOAD_DIR = "static/profile_pics"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def create_user(db: Session, user_data: UserCreate, profile_image=None):
    image_path = None
    if profile_image:
        # Unique file name banayein
        file_extension = profile_image.filename.split(".")[-1]
        file_name = f"{uuid.uuid4().hex}.{file_extension}"
        image_path = os.path.join(UPLOAD_DIR, file_name)
        
        # File ko save karein
        with open(image_path, "wb") as buffer:
            shutil.copyfileobj(profile_image.file, buffer)

    generated_id = f"BNK-{uuid.uuid4().hex[:8].upper()}"
    
    db_user = User(
        first_name=user_data["first_name"],
        last_name=user_data["last_name"],
        customer_id=generated_id,
        email=user_data["email"],
        phone_code=user_data["phone_code"],
        contact=user_data["contact"],
        password=hash_password(user_data["password"]),
        status=user_data["status"],
        role_id=user_data["role_id"],
        profile_image=image_path
    )
    db.add(db_user) 
    db.commit()     
    db.refresh(db_user) 
    return db_user

#GET ALL USERS
def get_users(db:Session):
    return db.query(User).all()

#GET USER BY ID
def get_user_by_id(db: Session, users_id: int):
    return db.query(User).filter(User.id == users_id).first()


def update_user(db: Session, users_id: int, user_data):
    user = get_user_by_id(db, users_id)
    if not user:
        return None
    for key, value in user_data.dict(exclude_unset=True).items():
        setattr(user, key, value)
    db.commit()
    db.refresh(user)
    return user


def soft_delete_user(db:Session,id:int):
    user=db.query(User).filter(User.id==id).first()
    if not user:
        return False
    
    user.deleted_at=datetime.now()
    db.commit()
    return True

def authenticate_user(db: Session, email: str, password: str):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        return None
    
    if not verify_password(password, user.password):
        return None
    
    if user.deleted_at:
        return None
        
    user.last_seen = datetime.now()
    db.commit()
    db.refresh(user)

    return user 


#change Password
def change_password(
  db:Session,
  email:str,
  new_password:str      
):
    user=db.query(User).filter(User.email==email).first()
    print(user)

    if not user:
        return None
    
    user.password = hash_password(new_password)
    db.commit()
    db.refresh(user)
    return user

#registration
def registration(db: Session, user_data: UserRegistration):
    db_user = Registration(
        first_name=user_data.first_name,
        last_name=user_data.last_name,
        email=user_data.email,
        password=hash_password(user_data.password),
        status=user_data.status,
        role_id=user_data.role_id
    )
    db.add(db_user) 
    db.commit()    
    db.refresh(db_user) 
    return db_user

#generte otp
def generate_otp(db: Session, email: str):
    
    otp_code = str(secrets.randbelow(899999) + 100000)
    expire_time = datetime.now() + timedelta(minutes=10) 
    
    db_otp = UserOTP(email=email, otp=otp_code, expire_at=expire_time)
    db.add(db_otp)
    db.commit()
    return otp_code

# OTP Verify 
def verify_otp_and_reset_password(db: Session, email: str, otp: str, new_password: str):
    
    db_otp = db.query(UserOTP).filter(
        UserOTP.email == email, 
        UserOTP.otp == otp
    ).first()

    if not db_otp:
        return {"status": False, "message": "Invalid OTP"}

    if datetime.now() > db_otp.expire_at:
        return {"status": False, "message": "OTP Expired"}

   
    user = db.query(User).filter(User.email == email).first()
    if user:
        user.password = hash_password(new_password)
        db.commit()
        return {"status": True, "message": "Password updated successfully"}
    
    return {"status": False, "message": "User not found"}

    # update last_seen

def update_last_seen(db: Session, user_id: int):
    user = db.query(User).filter(User.id == user_id).first()
    if user:
        user.last_seen = datetime.now()
        db.commit()






