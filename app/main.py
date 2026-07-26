# app/main.py
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.core.database import engine, Base

# ==========================================
# IMPORTAÇÃO DOS ROTEADORES (API)
# ==========================================
from app.modules.clientes import router as clientes_router
from app.modules.financeiro.categorias.router import router as categorias_router
from app.modules.financeiro.receber.router import router as receber_router
from app.modules.financeiro.pagar.router import router as pagar_router
from app.modules.financeiro.dashboard.router import router as dashboard_router

app = FastAPI(title="CRM LC Energia")

# ==========================================
# CONFIGURAÇÃO DE ESTÁTICOS E TEMPLATES
# ==========================================
app.mount("/static", StaticFiles(directory="app/static"), name="static")

templates = Jinja2Templates(directory="app/templates")

# ==========================================
# REGISTRO DAS ROTAS DA API (Endpoints JSON)
# ==========================================
app.include_router(clientes_router.router)
app.include_router(categorias_router)
app.include_router(receber_router)
app.include_router(pagar_router)
app.include_router(dashboard_router)

# ==========================================
# ROTAS DE PÁGINAS (Frontend HTML/Jinja2)
# ==========================================

@app.get("/")
async def read_root(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="base.html",
        context={"request": request, "title": "Início - LC Energia"}
    )

@app.get("/clientes")
async def pagina_clientes(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="clientes.html",
        context={"request": request, "title": "Clientes - LC Energia"}
    )

# --- Módulo Financeiro ---

@app.get("/financeiro/categorias")
async def pagina_categorias(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="modules/financeiro/categorias/index.html",
        context={"request": request, "title": "Categorias - LC Energia"}
    )

@app.get("/financeiro/receber")
async def pagina_receber(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="modules/financeiro/receber/index.html",
        context={"request": request, "title": "Contas a Receber - LC Energia"}
    )

@app.get("/financeiro/pagar")
async def pagina_pagar(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="modules/financeiro/pagar/index.html",
        context={"request": request, "title": "Contas a Pagar - LC Energia"}
    )

@app.get("/financeiro/dashboard")
async def pagina_dashboard(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="modules/financeiro/dashboard/index.html",
        context={"request": request, "title": "Dashboard Financeiro - LC Energia"}
    )