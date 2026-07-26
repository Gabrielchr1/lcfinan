// app/static/js/modules/financeiro/pagar/api.js

const API_URL = '/api/financeiro/pagar';

/**
 * Busca a lista de contas a pagar com filtros opcionais
 * @param {Object} filtros - Ex: { status: 'ABERTO', fornecedor_id: 2 }
 */
export async function listarContasPagar(filtros = {}) {
    try {
        const queryParams = new URLSearchParams();
        Object.entries(filtros).forEach(([key, value]) => {
            if (value) queryParams.append(key, value);
        });

        const url = queryParams.toString() ? `${API_URL}/?${queryParams.toString()}` : `${API_URL}/`;
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('Erro ao buscar contas a pagar');
        return await response.json();
    } catch (error) {
        console.error('Erro na API de Pagar:', error);
        alert('Não foi possível carregar as despesas.');
        return [];
    }
}

/**
 * Cria uma nova despesa ou recorrência (várias parcelas)
 */
export async function salvarContaPagar(contaData) {
    try {
        const response = await fetch(`${API_URL}/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(contaData)
        });

        if (!response.ok) throw new Error('Erro ao salvar despesa');
        return await response.json();
    } catch (error) {
        console.error('Erro na API de Pagar:', error);
        throw error;
    }
}

/**
 * Registra o pagamento efetuado a um fornecedor
 */
export async function registrarPagamentoFornecedor(contaId, pagamentoData) {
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
        console.error('Erro na API de Pagar:', error);
        throw error;
    }
}