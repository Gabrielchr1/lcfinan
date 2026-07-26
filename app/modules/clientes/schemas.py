# app/modules/clientes/schemas.py
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ClienteBase(BaseModel):
    nome: str
    documento: str
    email: Optional[str] = None
    telefone: Optional[str] = None
    endereco: Optional[str] = None
    monitoramento_ativo: bool = True

class ClienteCreate(ClienteBase):
    pass

# NOVO: Schema para atualização (todos os campos opcionais)
class ClienteUpdate(BaseModel):
    nome: Optional[str] = None
    documento: Optional[str] = None
    email: Optional[str] = None
    telefone: Optional[str] = None
    endereco: Optional[str] = None
    monitoramento_ativo: Optional[bool] = None

class ClienteResponse(ClienteBase):
    id: int
    criado_em: datetime

    class Config:
        from_attributes = True