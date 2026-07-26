// app/static/js/modules/financeiro/pagar/main.js
import { listarContasPagar, salvarContaPagar, registrarPagamentoFornecedor } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
    carregarTabelaPagar();

    // Eventos dos Formulários
    const formConta = document.getElementById('form-pagar');
    if (formConta) formConta.addEventListener('submit', handleSalvarConta);

    const formBaixa = document.getElementById('form-baixa-pagar');
    if (formBaixa) formBaixa.addEventListener('submit', handleBaixarConta);
});

// ==========================================
// UTILITÁRIOS (Formatadores)
// ==========================================
const formatarMoeda = (valor) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
};

const formatarData = (dataString) => {
    if (!dataString) return '-';
    const data = new Date(dataString + 'T00:00:00');
    return new Intl.DateTimeFormat('pt-BR').format(data);
};

const getStatusBadge = (status) => {
    // Cores sutilmente diferentes para alertar sobre despesas
    const badges = {
        'ABERTO': '<span class="status-badge" style="background:#fef3c7; color:#b45309;">A Pagar</span>',
        'PAGO': '<span class="status-badge status-active">Pago</span>',
        'ATRASADO': '<span class="status-badge status-inactive">Atrasado</span>',
        'CANCELADO': '<span class="status-badge" style="background:#f1f5f9; color:#64748b;">Cancelado</span>',
        'PARCIAL': '<span class="status-badge" style="background:#ffedd5; color:#c2410c;">Parcial</span>',
    };
    return badges[status] || `<span class="status-badge">${status}</span>`;
};

// ==========================================
// RENDERIZAÇÃO DA TABELA
// ==========================================
async function carregarTabelaPagar() {
    const tbody = document.querySelector('#tabela-pagar tbody');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Carregando...</td></tr>';
    
    const contas = await listarContasPagar({}); 
    tbody.innerHTML = '';

    if (contas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Nenhuma despesa encontrada.</td></tr>';
        return;
    }

    contas.forEach(conta => {
        const tr = document.createElement('tr');
        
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
                <button class="action-btn" title="Registrar Pagamento" onclick="abrirModalBaixaPagar(${conta.id}, ${conta.valor_final})" ${conta.status === 'PAGO' ? 'disabled style="opacity:0.3; cursor:not-allowed;"' : ''}>
                    <i class='bx bx-check-double'></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ==========================================
// EVENTOS: SALVAR CONTA / RECORRÊNCIA
// ==========================================
async function handleSalvarConta(event) {
    event.preventDefault();
    const btn = event.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = 'Gerando...';

    const novaConta = {
        fornecedor_id: parseInt(document.getElementById('fornecedor_id').value), // Diferença principal: Fornecedor
        categoria_id: parseInt(document.getElementById('categoria_id').value),
        descricao: document.getElementById('descricao').value,
        valor_original: parseFloat(document.getElementById('valor').value),
        data_vencimento: document.getElementById('data_vencimento').value,
        recorrencia_tipo: document.getElementById('recorrencia_tipo').value,
        total_parcelas: parseInt(document.getElementById('total_parcelas').value) || 1,
        observacoes: document.getElementById('observacoes').value
    };

    try {
        await salvarContaPagar(novaConta);
        fecharModalPagar();
        carregarTabelaPagar();
        alert('Despesa(s) gerada(s) com sucesso!');
    } catch (error) {
        alert('Falha ao gerar as despesas.');
    } finally {
        btn.disabled = false;
        btn.innerHTML = 'Salvar';
    }
}

// ==========================================
// EVENTOS: REGISTRAR PAGAMENTO AO FORNECEDOR
// ==========================================
async function handleBaixarConta(event) {
    event.preventDefault();
    const btn = event.target.querySelector('button[type="submit"]');
    btn.disabled = true;

    const contaId = document.getElementById('baixa_conta_id').value;
    
    const pagamentoData = {
        data_pagamento: document.getElementById('baixa_data_pagamento').value,
        forma_pagamento: document.getElementById('baixa_forma_pagamento').value,
        valor_pago: parseFloat(document.getElementById('baixa_valor_pago').value),
        desconto: parseFloat(document.getElementById('baixa_desconto').value) || 0,
        juros: parseFloat(document.getElementById('baixa_juros').value) || 0,
        multa: parseFloat(document.getElementById('baixa_multa').value) || 0
    };

    try {
        await registrarPagamentoFornecedor(contaId, pagamentoData);
        fecharModalBaixaPagar();
        carregarTabelaPagar();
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
window.abrirModalPagar = function() {
    document.getElementById('form-pagar').reset();
    document.getElementById('modal-pagar').style.display = 'flex';
}

window.fecharModalPagar = function() {
    document.getElementById('modal-pagar').style.display = 'none';
}

window.abrirModalBaixaPagar = function(id, valorFinal) {
    document.getElementById('form-baixa-pagar').reset();
    
    // Preenche o ID oculto e sugere o valor total e data de hoje
    document.getElementById('baixa_conta_id').value = id;
    document.getElementById('baixa_valor_pago').value = valorFinal.toFixed(2);
    document.getElementById('baixa_data_pagamento').value = new Date().toISOString().split('T')[0];
    
    document.getElementById('modal-baixa-pagar').style.display = 'flex';
}

window.fecharModalBaixaPagar = function() {
    document.getElementById('modal-baixa-pagar').style.display = 'none';
}