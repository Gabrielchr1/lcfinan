from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from . import models, schemas

router = APIRouter(prefix="/api/financeiro/categorias", tags=["Categorias Financeiras"])

@router.post("/", response_model=schemas.CategoriaResponse, status_code=status.HTTP_201_CREATED)
def criar_categoria(categoria: schemas.CategoriaCreate, db: Session = Depends(get_db)):
    # Em um sistema real, o empresa_id viria do token JWT do usuário logado
    nova_categoria = models.CategoriaFinanceira(**categoria.model_dump(), empresa_id=1)
    db.add(nova_categoria)
    db.commit()
    db.refresh(nova_categoria)
    return nova_categoria

@router.get("/", response_model=List[schemas.CategoriaResponse])
def listar_categorias(tipo: str = None, db: Session = Depends(get_db)):
    query = db.query(models.CategoriaFinanceira).filter(models.CategoriaFinanceira.empresa_id == 1)
    if tipo:
        query = query.filter(models.CategoriaFinanceira.tipo == tipo.upper())
    return query.all()