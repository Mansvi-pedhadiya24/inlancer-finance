from sqlalchemy import func,case
from sqlalchemy.orm import Session
from app.models.subAccount import SubAccount
from app.models.transactions import Transaction
from app.models.user_accounts import UserAccount
from app.models.accounts import Account
from app.models.users import User
from app.schemas.subAccount import SubAccountCreate, SubAccountUpdate
from datetime import datetime,timedelta
from sqlalchemy.exc import SQLAlchemyError

# GET ALL SUB-ACCOUNTS 
def get_all_sub_accounts(db: Session):
    return db.query(SubAccount).filter(SubAccount.deleted_at == None).all()

# GET SUB-ACCOUNT BY ID
def get_sub_account_by_id(db: Session, sub_id: int):
    return db.query(SubAccount).filter(
        SubAccount.id == sub_id, 
        SubAccount.deleted_at == None
    ).first()

# UPDATE SUB-ACCOUNT
def update_sub_account(db: Session, sub_id: int, sub_data: SubAccountUpdate):
    db_sub = get_sub_account_by_id(db, sub_id)
    if not db_sub:
        return None
    
    update_data = sub_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_sub, key, value)
    
    db.commit()
    db.refresh(db_sub)
    return db_sub

# SOFT DELETE 
def soft_delete_sub_account(db: Session, sub_id: int):
    db_sub = db.query(SubAccount).filter(SubAccount.id == sub_id).first()
    if not db_sub:
        return False
    
    db_sub.deleted_at = datetime.now()
    db.commit()
    return True


def update_sub_account_balance(db: Session, sub_id: int, amount: float, type: str):
    db_sub = get_sub_account_by_id(db, sub_id)
    if not db_sub:
        return None
    
    if type == "credit": # Deposit
        db_sub.balance += amount
        db_sub.total_credit += amount
    elif type == "debit": # Withdraw
        db_sub.balance -= amount
        db_sub.total_debit += amount
        
    db.commit()
    db.refresh(db_sub)
    return db_sub

def get_sub_accounts_by_user(db: Session, user_id: int):
    return db.query(SubAccount).filter(
        SubAccount.user_id == user_id,
        SubAccount.deleted_at==None
        ).all()

def get_sub_accounts_by_user_acc(db: Session, userac_id: int):
    return db.query(SubAccount).filter(
        SubAccount.userac_id == userac_id,
        SubAccount.deleted_at == None
    ).all()

def get_global_performance(db: Session):
    deposit_sum = db.query(func.sum(Transaction.amount)).filter(
        Transaction.type == 2
    ).scalar() or 0

    withdraw_sum = db.query(func.sum(Transaction.amount)).filter(
        Transaction.type == 1
    ).scalar() or 0

    return {
        "total_deposit": float(deposit_sum),
        "total_withdraw": float(withdraw_sum),
        "net_balance": float(deposit_sum - withdraw_sum)
    }

#specific user
def create_sub_account_by_user(db:Session, user_id:int, ac_id:int ,name:str, balance:float , description:str = None):
    try:
               
        account_info = db.query(UserAccount.id, UserAccount.ac_id).\
            filter(UserAccount.user_id == user_id, UserAccount.ac_id==ac_id).\
            first()

        if not account_info:
            return None

        db_sub_account = SubAccount(
            name=name,
            description=description,
            balance=balance,
            user_id=user_id,
            userac_id=account_info.id, 
            ac_id=account_info.ac_id,  
            total_debit=0.0,
            total_credit=0.0
        )
        
        db.add(db_sub_account)
        db.commit()
        db.refresh(db_sub_account)
        return db_sub_account
    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
        return None

def get_performance_summary(db: Session, user_id: int):
    sub_account_ids = db.query(SubAccount.id).filter(
        SubAccount.user_id == user_id,
        SubAccount.deleted_at == None
    ).all()
    
    ids = [sa_id[0] for sa_id in sub_account_ids]

    if not ids:
        return {"total_deposit": 0.0, "total_withdraw": 0.0, "net_balance": 0.0}

    deposit_sum = db.query(func.sum(Transaction.amount)).filter(
        Transaction.to_sub_id.in_(ids),
        Transaction.type == 2  
    ).scalar() or 0

    withdraw_sum = db.query(func.sum(Transaction.amount)).filter(
        Transaction.from_sub_id.in_(ids),
        Transaction.type == 1  
    ).scalar() or 0

    return {
        "total_deposit": float(deposit_sum),
        "total_withdraw": float(withdraw_sum),
        "net_balance": float(deposit_sum - withdraw_sum)
    }

# grouping of all subAccounts
def get_bank_wise_grouping(db: Session):
    all_subs = db.query(SubAccount).filter(SubAccount.deleted_at == None).all()
    
    bank_groups = {}

    for sub in all_subs:
        bank_name = sub.name.strip().upper() if sub.name else "OTHER"
        
        if bank_name not in bank_groups:

            base=float(sub.balance or 0)
            history=[
                {"v": base * 0.8}, {"v": base * 0.85}, 
                {"v": base * 0.7}, {"v": base * 0.95}, {"v": base}
             ]

            bank_groups[bank_name] = {
                "name": bank_name,
                "total_balance": 0.0,
                "account_count": 0,
                "history":history
            }
        
        bank_groups[bank_name]["total_balance"] += float(sub.balance or 0)
        bank_groups[bank_name]["account_count"] += 1

        for i in range(len(bank_groups[bank_name]["history"])):
             bank_groups[bank_name]["history"][i]["v"] += float(sub.balance or 0) * 0.1

    return list(bank_groups.values())

# weely summery
def get_weekly_cash_flow(db: Session):
    today = datetime.now()
    seven_days_ago = today - timedelta(days=6) 
    
    transactions = db.query(
        func.date(Transaction.created_at).label('date'),
        func.sum(case((Transaction.type == 2, Transaction.amount), else_=0)).label('income'),
        func.sum(case((Transaction.type == 1, Transaction.amount), else_=0)).label('expense'),
        func.sum(case((Transaction.type == 3, Transaction.amount), else_=0)).label('transfers')
    ).filter(
        Transaction.created_at >= seven_days_ago,
        Transaction.deleted_at == None
    ).group_by(func.date(Transaction.created_at)).all()

    days_map = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
    weekly_data = []
    
    for i in range(7):
        current_date = (seven_days_ago + timedelta(days=i)).date()
        day_name = days_map[current_date.weekday()]
        
        found = next((t for t in transactions if t.date == current_date), None)
        
        weekly_data.append({
            "day": day_name,
            "value": float(found.income) if found else 0.0, 
            "income": float(found.income) if found else 0.0,
            "expense": float(found.expense) if found else 0.0,
            "transfers": float(found.transfers) if found else 0.0
        })

    # Summary Totals
    total_income = sum(d['income'] for d in weekly_data)
    total_expense = sum(d['expense'] for d in weekly_data)
    total_transfers = sum(d['transfers'] for d in weekly_data)

    return {
        "net_change": f"{(total_income - total_expense)/1000:.1f}K",
        "percentage": "+10%", 
        "weekly_data": weekly_data,
        "summary": {
            "income": total_income,
            "expense": total_expense,
            "transfers": total_transfers
        }
    }

#account wise data
def get_account_wise_global_report(db: Session):
    results = db.query(
        Account.name.label("account_name"),
        func.sum(SubAccount.total_credit).label("total_deposit"),
        func.sum(SubAccount.total_debit).label("total_withdraw"),
        func.sum(SubAccount.balance).label("net_balance")
    ).join(SubAccount, SubAccount.ac_id == Account.id) \
     .filter(SubAccount.deleted_at == None) \
     .group_by(Account.id, Account.name) \
     .all()

    report_data = []
    for r in results:
        report_data.append({
            "account": r.account_name,
            "deposit": float(r.total_deposit or 0),
            "withdraw": float(r.total_withdraw or 0),
            "balance": float(r.net_balance or 0)
        })
    
    return report_data


# Joining SubAccount with User to group by User Name
def get_user_wise_global_report(db: Session):
    results = db.query(
        func.concat(User.first_name, ' ', User.last_name).label("user_name"),
        func.sum(SubAccount.total_credit).label("total_deposit"),
        func.sum(SubAccount.total_debit).label("total_withdraw"),
        func.sum(SubAccount.balance).label("net_balance")
    ).join(SubAccount, SubAccount.user_id == User.id) \
     .filter(SubAccount.deleted_at == None) \
     .group_by(User.id, User.first_name,User.last_name) \
     .all()

    return [
        {
            "user": r.user_name,
            "deposit": float(r.total_deposit or 0),
            "withdraw": float(r.total_withdraw or 0),
            "balance": float(r.net_balance or 0)
        } for r in results
    ]


    