import enum
from sqlalchemy import Column, Integer, String, Boolean
from app.core.database import Base

class TipoCategoria(str, enum.Enum):
    RECEITA = "RECEITA"
    DESPESA = "DESPESA"

class CategoriaFinanceira(Base):
    __tablename__ = "financeiro_categorias"

    id = Column(Integer, primary_key=True, index=True)
    empresa_id = Column(Integer, index=True, nullable=False) # Preparado para multi-empresa
    nome = Column(String, index=True, nullable=False)
    tipo = Column(String, nullable=False) # RECEITA ou DESPESA (armazenado como string para SQLite)
    cor = Column(String, default="#016394")
    icone = Column(String, default="bx-category")
    ativo = Column(Boolean, default=True)