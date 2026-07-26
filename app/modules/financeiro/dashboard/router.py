from datetime import date
from dateutil.relativedelta import relativedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from app.core.database import get_db
from app.modules.financeiro.receber.models import ContaReceber, StatusConta
from app.modules.financeiro.pagar.models import ContaPagar
from app.modules.financeiro.categorias.models import CategoriaFinanceira

router = APIRouter(prefix="/api/financeiro/dashboard", tags=["Dashboard Financeiro"])

@router.get("/resumo")
def obter_resumo_mes_atual(db: Session = Depends(get_db)):
    hoje = date.today()
    mes_atual = f"{hoje.month:02d}/{hoje.year}"
    
    # 1. Receitas do Mês (A receber e recebidas)
    receitas_mes = db.query(func.sum(ContaReceber.valor_final)).filter(
        ContaReceber.empresa_id == 1,
        ContaReceber.competencia == mes_atual,
        ContaReceber.status != StatusConta.CANCELADO.value
    ).scalar() or 0.0

    # 2. Despesas do Mês (A pagar e pagas)
    despesas_mes = db.query(func.sum(ContaPagar.valor_final)).filter(
        ContaPagar.empresa_id == 1,
        ContaPagar.competencia == mes_atual,
        ContaPagar.status != StatusConta.CANCELADO.value
    ).scalar() or 0.0

    # 3. Total Recebido (Já baixado)
    total_recebido = db.query(func.sum(ContaReceber.valor_pago)).filter(
        ContaReceber.empresa_id == 1,
        func.strftime('%m/%Y', ContaReceber.data_pagamento) == mes_atual
    ).scalar() or 0.0
    
    # 4. Total Pago (Já baixado)
    total_pago = db.query(func.sum(ContaPagar.valor_pago)).filter(
        ContaPagar.empresa_id == 1,
        func.strftime('%m/%Y', ContaPagar.data_pagamento) == mes_atual
    ).scalar() or 0.0

    # 5. Inadimplência (Contas vencidas a receber)
    contas_vencidas = db.query(func.count(ContaReceber.id)).filter(
        ContaReceber.empresa_id == 1,
        ContaReceber.data_vencimento < hoje,
        ContaReceber.status == StatusConta.ABERTO.value
    ).scalar() or 0

    return {
        "receitas_mes": receitas_mes,
        "despesas_mes": despesas_mes,
        "total_recebido": total_recebido,
        "total_pago": total_pago,
        "contas_vencidas": contas_vencidas
    }

@router.get("/despesas-categoria")
def obter_despesas_por_categoria(db: Session = Depends(get_db)):
    hoje = date.today()
    mes_atual = f"{hoje.month:02d}/{hoje.year}"
    
    # Busca as despesas do mês agrupadas por categoria
    resultados = db.query(
        CategoriaFinanceira.nome,
        CategoriaFinanceira.cor,
        func.sum(ContaPagar.valor_final).label("total")
    ).join(
        ContaPagar, ContaPagar.categoria_id == CategoriaFinanceira.id
    ).filter(
        ContaPagar.empresa_id == 1,
        ContaPagar.competencia == mes_atual,
        ContaPagar.status != StatusConta.CANCELADO.value
    ).group_by(CategoriaFinanceira.id).order_by(desc("total")).limit(5).all()

    # Evita divisão por zero
    total_geral = sum(r.total for r in resultados) if resultados else 1 

    retorno = []
    for r in resultados:
        retorno.append({
            "nome": r.nome,
            "cor": r.cor,
            "valor": r.total,
            "percentual": round((r.total / total_geral) * 100, 1)
        })
    return retorno