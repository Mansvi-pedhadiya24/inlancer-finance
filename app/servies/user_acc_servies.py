from sqlalchemy.orm import Session
from app.models.user_accounts import UserAccount
from app.schemas.user_account import UserAccountBase,UserAccountCreate,UserAccountResponse,UserAccountrListResponse,UserAccountUpdate
from datetime import datetime,timedelta
from sqlalchemy.orm import Session
import secrets
import random
import time

def generate_account_number():
    return int ("100" + str(random.randint(1000000 , 9999999)))

def generate_ac_id():
    return int(time.time())

#form create
def create_User_account(db: Session, user_data: UserAccountCreate):
    while True:
        temp_ac_no = int("100" + str(random.randint(1000000, 9999999)))
        temp_unique_id = random.randint(100000, 999999) 

        exists = db.query(UserAccount).filter(
            (UserAccount.ac_no == temp_ac_no) | 
            (UserAccount.ac_unique_id == temp_unique_id)
        ).first()
        
        if not exists:
            new_ac_no = temp_ac_no
            new_unique_id = temp_unique_id
            break

    db_user_account = UserAccount(
        user_id=user_data.user_id,
        user_name=user_data.user_name,
        status=user_data.status,
        ac_id=user_data.ac_id,
        ac_no=new_ac_no,
        ac_unique_id=new_unique_id
    )
    db.add(db_user_account) 
    db.commit()    
    db.refresh(db_user_account) 
    return db_user_account

#GET ALL USERS
def get_account(db:Session):
    return db.query(UserAccount).all()

#GET USER BY ID
def get_account_by_id(db: Session, user_account_id: int):
    return db.query(UserAccount).filter(UserAccount.id == user_account_id).first()


def update_user_account(db: Session, user_acc_id: int, user_data):
    user_account = get_account_by_id(db, user_acc_id)
    if not user_account:
        return None
    for key, value in user_data.dict(exclude_unset=True).items():
        setattr(user_account, key, value)
    db.commit()
    db.refresh(user_account)
    return user_account


def soft_delete_UserAccount(db:Session,id:int):
    user=db.query(UserAccount).filter(UserAccount.id==id).first()
    if not user:
        return False
    
    user.deleted_at=datetime.now()
    db.commit()
    return True

