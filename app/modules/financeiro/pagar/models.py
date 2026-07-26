from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Text
from sqlalchemy.sql import func
from app.core.database import Base
from app.modules.financeiro.receber.models import StatusConta, TipoRecorrencia

class ContaPagar(Base):
    __tablename__ = "financeiro_pagar"

    id = Column(Integer, primary_key=True, index=True)
    empresa_id = Column(Integer, index=True, nullable=False)
    
    # Alteração principal: Fornecedor ao invés de Cliente
    fornecedor_id = Column(Integer, index=True, nullable=False) # Adicionar ForeignKey quando tiver tabela fornecedores
    categoria_id = Column(Integer, ForeignKey("financeiro_categorias.id"), index=True, nullable=False)
    
    descricao = Column(String, nullable=False)
    
    # Valores
    valor_original = Column(Float, nullable=False)
    desconto = Column(Float, default=0.0)
    juros = Column(Float, default=0.0)
    multa = Column(Float, default=0.0)
    valor_final = Column(Float, nullable=False)
    valor_pago = Column(Float, default=0.0)
    
    # Datas
    competencia = Column(String, index=True)
    data_emissao = Column(Date, nullable=False, default=func.current_date())
    data_vencimento = Column(Date, index=True, nullable=False)
    data_pagamento = Column(Date, nullable=True)
    
    # Metadados de Pagamento
    forma_pagamento = Column(String, nullable=True) 
    status = Column(String, index=True, default=StatusConta.ABERTO.value)
    observacoes = Column(Text, nullable=True)
    
    # Controle de Recorrência/Parcelamento
    recorrencia_grupo = Column(String, index=True, nullable=True)
    recorrencia_tipo = Column(String, default=TipoRecorrencia.NENHUMA.value)
    parcela_atual = Column(Integer, default=1)
    total_parcelas = Column(Integer, default=1)
    
    # Auditoria
    usuario_criacao = Column(Integer, nullable=True)
    criado_em = Column(DateTime(timezone=True), server_default=func.now())
    atualizado_em = Column(DateTime(timezone=True), onupdate=func.now())