from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import date, datetime
from app.modules.financeiro.receber.models import StatusConta, TipoRecorrencia

class ContaPagarBase(BaseModel):
    fornecedor_id: int
    categoria_id: int
    descricao: str
    valor_original: float
    competencia: Optional[str] = None
    data_vencimento: date
    observacoes: Optional[str] = None

class ContaPagarCreate(ContaPagarBase):
    recorrencia_tipo: TipoRecorrencia = TipoRecorrencia.NENHUMA
    total_parcelas: int = Field(default=1, ge=1)

class ContaPagarUpdate(BaseModel):
    descricao: Optional[str] = None
    valor_original: Optional[float] = None
    data_vencimento: Optional[date] = None
    categoria_id: Optional[int] = None
    observacoes: Optional[str] = None
    status: Optional[StatusConta] = None

class ContaPagarPagamento(BaseModel):
    data_pagamento: date
    forma_pagamento: str
    valor_pago: float
    desconto: Optional[float] = 0.0
    juros: Optional[float] = 0.0
    multa: Optional[float] = 0.0
    observacoes: Optional[str] = None

class ContaPagarResponse(ContaPagarBase):
    id: int
    empresa_id: int
    valor_final: float
    valor_pago: float
    desconto: float
    juros: float
    multa: float
    data_emissao: date
    data_pagamento: Optional[date]
    forma_pagamento: Optional[str]
    status: StatusConta
    recorrencia_grupo: Optional[str]
    recorrencia_tipo: str
    parcela_atual: int
    total_parcelas: int
    criado_em: datetime

    model_config = ConfigDict(from_attributes=True)