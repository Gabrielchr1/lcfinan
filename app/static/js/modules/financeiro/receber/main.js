// app/static/js/modules/financeiro/receber/main.js

import { listarContasReceber, salvarContaReceber, registrarPagamento, listarClientesAPI, listarCategoriasAPI } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
    carregarTabelaReceber();

    // Eventos dos Formulários
    const formConta = document.getElementById('form-receber');
    if (formConta) formConta.addEventListener('submit', handleSalvarConta);

    const formPagamento = document.getElementById('form-pagamento');
    if (formPagamento) formPagamento.addEventListener('submit', handlePagarConta);
});

// ==========================================
// UTILITÁRIOS (Formatadores)
// ==========================================
const formatarMoeda = (valor) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
};

const formatarData = (dataString) => {
    if (!dataString) return '-';
    // Corrige problema de fuso horário em datas YYYY-MM-DD
    const data = new Date(dataString + 'T00:00:00');
    return new Intl.DateTimeFormat('pt-BR').format(data);
};

const getStatusBadge = (status) => {
    const badges = {
        'ABERTO': '<span class="status-badge" style="background:#e0f2fe; color:#0369a1;">Aberto</span>',
        'PAGO': '<span class="status-badge status-active">Pago</span>',
        'ATRASADO': '<span class="status-badge status-inactive">Atrasado</span>',
        'CANCELADO': '<span class="status-badge" style="background:#f1f5f9; color:#64748b;">Cancelado</span>',
        'PARCIAL': '<span class="status-badge" style="background:#fef9c3; color:#a16207;">Parcial</span>',
    };
    return badges[status] || `<span class="status-badge">${status}</span>`;
};

// ==========================================
// RENDERIZAÇÃO DA TABELA
// ==========================================
async function carregarTabelaReceber() {
    const tbody = document.querySelector('#tabela-receber tbody');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Carregando...</td></tr>';
    
    // Futuramente, podemos pegar os filtros do HTML aqui
    const contas = await listarContasReceber({}); 
    tbody.innerHTML = '';

    if (contas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Nenhum lançamento encontrado.</td></tr>';
        return;
    }

    contas.forEach(conta => {
        const tr = document.createElement('tr');
        
        // Se tiver mais de uma parcela, exibe a tag de parcela na descrição
        const descParcela = conta.total_parcelas > 1 
            ? `<br><small style="color:var(--text-gray)">Parcela ${conta.parcela_atual}/${conta.total_parcelas}</small>` 
            : '';

        tr.innerHTML = `
            <td>${conta.id}</td>
            <td>
                <strong>${conta.descricao}</strong>
                ${descParcela}
            </td>
            <td>${formatarData(conta.data_vencimento)}</td>
            <td><strong>${formatarMoeda(conta.valor_final)}</strong></td>
            <td>${getStatusBadge(conta.status)}</td>
            <td>
                ${conta.status === 'PAGO' ? formatarData(conta.data_pagamento) : '-'}
            </td>
            <td>
                <button class="action-btn" title="Baixar/Pagar" onclick="abrirModalPagamento(${conta.id}, ${conta.valor_final})" ${conta.status === 'PAGO' ? 'disabled style="opacity:0.3; cursor:not-allowed;"' : ''}>
                    <i class='bx bx-check-shield'></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}



// ==========================================
// RENDERIZAÇÃO DOS AUTOCOMPLETES (DATALISTS)
// ==========================================
async function carregarOpcoesFormulario() {
    // Busca os dois dados em paralelo para ser mais rápido
    const [clientes, categorias] = await Promise.all([
        listarClientesAPI(),
        listarCategoriasAPI()
    ]);

    // Preenche o Datalist de Clientes
    const dlClientes = document.getElementById('lista-clientes');
    dlClientes.innerHTML = '';
    clientes.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.nome; // O que o usuário vê e pesquisa
        opt.setAttribute('data-id', c.id); // O ID escondido
        dlClientes.appendChild(opt);
    });

    // Preenche o Datalist de Categorias
    const dlCategorias = document.getElementById('lista-categorias');
    dlCategorias.innerHTML = '';
    categorias.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.nome;
        opt.setAttribute('data-id', c.id);
        dlCategorias.appendChild(opt);
    });
}

// ==========================================
// EVENTOS: SALVAR CONTA / RECORRÊNCIA
// ==========================================
async function handleSalvarConta(event) {
    event.preventDefault();
    const btn = event.target.querySelector('button[type="submit"]');
    
    // --- LÓGICA DO AUTOCOMPLETE ---
    // Descobre qual é o ID real baseado no nome que o usuário digitou
    const nomeCliente = document.getElementById('cliente_nome').value;
    const optCliente = document.querySelector(`#lista-clientes option[value="${nomeCliente}"]`);
    const clienteId = optCliente ? parseInt(optCliente.getAttribute('data-id')) : null;

    const nomeCategoria = document.getElementById('categoria_nome').value;
    const optCategoria = document.querySelector(`#lista-categorias option[value="${nomeCategoria}"]`);
    const categoriaId = optCategoria ? parseInt(optCategoria.getAttribute('data-id')) : null;

    // Validação
    if (!clienteId) {
        alert('Por favor, selecione um Cliente válido da lista.');
        return;
    }
    if (!categoriaId) {
        alert('Por favor, selecione uma Categoria válida da lista.');
        return;
    }
    // ------------------------------

    btn.disabled = true;
    btn.innerHTML = 'Gerando...';

    // Monta o objeto com os IDs corretos capturados acima
    const novaConta = {
        cliente_id: clienteId,
        categoria_id: categoriaId,
        descricao: document.getElementById('descricao').value,
        // ... (o restante do objeto continua idêntico)
        valor_original: parseFloat(document.getElementById('valor').value),
        data_vencimento: document.getElementById('data_vencimento').value,
        recorrencia_tipo: document.getElementById('recorrencia_tipo').value,
        total_parcelas: parseInt(document.getElementById('total_parcelas').value) || 1,
        observacoes: document.getElementById('observacoes').value
    };

    try {
        await salvarContaReceber(novaConta);
        fecharModalReceber();
        carregarTabelaReceber();
        alert('Lançamento(s) gerado(s) com sucesso!');
    } catch (error) {
        alert('Falha ao gerar os lançamentos.');
    } finally {
        btn.disabled = false;
        btn.innerHTML = 'Salvar';
    }
}

// ==========================================
// EVENTOS: REGISTRAR PAGAMENTO (BAIXA)
// ==========================================
async function handlePagarConta(event) {
    event.preventDefault();
    const btn = event.target.querySelector('button[type="submit"]');
    btn.disabled = true;

    const contaId = document.getElementById('pagamento_conta_id').value;
    
    const pagamentoData = {
        data_pagamento: document.getElementById('data_pagamento').value,
        forma_pagamento: document.getElementById('forma_pagamento').value,
        valor_pago: parseFloat(document.getElementById('valor_pago').value),
        desconto: parseFloat(document.getElementById('desconto').value) || 0,
        juros: parseFloat(document.getElementById('juros').value) || 0,
        multa: parseFloat(document.getElementById('multa').value) || 0
    };

    try {
        await registrarPagamento(contaId, pagamentoData);
        fecharModalPagamento();
        carregarTabelaReceber();
        alert('Pagamento registrado com sucesso!');
    } catch (error) {
        alert(error.message || 'Falha ao registrar pagamento.');
    } finally {
        btn.disabled = false;
    }
}

// ==========================================
// CONTROLES DOS MODAIS (Global para o HTML)
// ==========================================
window.abrirModalReceber = function() {
    document.getElementById('form-receber').reset();
    document.getElementById('modal-receber').style.display = 'flex';

    // Carrega os autocompletes ao abrir o modal
    carregarOpcoesFormulario();
}




window.fecharModalReceber = function() {
    document.getElementById('modal-receber').style.display = 'none';
}

window.abrirModalPagamento = function(id, valorFinal) {
    document.getElementById('form-pagamento').reset();
    
    // Preenche o ID oculto e sugere o valor total e data de hoje
    document.getElementById('pagamento_conta_id').value = id;
    document.getElementById('valor_pago').value = valorFinal.toFixed(2);
    document.getElementById('data_pagamento').value = new Date().toISOString().split('T')[0];
    
    document.getElementById('modal-pagamento').style.display = 'flex';
}

window.fecharModalPagamento = function() {
    document.getElementById('modal-pagamento').style.display = 'none';
}