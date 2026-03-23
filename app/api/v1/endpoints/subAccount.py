from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.models.transactions import Transaction
from app.models.subAccount import SubAccount
from app.db.session import get_db
from app.schemas.subAccount import (
    SubAccountCreate, 
    SubAccountUpdate, 
    SubAccountResponse, 
    SubAccountListResponse
)
from app.servies import subAccount_servies
from sqlalchemy import func,case
from datetime import datetime,timedelta

router = APIRouter(prefix="/sub-accounts", tags=["Sub Accounts"])

@router.get("/all/performance-summary")
def get_global_performance(db: Session = Depends(get_db)):
    try:
        summary = subAccount_servies.get_global_performance(db)
        return summary
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 1. CREATE: 
# @router.post("/", response_model=SubAccountResponse)
# def create_sub_account(sub_data: SubAccountCreate, db: Session = Depends(get_db)):
#     result = subAccount_servies.create_sub_account(db, sub_data)
#     if not result:
#         raise HTTPException(status_code=400, detail="Failed to create sub-account")
#     return result

# 2. GET ALL: 
@router.get("/user-account/{userac_id}", response_model=SubAccountListResponse)
def get_user_sub_accounts(userac_id: int, db: Session = Depends(get_db)):
    accounts = subAccount_servies.get_sub_accounts_by_user_acc(db, userac_id)
    return {
        "status": True,
        "message": "Sub-accounts list fetched successfully",
        "data": accounts
    }

# 3. GET SINGLE:
@router.get("/{id}", response_model=SubAccountResponse)
def get_sub_account_details(id: int, db: Session = Depends(get_db)):
    sub = subAccount_servies.get_sub_account_by_id(db, id)
    if not sub:
        raise HTTPException(status_code=404, detail="Sub-account not found")
    return sub

# 4. UPDATE:
@router.put("/{id}", response_model=SubAccountResponse)
def update_sub_account(id: int, sub_data: SubAccountUpdate, db: Session = Depends(get_db)):
    updated = subAccount_servies.update_sub_account(db, id, sub_data)
    if not updated:
        raise HTTPException(status_code=404, detail="Update failed")
    return updated

# 5. SOFT DELETE: 
@router.delete("/{id}")
def delete_sub_account(id: int, db: Session = Depends(get_db)):
    success = subAccount_servies.soft_delete_sub_account(db, id)
    if not success:
        raise HTTPException(status_code=404, detail="Sub-account not found")
    return {"status": True, "message": "Sub-account deleted successfully"}

@router.post("/User_subAccount/", response_model=SubAccountResponse)
def create_sub_account(sub_data: SubAccountCreate, db: Session = Depends(get_db)):
    
    result = subAccount_servies.create_sub_account_by_user(
        db=db,
        user_id=sub_data.user_id,
        ac_id=sub_data.ac_id,  
        name=sub_data.name,
        balance=sub_data.balance,
        description=sub_data.description
    )
    
    if not result:
        raise HTTPException(
            status_code=400, 
            detail="User account not found"
        )
        
    return result

# @router.post("/User_subAccount/", response_model=SubAccountResponse)
# def create_sub_account(sub_data: SubAccountCreate, db: Session = Depends(get_db)):
    
#     result = subAccount_servies.create_sub_account_by_user(
#         db=db,
#         user_id=sub_data.user_id,
#         name=sub_data.name,
#         balance=sub_data.balance,
#         description=sub_data.description
#     )
    
#     if not result:
       
#         raise HTTPException(
#             status_code=400, 
#             detail="User account not found"
#         )
        
#     return result


@router.get("/performance-summary/{user_id}")
def get_performance(user_id:int,db:Session=Depends(get_db)):
    try:
        summary = subAccount_servies.get_performance_summary(db, user_id)
        return summary
    except Exception as e:
        raise HTTPException(status_code=500,detail=str(e))

@router.get("/user/{user_id}", response_model=SubAccountListResponse)
def get_sub_accounts_by_user(user_id: int, db: Session = Depends(get_db)):
   
    accounts = subAccount_servies.get_sub_accounts_by_user(db, user_id)
    if not accounts:
        return {"status": True, "message": "No accounts found", "data": []}
    
    return {
        "status": True,
        "message": "Sub-accounts list fetched successfully",
        "data": accounts
    }

@router.get("/all/bank-grouping")
def get_all_bank_grouping(db: Session = Depends(get_db)):
    try:
        data = subAccount_servies.get_bank_wise_grouping(db)
        return {
            "status": True,
            "message": "Bank-wise grouping fetched successfully",
            "data": data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/all/weeklySummery")
def get_cash_flow(db: Session = Depends(get_db)):
    try:
        data = subAccount_servies.get_weekly_cash_flow(db)
        return {
            "status": True,
            "data": data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    

#account wise--report
@router.get("/all/account-wise-report")
def get_account_wise_report(db: Session = Depends(get_db)):
    try:
        data = subAccount_servies.get_account_wise_global_report(db)
        return {
            "status": True,
            "message": "Account-wise global report fetched successfully",
            "data": data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
#user wise -- report
@router.get("/all/user-wise-report")
def get_user_wise_report(db: Session = Depends(get_db)):
    try:
        data = subAccount_servies.get_user_wise_global_report(db)
        return {
            "status": True,
            "message": "User-wise report fetched successfully",
            "data": data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))