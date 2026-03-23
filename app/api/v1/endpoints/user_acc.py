from fastapi import APIRouter, Depends, HTTPException,Form,Request
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user, admin_required , get_current_user
from app.schemas.user_account import UserAccountCreate,UserAccountResponse,UserAccountrListResponse,UserAccountUpdate
from app.servies import user_acc_servies
from app.models.user_accounts import UserAccount
from app.models.accounts import Account
from datetime import datetime

router = APIRouter(tags=["UserAccount"])

@router.post("/create-User-account",response_model=UserAccountResponse)
def create(account:UserAccountCreate,
           db:Session=Depends(get_db),
        #    admin: UserAccount = Depends(admin_required)
        ):
     return user_acc_servies.create_User_account(db,account)


@router.get("/get-all/")
def get_all_users(
    db: Session = Depends(get_db),
    admin: UserAccount = Depends(admin_required)
):
    return {
        "status":True,
        "message":"user fetched succeesfully",
        "data":user_acc_servies.get_account(db)
    }
    

#get by id
@router.get("/get-byid/{user_id}", response_model=UserAccountrListResponse)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: UserAccount = Depends(admin_required)

):
    user = user_acc_servies.get_account_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "status":True,
        "message":"user fetched succeesfully",
        "data":[user]
    }

#update
@router.put("/update-user/{user_id}", response_model=UserAccountrListResponse)
def update_user(
    user_id: int,
    user: UserAccountUpdate,
    db: Session = Depends(get_db),
    # admin: UserAccount = Depends(admin_required)
    
):
    updated = user_acc_servies.update_user_account(db, user_id, user)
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
    admin: UserAccount = Depends(admin_required)
):
    deleted = user_acc_servies.soft_delete_UserAccount(db, account_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "status":True,
        "message":"user DELETED",
        "data":["admin deleted successfully"]
    }


