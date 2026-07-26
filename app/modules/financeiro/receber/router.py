import calendar
import uuid
from datetime import date
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc

from app.core.database import get_db
from . import models, schemas

router = APIRouter(prefix="/api/financeiro/receber", tags=["Contas a Receber"])

# Função auxiliar para somar meses corretamente (Clean Code)
def adicionar_meses(data_origem: date, meses: int) -> date:
    mes = data_origem.month - 1 + meses
    ano = data_origem.year + mes // 12
    mes = mes % 12 + 1
    dia = min(data_origem.day, calendar.monthrange(ano, mes)[1])
    return date(ano, mes, dia)

@router.post("/", response_model=List[schemas.ContaReceberResponse], status_code=status.HTTP_201_CREATED)
def criar_conta_receber(conta: schemas.ContaReceberCreate, db: Session = Depends(get_db)):
    contas_geradas = []
    
    # Gera um identificador único se for uma recorrência/parcelamento
    grupo_uuid = str(uuid.uuid4()) if conta.total_parcelas > 1 else None
    data_base = conta.data_vencimento
    
    for i in range(conta.total_parcelas):
        nova_data = data_base
        
        # Calcula a data de vencimento baseada no tipo de recorrência
        if i > 0:
            if conta.recorrencia_tipo == models.TipoRecorrencia.MENSAL:
                nova_data = adicionar_meses(data_base, i * 1)
            elif conta.recorrencia_tipo == models.TipoRecorrencia.BIMESTRAL:
                nova_data = adicionar_meses(data_base, i * 2)
            elif conta.recorrencia_tipo == models.TipoRecorrencia.TRIMESTRAL:
                nova_data = adicionar_meses(data_base, i * 3)
            elif conta.recorrencia_tipo == models.TipoRecorrencia.SEMESTRAL:
                nova_data = adicionar_meses(data_base, i * 6)
            elif conta.recorrencia_tipo == models.TipoRecorrencia.ANUAL:
                nova_data = adicionar_meses(data_base, i * 12)
        
        # Formata a competência (MM/YYYY) baseada no vencimento
        comp = f"{nova_data.month:02d}/{nova_data.year}"
        
        nova_conta = models.ContaReceber(
            empresa_id=1, # Fixo por enquanto, viria do JWT
            cliente_id=conta.cliente_id,
            categoria_id=conta.categoria_id,
            descricao=f"{conta.descricao} ({i+1}/{conta.total_parcelas})" if conta.total_parcelas > 1 else conta.descricao,
            valor_original=conta.valor_original,
            valor_final=conta.valor_original, # Na criação, final = original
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

@router.get("/", response_model=List[schemas.ContaReceberResponse])
def listar_contas_receber(
    db: Session = Depends(get_db),
    cliente_id: Optional[int] = None,
    categoria_id: Optional[int] = None,
    status: Optional[models.StatusConta] = None,
    data_inicio: Optional[date] = None,
    data_fim: Optional[date] = None,
    ordernar_por: str = Query("data_vencimento", description="vencimento, valor_final, status"),
    ordem: str = Query("asc", description="asc ou desc")
):
    query = db.query(models.ContaReceber).filter(models.ContaReceber.empresa_id == 1)
    
    # Aplicação de Filtros (Clean Code)
    if cliente_id:
        query = query.filter(models.ContaReceber.cliente_id == cliente_id)
    if categoria_id:
        query = query.filter(models.ContaReceber.categoria_id == categoria_id)
    if status:
        query = query.filter(models.ContaReceber.status == status.value)
    if data_inicio and data_fim:
        query = query.filter(models.ContaReceber.data_vencimento.between(data_inicio, data_fim))
        
    # Ordenação Dinâmica
    coluna_ordem = getattr(models.ContaReceber, ordernar_por, models.ContaReceber.data_vencimento)
    query = query.order_by(desc(coluna_ordem) if ordem == "desc" else asc(coluna_ordem))
    
    return query.all()

@router.post("/{conta_id}/pagar", response_model=schemas.ContaReceberResponse)
def registrar_pagamento(conta_id: int, pagamento: schemas.ContaReceberPagamento, db: Session = Depends(get_db)):
    conta = db.query(models.ContaReceber).filter(models.ContaReceber.id == conta_id).first()
    if not conta:
        raise HTTPException(status_code=404, detail="Conta não encontrada")
        
    if conta.status == models.StatusConta.PAGO.value:
        raise HTTPException(status_code=400, detail="Esta conta já está paga")

    # Atualiza valores financeiros
    conta.desconto = pagamento.desconto
    conta.juros = pagamento.juros
    conta.multa = pagamento.multa
    conta.valor_pago = pagamento.valor_pago
    conta.data_pagamento = pagamento.data_pagamento
    conta.forma_pagamento = pagamento.forma_pagamento
    if pagamento.observacoes:
        conta.observacoes = pagamento.observacoes
        
    # Calcula valor final da prestação
    conta.valor_final = conta.valor_original - pagamento.desconto + pagamento.juros + pagamento.multa
    
    # Lógica de Status
    if pagamento.valor_pago >= conta.valor_final:
        conta.status = models.StatusConta.PAGO.value
    else:
        conta.status = models.StatusConta.PARCIAL.value

    db.commit()
    db.refresh(conta)
    return conta