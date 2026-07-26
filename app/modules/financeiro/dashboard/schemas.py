from pydantic import BaseModel
from typing import List, Dict

class ResumoFinanceiro(BaseModel):
    receitas_mes: float
    despesas_mes: float
    saldo: float
    total_recebido: float
    total_pago: float
    contas_vencidas: int
    contas_vencer_hoje: int
    contas_semana: int
    contas_mes: int

class InadimplenciaResumo(BaseModel):
    quantidade_clientes: int
    valor_total_atrasado: float

class CategoriaResumo(BaseModel):
    categoria: str
    cor: str
    valor_total: float
    percentual: float

class FluxoMensal(BaseModel):
    mes: str
    receitas: float
    despesas: float
    saldo: float

class DashboardResponse(BaseModel):
    resumo: ResumoFinanceiro
    inadimplencia: InadimplenciaResumo
    receitas_por_categoria: List[CategoriaResumo]
    despesas_por_categoria: List[CategoriaResumo]
    fluxo_anual: List[FluxoMensal]