// app/static/js/modules/financeiro/categorias/api.js

const API_URL = '/api/financeiro/categorias';

/**
 * Busca a lista de categorias no backend
 * @param {string} tipo - 'RECEITA', 'DESPESA' ou vazio para todos
 */
export async function listarCategorias(tipo = '') {
    try {
        const url = tipo ? `${API_URL}/?tipo=${tipo}` : `${API_URL}/`;
        const response = await fetch(url);
        
        if (!response.ok) throw new Error('Erro ao buscar categorias');
        return await response.json();
    } catch (error) {
        console.error('Erro na API de Categorias:', error);
        alert('Não foi possível carregar as categorias.');
        return [];
    }
}

/**
 * Envia os dados de uma nova categoria para o backend
 * @param {Object} categoriaData 
 */
export async function salvarCategoria(categoriaData) {
    try {
        const response = await fetch(`${API_URL}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(categoriaData)
        });

        if (!response.ok) throw new Error('Erro ao salvar categoria');
        return await response.json();
    } catch (error) {
        console.error('Erro na API de Categorias:', error);
        throw error;
    }
}