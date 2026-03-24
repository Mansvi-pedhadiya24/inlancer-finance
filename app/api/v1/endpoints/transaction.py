from fastapi import APIRouter, Depends, HTTPException, status,Form
from sqlalchemy.orm import Session
from typing import List

from app.db.session import get_db
from app.schemas.transaction import MoneyTransfer, TransactionResponse, TransactionListResponse, TransactionCreate,TransactionUpdate
from app.api.deps import admin_required
from app.servies import transaction_servies
from app.api.deps import get_current_user
from app.models.users import User
from app.models.user_accounts import UserAccount
from app.models.transactions import Transaction
from sqlalchemy import func,case
from datetime import datetime, timedelta

import os
from fastapi import APIRouter, Depends, HTTPException, Response
from jinja2 import Environment, FileSystemLoader
from weasyprint import HTML

router = APIRouter(tags=["Transactions"])

# 1. TRANSFER MONEY 
@router.post("/transfer", response_model=dict)
def transfer_money(
    data: MoneyTransfer, 
    db: Session = Depends(get_db),
    # admin: UserAccount = Depends(admin_required)
):
    result = transaction_servies.process_transfer(db, data)
    
    if not result["status"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail=result["message"]
        )
    
    return {
        "status": True,
        "message": "Transfer successful",
        "data": result.get("transaction_id")
    }

# 2. ADD MONEY / DEPOSIT 
@router.post("/deposit", response_model=dict)
def deposit_money(
    id: int=Form(...), 
    amount: float=Form(...), 
    details: str = Form("Self Deposit"),
    sub_id: int = Form(None),
    db: Session = Depends(get_db),
    # current_user: User = Depends(get_current_user)
):
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than zero")
        
    result = transaction_servies.add_money(db, amount, details, id,sub_id)
    
    if not result["status"]:
        raise HTTPException(status_code=400, detail=result["message"])
        
    return {
        "status": True,
        "message": "Money added successfully",
        "data": {
            "id": result["data"].id,
            "amount": result["data"].amount,
            "balance": result["data"].balance,
            "details": result["data"].details
        }
    }

@router.get("/history/{account_id}")
def get_history(account_id: int, page: int = 1, limit: int = 5, db: Session = Depends(get_db)):
    result = transaction_servies.get_transaction_history(db, account_id, page, limit)
    return {"status": True, "data": result["transactions"], "total": result["total"]}

# 4. DETAILS
@router.get("/details/{transaction_id}")
def get_transaction_detail(
    transaction_id: int, 
    db: Session = Depends(get_db),
   admin: UserAccount = Depends(admin_required)
):

    result = transaction_servies.get_transaction_history(db, transaction_id)
    
    if not result:
        raise HTTPException(status_code=404, detail="Transaction not found")
        
    return result

#update 
@router.put("/update/{transaction_id}")
def update_transaction(
    transaction_id: int, 
    details: str, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    updated = transaction_servies.update_transaction_details(db, transaction_id, details)
    if not updated:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    return {
        "status": True,
        "message": "Transaction details updated successfully",
        "data": updated
    }

# delete
@router.delete("/delete/{transaction_id}")
def delete_transaction(
    transaction_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    success = transaction_servies.soft_delete_transaction(db, transaction_id)
    if not success:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    return{
        "status":True,
        "message":"Transction deleted"
    }

#withdraw

@router.post("/withdraw")
def withdraw(
    id:int=Form(...),
    amount:float=Form(...),
    details:str=Form("Withdrawal"),
    sub_id: int = Form(None),
    db:Session=Depends(get_db),
    # current_user: User = Depends(get_current_user)
):
    if amount<=0:
        raise HTTPException(status_code=400,detail="Amount must be positive")
    
    result=transaction_servies.withdraw_money(db,id,amount,details,sub_id)

    if not result["status"]:
        raise HTTPException(status_code=400,detail=result["message"])
    
    return{
        "status":True,
        "message":"Withdrawal successful",
        "data": {
            "transaction_id": result["data"].id,
            "new_balance": result["data"].balance
        }
    }

#check balance

@router.get("/balance/{account_no}")
def get_account_balance(
    account_no: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    account = db.query(UserAccount).filter(UserAccount.ac_no == account_no).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    return {
        "status": True,
        "account_no": account_no,
        "current_balance": account.balance
    }
    
#analytics
@router.get("/analytics")
def get_analytics(period: str = "weekly", db: Session = Depends(get_db)):
    now = datetime.utcnow()
    if period == "weekly":
        start_date = now - timedelta(days=7)
    elif period == "monthly":
        start_date = now - timedelta(days=30)
    else: 
        start_date = now - timedelta(days=365)

    stats_query = db.query(
        func.sum(Transaction.amount).label("total"),
        Transaction.type
    ).filter(Transaction.created_at >= start_date).group_by(Transaction.type).all()

    total_debits = sum(float(s.total or 0) for s in stats_query if str(s.type) == "1")
    total_credits = sum(float(s.total or 0) for s in stats_query if str(s.type) == "2")

    chart_query = db.query(
        func.date(Transaction.created_at).label("date"),
        func.sum(case((Transaction.type == 1, Transaction.amount), else_=0)).label("debit"),
        func.sum(case((Transaction.type == 2, Transaction.amount), else_=0)).label("credit")
    ).filter(Transaction.created_at >= start_date).group_by(func.date(Transaction.created_at)).all()

    formatted_chart = []
    for row in chart_query:
        if row.date:
            d = datetime.strptime(str(row.date), '%Y-%m-%d') if isinstance(row.date, str) else row.date
            day_label = d.strftime("%a")
        else:
            day_label = "N/A"

        formatted_chart.append({
            "name": day_label, 
            "debit": float(row.debit or 0),
            "credit": float(row.credit or 0)
        })

    return {
        "status": True,
        "stats": {
            "totalDebits": total_debits,
            "totalCredits": total_credits,
            "balance": total_credits - total_debits
        },
        "chart": formatted_chart if formatted_chart else [{"name": "No Data", "debit": 0, "credit": 0}]
    }

#recent
@router.get("/recent")
def get_recent_transactions(limit:int=5, db:Session=Depends(get_db)):
    transactions=db.query(Transaction).order_by(Transaction.created_at.desc()).limit(limit).all()

    return{
        "status":True,
        "data":transactions
    }

@router.get("/sub-history/{sub_id}")
def get_sub_history(sub_id: int, page: int = 1, limit: int = 10, db: Session = Depends(get_db)):
    result = transaction_servies.get_sub_account_history(db, sub_id, page, limit)
    return {
        "status": True, 
        "data": result["transactions"], 
        "total": result["total"]
    }


current_dir = os.path.dirname(os.path.abspath(__file__))
templates_path = os.path.join(current_dir, "..", "..", "..", "template")
print(f"Searching templates in: {os.path.abspath(templates_path)}")

env = Environment(loader=FileSystemLoader(templates_path))

# report download(pdf)
@router.get("/download-report/{transaction_id}")
def download_transaction_pdf(transaction_id: int, db: Session = Depends(get_db)):
    
    data = transaction_servies.get_transaction_for_pdf(db, transaction_id)
    
    if not data:
        raise HTTPException(status_code=404, detail="Transaction not found")

    try:
        template = env.get_template("report.html")
        rendered_html = template.render(data=data)

        pdf = HTML(string=rendered_html).write_pdf()

        return Response(
            content=pdf,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=Report_{transaction_id}.pdf"
            }
        )
    except Exception as e:
        print(f"PDF Error: {str(e)}")
        raise HTTPException(status_code=500, detail="Error generating PDF")