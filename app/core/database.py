# app/core/database.py
import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# 1. Pega o caminho absoluto da pasta raiz (FinanLC)
BASE_DIR = os.path.abspath(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))
DB_PATH = os.path.join(BASE_DIR, "crm.db")

# 2. URL Absoluta (agora não tem mais risco do Windows se perder)
SQLALCHEMY_DATABASE_URL = f"sqlite:///{DB_PATH}"

# O engine é responsável por se comunicar com o banco
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

# Criador de sessões para as requisições
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base para criar os modelos de tabelas depois
Base = declarative_base()

# Dependência para pegar a sessão do banco em cada rota
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()