from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.models.transactions import Transaction
from app.models.user_accounts import UserAccount
from app.schemas.transaction import MoneyTransfer
from datetime import datetime
from sqlalchemy.orm import aliased
from app.models.subAccount import SubAccount

#transfer
def process_transfer(db: Session, data: MoneyTransfer):
    try:
        sender = db.query(UserAccount).filter(UserAccount.id == data.from_account_id).first()
        receiver = db.query(UserAccount).filter(UserAccount.id == data.to_account_id).first()

        if not sender or not receiver:
            return {"status": False, "message": "Sender or Receiver account not found"}
        
        sender_log_bal = sender.balance - data.amount
        receiver_log_bal = receiver.balance + data.amount

        if data.from_sub_id:
            sender_bank = db.query(SubAccount).filter(SubAccount.id == data.from_sub_id).first()
            if not sender_bank or sender_bank.balance < data.amount:
                return {"status": False, "message": "Insufficient bank balance"}
            sender_bank.balance -= data.amount
            sender_bank.total_debit += data.amount
            sender_log_bal = sender_bank.balance

        sender.balance -= data.amount
        sender.total_debit += data.amount
        receiver.balance += data.amount
        receiver.total_credit += data.amount

        if data.to_sub_id:
            receiver_bank = db.query(SubAccount).filter(SubAccount.id == data.to_sub_id).first()
            if receiver_bank:
                receiver_bank.balance += data.amount
                receiver_bank.total_credit += data.amount
                receiver_log_bal = receiver_bank.balance

        current_time = datetime.utcnow()
        # Debit Entry
        debit_entry = Transaction(
            date=current_time, type=1, mode=2, amount=data.amount,
            from_userac_id=sender.id, from_sub_id=data.from_sub_id,
            to_userac_id=receiver.id, to_sub_id=data.to_sub_id,
            balance=sender_log_bal, details=data.details, status=1
        )
        db.add(debit_entry)
        db.flush()

        # Credit Entry
        credit_entry = Transaction(
            parent_id=debit_entry.id, date=current_time, type=2, mode=2, amount=data.amount,
            from_userac_id=receiver.id, from_sub_id=data.to_sub_id,
            to_userac_id=sender.id, to_sub_id=data.from_sub_id,
            balance=receiver_log_bal, details=data.details, status=1
        )
        db.add(credit_entry)
        db.commit()
        return {"status": True, "transaction_id": debit_entry.id}
    except Exception as e:
        db.rollback()
        print(f"DEBUG: {str(e)}") 
        return {"status": False, "message": str(e)}

# 2. ADD MONEY (Deposit)
def add_money(db: Session, amount: float, details: str,id:int,sub_id:int=None):
    try:
        account = db.query(UserAccount).filter(UserAccount.id == id).first()
        
        
        if not account:
            return {"status": False, "message": f"Account with ID {id} not found"}

        account.balance += amount
        account.total_credit += amount

        current_display_balance = account.balance
        if sub_id:
            bank = db.query(SubAccount).filter(SubAccount.id == sub_id).first()
            if bank:
                bank.balance += amount
                bank.total_credit += amount
                current_display_balance = bank.balance 

        
        new_transaction = Transaction(
            date=datetime.utcnow(),
            type=2,           # CREDIT
            mode=1,           # DIRECT
            to_userac_id=account.id, 
            to_sub_id=sub_id,
            amount=amount,
            balance=current_display_balance,
            details=details,
            status=1
        )
        db.add(new_transaction)
        db.commit()
        db.refresh(new_transaction)
        return {"status": True, "data": new_transaction}
    except Exception as e:
        db.rollback()
        return {"status": False, "message": str(e)}

# 3. WITHDRAW MONEY - Using ac_id
def withdraw_money(db: Session, id: int, amount: float, details: str,sub_id:int=None):
    try:
        account = db.query(UserAccount).filter(UserAccount.id == id).first()

        current_display_balance = 0
        if sub_id:
            bank = db.query(SubAccount).filter(SubAccount.id == sub_id).first()
            if not bank or bank.balance < amount:
                return {"status": False, "message": "Insufficient bank balance"}
            bank.balance -= amount
            bank.total_debit += amount
            current_display_balance = bank.balance
               
        if account.balance < amount:
            return {"status": False, "message": "Insufficient balance"}

        account.balance -= amount
        account.total_debit += amount

        new_transaction = Transaction(
            date=datetime.utcnow(),
            type=1,           # DEBIT
            mode=1,
            from_userac_id=account.id,
            from_sub_id=sub_id,
            amount=amount,
            balance=current_display_balance,
            details=details,
            status=1
        )
        db.add(new_transaction)
        db.commit()
        db.refresh(new_transaction)
        return {"status": True, "data": new_transaction}
    except Exception as e:
        db.rollback()
        return {"status": False, "message": str(e)}
    
# 4. HISTORY (Updated with Pagination)
def get_transaction_history(db: Session, account_id: int = None, page: int = 1, limit: int = 5):

    SenderUser = aliased(UserAccount)
    ReceiverUser = aliased(UserAccount)
    
    FromSub = aliased(SubAccount)
    ToSub = aliased(SubAccount)
    
    offset = (page - 1) * limit

    query = db.query(
        Transaction, 
        SenderUser.user_name.label("sender_user"), 
        ReceiverUser.user_name.label("receiver_user"),
        FromSub.name.label("from_bank"), 
        ToSub.name.label("to_bank")
    ).outerjoin(SenderUser, Transaction.from_userac_id == SenderUser.id)\
     .outerjoin(ReceiverUser, Transaction.to_userac_id == ReceiverUser.id)\
     .outerjoin(FromSub,Transaction.from_sub_id == FromSub.id)\
     .outerjoin(ToSub,Transaction.to_sub_id == ToSub.id) 

    total_count = query.count()

    results = query.order_by(Transaction.date.desc()).offset(offset).limit(limit).all()

    formatted_data = []
    for r in results:
        transaction = r[0]
        item = {c.name: getattr(transaction, c.name) for c in transaction.__table__.columns}
      
        item["user_display_name"] = r[1] if r[1] else (r[2] if r[2] else "System")
        item["sender_ac_no"] = r[3] if r[3] else "-" 
        item["receiver_ac_no"] = r[4] if r[4] else "-" 
        
        formatted_data.append(item)
        
   
    return {"transactions": formatted_data, "total": total_count}


# sub_acc wise history 

def get_sub_account_history(db: Session, sub_id: int, page: int = 1, limit: int = 10):
    SenderUser = aliased(UserAccount)
    ReceiverUser = aliased(UserAccount)
    FromSub = aliased(SubAccount)
    ToSub = aliased(SubAccount)
    
    offset = (page - 1) * limit

    query = db.query(
        Transaction, 
        SenderUser.user_name.label("sender_user"), 
        ReceiverUser.user_name.label("receiver_user"),
        FromSub.name.label("from_bank"), 
        ToSub.name.label("to_bank")
    ).outerjoin(SenderUser, Transaction.from_userac_id == SenderUser.id)\
     .outerjoin(ReceiverUser, Transaction.to_userac_id == ReceiverUser.id)\
     .outerjoin(FromSub, Transaction.from_sub_id == FromSub.id)\
     .outerjoin(ToSub, Transaction.to_sub_id == ToSub.id)\
     .filter(or_(Transaction.from_sub_id == sub_id, Transaction.to_sub_id == sub_id))
    total_count = query.count()
    results = query.order_by(Transaction.date.desc()).offset(offset).limit(limit).all()

    formatted_data = []
    for r in results:
        transaction = r[0]
        item = {c.name: getattr(transaction, c.name) for c in transaction.__table__.columns}
        item["user_display_name"] = r[1] if r[1] else (r[2] if r[2] else "System")
        item["from_bank_name"] = r[3] or "-"
        item["to_bank_name"] = r[4] or "-"
        formatted_data.append(item)
        
    return {"transactions": formatted_data, "total": total_count}

# download report
def get_transaction_for_pdf(db: Session, transaction_id: int):
    SenderUser = aliased(UserAccount)
    ReceiverUser = aliased(UserAccount)
    FromSub = aliased(SubAccount)
    ToSub = aliased(SubAccount)

    result = db.query(
        Transaction, 
        SenderUser.user_name.label("sender_name"), 
        ReceiverUser.user_name.label("receiver_name"),
        FromSub.name.label("from_bank"), 
        ToSub.name.label("to_bank")
    ).outerjoin(SenderUser, Transaction.from_userac_id == SenderUser.id)\
     .outerjoin(ReceiverUser, Transaction.to_userac_id == ReceiverUser.id)\
     .outerjoin(FromSub, Transaction.from_sub_id == FromSub.id)\
     .outerjoin(ToSub, Transaction.to_sub_id == ToSub.id)\
     .filter(Transaction.id == transaction_id).first()

    if not result:
        return None

    t = result[0]
    return {
        "id": f"{t.id:03}", # 001 format
        "user_name": result.sender_name or result.receiver_name or "System",
        "date": t.date.strftime("%d %b %Y"),
        "type": "Withdraw" if t.type == 1 else "Deposit" if t.type == 2 else "Transfer",
        "amount": f"{t.amount:,.2f}",
        "balance": f"{t.balance:,.2f}",
        "from_user": f"{result.sender_name} - {result.from_bank}" if result.from_bank else (result.sender_name or "-"),
        "to_user": f"{result.receiver_name} - {result.to_bank}" if result.to_bank else (result.receiver_name or "-"),
        "description": t.details or "N/A",
        "placed_by": "Admin", # Or fetch from actual user session
    }