from fastapi import APIRouter, Depends, HTTPException,Form,Request
from sqlalchemy.orm import Session
from fastapi.responses import HTMLResponse,RedirectResponse
from app.api.deps import get_current_user, admin_required , get_current_user
from app.db.session import get_db
from app.schemas.accounts import AccountBase,AccountCreate,AccountListResponse,AccountResponse,AccountUpdate
from app.servies import account_servies
from app.models.accounts import Account
from datetime import datetime

router = APIRouter(tags=["Account"])

@router.post("/create-account",response_model=AccountResponse)
def create(account:AccountCreate,db:Session=Depends(get_db),
        #    admin: Account = Depends(admin_required)
):
     return account_servies.create_account(db,account)


@router.get("/get-all-/")
def get_all_users(
    db: Session = Depends(get_db),
    # admin: Account = Depends(admin_required)
):
    return {
        "status":True,
        "message":"user fetched succeesfully",
        "data":account_servies.get_account(db)
    }
    

#get by id
@router.get("/get-byid/{user_id}", response_model=AccountListResponse)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    # admin: Account = Depends(admin_required)

):
    user = account_servies.get_account_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "status":True,
        "message":"user fetched succeesfully",
        "data":[user]
    }

#update
@router.put("/update/{user_id}", response_model=AccountListResponse)
def update_user(
    user_id: int,
    user: AccountUpdate,
    db: Session = Depends(get_db),
    # admin: Account = Depends(admin_required)
    
):
    updated = account_servies.update_account(db, user_id, user)
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "status":True,
        "message":"user updated succeesfully",
        "data":[updated]
    }

@router.delete("/delete-account/{account_id}")
def delete_account(
    account_id: int,
    db: Session = Depends(get_db),
    admin: Account = Depends(admin_required)
):
    deleted = account_servies.soft_delete_account(db, account_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "status":True,
        "message":"user DELETED",
        "data":["admin deleted successfully"]
    }


@router.post("/create-account-for-user/{user_id}", response_model=AccountResponse)
def create_for_user(user_id: int, account: AccountCreate, db: Session = Depends(get_db)):
    return account_servies.create_account_for_user(db, account, user_id)

#specific users accounts


@router.get("/get-Userbyid/{user_id}", response_model=AccountListResponse)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
):
    user_accounts = account_servies.get_user_account_types(db, user_id) 
    
    if not user_accounts:
        raise HTTPException(status_code=404, detail="No accounts found for this user")
    
    return {
        "status": True,
        "message": "User accounts fetched successfully",
        "data": user_accounts  
    }
