from fastapi import FastAPI,Request
from app.api.router import api_router
from app.db.session import engine
from app.models.base import Base
from app.models import users
from app.api.v1.endpoints import users
from app.middlewere import TransactionMiddleware
from app.api.v1.endpoints.users import router as users_router
from fastapi.middleware.cors import CORSMiddleware

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.include_router(api_router) 

app.add_middleware(TransactionMiddleware)

app.add_middleware(
    CORSMiddleware,
    # allow_origins=[
    #     "http://localhost:5173",
    #     "http://localhost:5174"
    # ], 
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"], 
    )