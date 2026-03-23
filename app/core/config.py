from pydantic_settings import BaseSettings
import os
from pydantic import Field
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    DATABASE_URL:str=Field(...)
    JWT_SECRET_KEY:str=Field(...)
    ALGORITHM:str="HS256"
    ACCESS_TOKEN_EXPIRE_HOURS:int= 24

#     class Config:
#         env_file = ".env"
       

# settings = Settings()

class Settings(BaseSettings):
    DATABASE_URL: str = "mysql+pymysql://root:@localhost/bank_db"
    JWT_SECRET_KEY: str = "your_secret_key_here"
    ALGORITHM: str = "HS256"

settings = Settings()

BASE_DIR=Path(__file__).resolve().parent.parent








