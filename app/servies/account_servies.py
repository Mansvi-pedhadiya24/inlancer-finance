from sqlalchemy.orm import Session
from app.models.accounts import Account
from app.models.subAccount import SubAccount
from app.models.user_accounts import UserAccount
from app.schemas.accounts import AccountBase,AccountCreate,AccountListResponse,AccountResponse,AccountUpdate
from datetime import datetime,timedelta
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from fastapi import HTTPException
from sqlalchemy import func


import secrets

#form create
def create_account(db: Session, user_data: AccountCreate):
    db_account = Account(
        name=user_data.name,
        description=user_data.description
    )
    db.add(db_account) 
    db.commit()    
    db.refresh(db_account) 
    return db_account

#GET ALL USERS
def get_account(db:Session):
    return db.query(Account).all()

#GET USER BY ID
def get_account_by_id(db: Session, account_id: int):
    return db.query(Account).filter(Account.id == account_id).all()


def update_account(db: Session, account_id: int, user_data):
    account = get_account_by_id(db, account_id)
    if not account:
        return None
    for key, value in user_data.dict(exclude_unset=True).items():
        setattr(account, key, value)
    db.commit()
    db.refresh(account)
    return account



def soft_delete_account(db:Session,id:int):
    user=db.query(Account).filter(Account.id==id).first()
    if not user:
        return False
    
    user.deleted_at=datetime.now()
    db.commit()
    return True

# def get_user_account_types(db: Session, user_id: int):
#     results = db.query(Account.id, Account.name, Account.description) \
#                 .join(UserAccount, UserAccount.ac_id == Account.id) \
#                 .filter(UserAccount.user_id == user_id) \
#                 .all()

#     return [{"id": r.id, "name": r.name, "description": r.description, "balance":r.balance} for r in results]



def get_user_account_types(db: Session, user_id: int):
   
    results = db.query(
        Account.id, 
        Account.name, 
        Account.description,
        func.sum(SubAccount.balance).label("total_balance") 
    ).join(UserAccount, UserAccount.ac_id == Account.id) \
     .outerjoin(SubAccount, (SubAccount.ac_id == Account.id) & (SubAccount.user_id == user_id)) \
     .filter(UserAccount.user_id == user_id) \
     .group_by(Account.id, Account.name, Account.description) \
     .all()

    return [
        {
            "id": r.id, 
            "name": r.name, 
            "description": r.description, 
            "balance": float(r.total_balance or 0) 
        } for r in results
    ]

# specific add account
def create_account_for_user(db: Session, user_data: AccountCreate, user_id: int):

    db_account = Account(
        name=user_data.name,
        description=user_data.description
    )
    db.add(db_account)
    db.commit()
    db.refresh(db_account)

    user_link = UserAccount(
        user_id=user_id,
        ac_id=db_account.id,
        status=1
    )
    db.add(user_link)
    db.commit()
    
    return db_account