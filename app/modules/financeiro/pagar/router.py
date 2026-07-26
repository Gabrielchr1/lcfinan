import calendar
import uuid
from datetime import date
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc

from app.core.database import get_db
from app.modules.financeiro.receber.models import StatusConta, TipoRecorrencia
from . import models, schemas

router = APIRouter(prefix="/api/financeiro/pagar", tags=["Contas a Pagar"])

# Mantemos a função auxiliar isolada no escopo do módulo para garantir o baixo acoplamento
def adicionar_meses(data_origem: date, meses: int) -> date:
    mes = data_origem.month - 1 + meses
    ano = data_origem.year + mes // 12
    mes = mes % 12 + 1
    dia = min(data_origem.day, calendar.monthrange(ano, mes)[1])
    return date(ano, mes, dia)

@router.post("/", response_model=List[schemas.ContaPagarResponse], status_code=status.HTTP_201_CREATED)
def criar_conta_pagar(conta: schemas.ContaPagarCreate, db: Session = Depends(get_db)):
    contas_geradas = []
    
    # Identificador único para agrupar as parcelas/recorrências
    grupo_uuid = str(uuid.uuid4()) if conta.total_parcelas > 1 else None
    data_base = conta.data_vencimento
    
    for i in range(conta.total_parcelas):
        nova_data = data_base
        
        # Cálculo da data futura baseado na recorrência
        if i > 0:
            if conta.recorrencia_tipo == TipoRecorrencia.MENSAL:
                nova_data = adicionar_meses(data_base, i * 1)
            elif conta.recorrencia_tipo == TipoRecorrencia.BIMESTRAL:
                nova_data = adicionar_meses(data_base, i * 2)
            elif conta.recorrencia_tipo == TipoRecorrencia.TRIMESTRAL:
                nova_data = adicionar_meses(data_base, i * 3)
            elif conta.recorrencia_tipo == TipoRecorrencia.SEMESTRAL:
                nova_data = adicionar_meses(data_base, i * 6)
            elif conta.recorrencia_tipo == TipoRecorrencia.ANUAL:
                nova_data = adicionar_meses(data_base, i * 12)
        
        # Define a competência automaticamente se não informada
        comp = f"{nova_data.month:02d}/{nova_data.year}"
        
        nova_conta = models.ContaPagar(
            empresa_id=1, # Fixo por enquanto
            fornecedor_id=conta.fornecedor_id, # Chave do Fornecedor
            categoria_id=conta.categoria_id,
            descricao=f"{conta.descricao} ({i+1}/{conta.total_parcelas})" if conta.total_parcelas > 1 else conta.descricao,
            valor_original=conta.valor_original,
            valor_final=conta.valor_original,
            competencia=conta.competencia or comp,
            data_vencimento=nova_data,
            observacoes=conta.observacoes,
            recorrencia_grupo=grupo_uuid,
            recorrencia_tipo=conta.recorrencia_tipo.value,
            parcela_atual=i + 1,
            total_parcelas=conta.total_parcelas
        )
        db.add(nova_conta)
        contas_geradas.append(nova_conta)
        
    db.commit()
    for c in contas_geradas:
        db.refresh(c)
        
    return contas_geradas

@router.get("/", response_model=List[schemas.ContaPagarResponse])
def listar_contas_pagar(
    db: Session = Depends(get_db),
    fornecedor_id: Optional[int] = None,
    categoria_id: Optional[int] = None,
    status: Optional[StatusConta] = None,
    data_inicio: Optional[date] = None,
    data_fim: Optional[date] = None,
    ordernar_por: str = Query("data_vencimento", description="Campos: vencimento, valor_final, status"),
    ordem: str = Query("asc", description="asc ou desc")
):
    query = db.query(models.ContaPagar).filter(models.ContaPagar.empresa_id == 1)
    
    # Filtros Dinâmicos
    if fornecedor_id:
        query = query.filter(models.ContaPagar.fornecedor_id == fornecedor_id)
    if categoria_id:
        query = query.filter(models.ContaPagar.categoria_id == categoria_id)
    if status:
        query = query.filter(models.ContaPagar.status == status.value)
    if data_inicio and data_fim:
        query = query.filter(models.ContaPagar.data_vencimento.between(data_inicio, data_fim))
        
    # Ordenação Dinâmica
    coluna_ordem = getattr(models.ContaPagar, ordernar_por, models.ContaPagar.data_vencimento)
    query = query.order_by(desc(coluna_ordem) if ordem == "desc" else asc(coluna_ordem))
    
    return query.all()

@router.post("/{conta_id}/pagar", response_model=schemas.ContaPagarResponse)
def registrar_pagamento_fornecedor(conta_id: int, pagamento: schemas.ContaPagarPagamento, db: Session = Depends(get_db)):
    conta = db.query(models.ContaPagar).filter(models.ContaPagar.id == conta_id).first()
    if not conta:
        raise HTTPException(status_code=404, detail="Conta a pagar não encontrada")
        
    if conta.status == StatusConta.PAGO.value:
        raise HTTPException(status_code=400, detail="Esta conta já consta como paga")

    # Atualiza valores financeiros da baixa
    conta.desconto = pagamento.desconto
    conta.juros = pagamento.juros
    conta.multa = pagamento.multa
    conta.valor_pago = pagamento.valor_pago
    conta.data_pagamento = pagamento.data_pagamento
    conta.forma_pagamento = pagamento.forma_pagamento
    if pagamento.observacoes:
        conta.observacoes = pagamento.observacoes
        
    # Calcula o valor final pago ao fornecedor
    conta.valor_final = (conta.valor_original - pagamento.desconto) + pagamento.juros + pagamento.multa
    
    # Lógica de alteração de Status
    if pagamento.valor_pago >= conta.valor_final:
        conta.status = StatusConta.PAGO.value
    else:
        conta.status = StatusConta.PARCIAL.value

    db.commit()
    db.refresh(conta)
    return conta