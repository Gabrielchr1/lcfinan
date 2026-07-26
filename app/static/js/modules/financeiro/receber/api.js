// app/static/js/modules/financeiro/receber/api.js

const API_URL = '/api/financeiro/receber';

/**
 * Busca a lista de contas a receber com filtros opcionais
 * @param {Object} filtros - Ex: { status: 'ABERTO', cliente_id: 1 }
 */
export async function listarContasReceber(filtros = {}) {
    try {
        // Constrói a URL com os parâmetros de query dinamicamente
        const queryParams = new URLSearchParams();
        Object.entries(filtros).forEach(([key, value]) => {
            if (value) queryParams.append(key, value);
        });

        const url = queryParams.toString() ? `${API_URL}/?${queryParams.toString()}` : `${API_URL}/`;
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('Erro ao buscar contas a receber');
        return await response.json();
    } catch (error) {
        console.error('Erro na API de Receber:', error);
        alert('Não foi possível carregar os lançamentos.');
        return [];
    }
}

/**
 * Cria uma nova conta ou uma recorrência (várias parcelas)
 */
export async function salvarContaReceber(contaData) {
    try {
        const response = await fetch(`${API_URL}/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(contaData)
        });

        if (!response.ok) throw new Error('Erro ao salvar lançamento');
        return await response.json();
    } catch (error) {
        console.error('Erro na API de Receber:', error);
        throw error;
    }
}

/**
 * Registra o pagamento (baixa) de uma conta
 */
export async function registrarPagamento(contaId, pagamentoData) {
    try {
        const response = await fetch(`${API_URL}/${contaId}/pagar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pagamentoData)
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.detail || 'Erro ao registrar pagamento');
        }
        return await response.json();
    } catch (error) {
        console.error('Erro na API de Receber:', error);
        throw error;
    }
}

/**
 * Busca a lista de Clientes para o Autocomplete
 */
export async function listarClientesAPI() {
    try {
        // Se a sua rota de clientes for diferente, ajuste aqui (ex: '/clientes/')
        const response = await fetch('/api/clientes/'); 
        if (!response.ok) return [];
        return await response.json();
    } catch (error) {
        console.error('Erro ao buscar clientes:', error);
        return [];
    }
}

/**
 * Busca a lista de Categorias (Apenas as de RECEITA)
 */
export async function listarCategoriasAPI() {
    try {
        const response = await fetch('/api/financeiro/categorias/?tipo=RECEITA');
        if (!response.ok) return [];
        return await response.json();
    } catch (error) {
        console.error('Erro ao buscar categorias:', error);
        return [];
    }
}