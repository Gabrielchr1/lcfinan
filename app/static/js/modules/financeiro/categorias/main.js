// app/static/js/modules/financeiro/categorias/main.js
import { listarCategorias, salvarCategoria } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
    // Inicializa a tela carregando os dados
    carregarTabelaCategorias();

    // Adiciona os eventos do formulário
    const form = document.getElementById('form-categoria');
    if (form) {
        form.addEventListener('submit', handleSalvarCategoria);
    }
});

// ==========================================
// FUNÇÕES DE RENDERIZAÇÃO
// ==========================================
async function carregarTabelaCategorias() {
    const tbody = document.querySelector('#tabela-categorias tbody');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Carregando...</td></tr>';
    
    const categorias = await listarCategorias();
    tbody.innerHTML = '';

    if (categorias.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Nenhuma categoria encontrada.</td></tr>';
        return;
    }

    categorias.forEach(cat => {
        const tr = document.createElement('tr');
        
        // Aplica o badge verde para receita e vermelho para despesa
        const badgeClass = cat.tipo === 'RECEITA' ? 'status-active' : 'status-inactive';
        
        tr.innerHTML = `
            <td>${cat.id}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <div style="width: 12px; height: 12px; border-radius: 50%; background-color: ${cat.cor};"></div>
                    ${cat.nome}
                </div>
            </td>
            <td><span class="status-badge ${badgeClass}">${cat.tipo}</span></td>
            <td>
                <button class="action-btn" title="Editar" onclick="abrirModalCategoria(${cat.id})">
                    <i class='bx bx-edit'></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ==========================================
// FUNÇÕES DE FORMULÁRIO E EVENTOS
// ==========================================
async function handleSalvarCategoria(event) {
    event.preventDefault();

    const submitBtn = event.target.querySelector('button[type="submit"]');
    const textoOriginal = submitBtn.innerHTML;
    submitBtn.innerHTML = 'Salvando...';
    submitBtn.disabled = true;

    const novaCategoria = {
        nome: document.getElementById('nome').value,
        tipo: document.getElementById('tipo').value,
        cor: document.getElementById('cor').value,
        ativo: document.getElementById('ativo').checked
    };

    try {
        await salvarCategoria(novaCategoria);
        fecharModalCategoria();
        carregarTabelaCategorias(); // Atualiza a tabela
        alert('Categoria salva com sucesso!');
    } catch (error) {
        alert('Falha ao salvar a categoria. Tente novamente.');
    } finally {
        submitBtn.innerHTML = textoOriginal;
        submitBtn.disabled = false;
    }
}

// ==========================================
// FUNÇÕES DO MODAL (Expostas no window para o HTML)
// ==========================================
window.abrirModalCategoria = function(id = null) {
    const modal = document.getElementById('modal-categoria');
    const form = document.getElementById('form-categoria');
    
    form.reset();
    document.getElementById('modal-title').innerText = id ? 'Editar Categoria' : 'Nova Categoria';
    
    // Se quiser implementar a edição depois, carregamos os dados do ID aqui
    
    modal.style.display = 'flex';
}

window.fecharModalCategoria = function() {
    document.getElementById('modal-categoria').style.display = 'none';
}