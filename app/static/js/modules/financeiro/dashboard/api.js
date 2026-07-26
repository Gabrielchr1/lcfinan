// app/static/js/modules/financeiro/dashboard/api.js

const API_URL = '/api/financeiro/dashboard';

/**
 * Busca o resumo financeiro do mês atual
 */
export async function obterResumoDashboard() {
    try {
        const response = await fetch(`${API_URL}/resumo`);
        if (!response.ok) throw new Error('Erro ao buscar dados do dashboard');
        return await response.json();
    } catch (error) {
        console.error('Erro na API do Dashboard:', error);
        return {
            receitas_mes: 0,
            despesas_mes: 0,
            saldo: 0,
            total_recebido: 0,
            total_pago: 0,
            contas_vencidas: 0
        };
    }
}

/**
 * Busca as despesas agrupadas por categoria para a barra de progresso
 */
export async function obterDespesasPorCategoria() {
    try {
        const response = await fetch(`${API_URL}/despesas-categoria`);
        if (!response.ok) throw new Error('Erro ao buscar categorias');
        return await response.json();
    } catch (error) {
        console.error('Erro na API:', error);
        return [];
    }
}