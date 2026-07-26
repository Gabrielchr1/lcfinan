import enum
from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Text
from sqlalchemy.sql import func
from app.core.database import Base

class StatusConta(str, enum.Enum):
    ABERTO = "ABERTO"
    PAGO = "PAGO"
    ATRASADO = "ATRASADO"
    CANCELADO = "CANCELADO"
    NEGOCIADO = "NEGOCIADO"
    PARCIAL = "PARCIAL"

class TipoRecorrencia(str, enum.Enum):
    NENHUMA = "NENHUMA"
    MENSAL = "MENSAL"
    BIMESTRAL = "BIMESTRAL"
    TRIMESTRAL = "TRIMESTRAL"
    SEMESTRAL = "SEMESTRAL"
    ANUAL = "ANUAL"

class ContaReceber(Base):
    __tablename__ = "financeiro_receber"

    id = Column(Integer, primary_key=True, index=True)
    empresa_id = Column(Integer, index=True, nullable=False)
    cliente_id = Column(Integer, ForeignKey("clientes.id"), index=True, nullable=False)
    categoria_id = Column(Integer, ForeignKey("financeiro_categorias.id"), index=True, nullable=False)
    
    descricao = Column(String, nullable=False)
    
    # Valores
    valor_original = Column(Float, nullable=False)
    desconto = Column(Float, default=0.0)
    juros = Column(Float, default=0.0)
    multa = Column(Float, default=0.0)
    valor_final = Column(Float, nullable=False) # original - desconto + juros + multa
    valor_pago = Column(Float, default=0.0)
    
    # Datas
    competencia = Column(String, index=True) # Ex: "07/2026"
    data_emissao = Column(Date, nullable=False, default=func.current_date())
    data_vencimento = Column(Date, index=True, nullable=False)
    data_pagamento = Column(Date, nullable=True)
    
    # Metadados de Pagamento
    forma_pagamento = Column(String, nullable=True) # PIX, BOLETO, CARTÃO, etc
    status = Column(String, index=True, default=StatusConta.ABERTO.value)
    observacoes = Column(Text, nullable=True)
    
    # Controle de Recorrência/Parcelamento
    recorrencia_grupo = Column(String, index=True, nullable=True) # Hash/UUID para agrupar as parcelas
    recorrencia_tipo = Column(String, default=TipoRecorrencia.NENHUMA.value)
    parcela_atual = Column(Integer, default=1)
    total_parcelas = Column(Integer, default=1)
    
    # Auditoria
    usuario_criacao = Column(Integer, nullable=True)
    criado_em = Column(DateTime(timezone=True), server_default=func.now())
    atualizado_em = Column(DateTime(timezone=True), onupdate=func.now())