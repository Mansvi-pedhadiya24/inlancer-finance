from fastapi import APIRouter
from app.api.v1.endpoints import users,account,user_acc,transaction,subAccount


api_router = APIRouter()
api_router.include_router(users.router,prefix="/users")
api_router.include_router(account.router,prefix="/account")
api_router.include_router(user_acc.router,prefix="/User_Account")
api_router.include_router(transaction.router,prefix="/transaction")
api_router.include_router(subAccount.router,prefix="/sub-accounts")





