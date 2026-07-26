from pydantic import BaseModel, ConfigDict
from typing import Optional

class CategoriaBase(BaseModel):
    nome: str
    tipo: str  # RECEITA ou DESPESA
    cor: Optional[str] = "#016394"
    icone: Optional[str] = "bx-category"
    ativo: Optional[bool] = True

class CategoriaCreate(CategoriaBase):
    pass

class CategoriaUpdate(BaseModel):
    nome: Optional[str] = None
    tipo: Optional[str] = None
    cor: Optional[str] = None
    icone: Optional[str] = None
    ativo: Optional[bool] = None

class CategoriaResponse(CategoriaBase):
    id: int
    empresa_id: int

    model_config = ConfigDict(from_attributes=True)