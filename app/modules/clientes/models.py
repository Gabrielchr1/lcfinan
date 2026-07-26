# app/modules/clientes/models.py
from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.sql import func
from app.core.database import Base

class Cliente(Base):
    __tablename__ = "clientes"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, index=True, nullable=False)
    documento = Column(String, unique=True, index=True, nullable=False) # CPF ou CNPJ
    email = Column(String, unique=True, index=True)
    telefone = Column(String)
    endereco = Column(String)
    
    # Campo para saber se o cliente tem monitoramento ativo
    monitoramento_ativo = Column(Boolean, default=True)
    
    criado_em = Column(DateTime(timezone=True), server_default=func.now())
    atualizado_em = Column(DateTime(timezone=True), onupdate=func.now())