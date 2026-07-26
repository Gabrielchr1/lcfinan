// app/static/js/clientes.js - ANTES
// app/static/js/modules/cliente/clientes.js - AGORA

document.addEventListener('DOMContentLoaded', carregarClientes);

// --- API Calls ---
async function carregarClientes() {
    const response = await fetch('/api/clientes/');
    const clientes = await response.json();
    
    const tbody = document.querySelector('#tabela-clientes tbody');
    tbody.innerHTML = '';
    
    clientes.forEach(cliente => {
        const tr = document.createElement('tr');
        const statusClass = cliente.monitoramento_ativo ? 'status-active' : 'status-inactive';
        const statusText = cliente.monitoramento_ativo ? 'Ativo' : 'Inativo';
        
        tr.innerHTML = `
            <td>${cliente.id}</td>
            <td><strong>${cliente.nome}</strong></td>
            <td>${cliente.documento}</td>
            <td>${cliente.email || '-'}</td>
            <td>${cliente.telefone || '-'}</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            <td>
                <button class="action-btn" onclick='editarCliente(${JSON.stringify(cliente).replace(/'/g, "&#39;")})' title="Editar"><i class='bx bx-edit'></i></button>
                <button class="action-btn delete" onclick="deletarCliente(${cliente.id})" title="Deletar"><i class='bx bx-trash'></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function salvarCliente(event) {
    event.preventDefault(); // Evita recarregar a página
    
    const id = document.getElementById('cliente_id').value;
    const cliente = {
        nome: document.getElementById('nome').value,
        documento: document.getElementById('documento').value,
        email: document.getElementById('email').value,
        telefone: document.getElementById('telefone').value,
        endereco: document.getElementById('endereco').value,
        monitoramento_ativo: document.getElementById('monitoramento_ativo').checked
    };
    
    const url = id ? `/api/clientes/${id}` : '/api/clientes/';
    const method = id ? 'PUT' : 'POST';
    
    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cliente)
        });
        
        if (response.ok) {
            fecharModal();
            carregarClientes();
        } else {
            const error = await response.json();
            alert(`Erro: ${error.detail}`);
        }
    } catch (error) {
        console.error("Erro ao salvar:", error);
    }
}

async function deletarCliente(id) {
    if (confirm("Tem certeza que deseja excluir este cliente?")) {
        const response = await fetch(`/api/clientes/${id}`, { method: 'DELETE' });
        if (response.ok) {
            carregarClientes();
        }
    }
}

// --- Controle do Modal ---
function abrirModal() {
    document.getElementById('form-cliente').reset();
    document.getElementById('cliente_id').value = '';
    document.getElementById('modal-title').innerText = 'Novo Cliente';
    document.getElementById('modal-cliente').style.display = 'flex';
}

function fecharModal() {
    document.getElementById('modal-cliente').style.display = 'none';
}

function editarCliente(cliente) {
    document.getElementById('cliente_id').value = cliente.id;
    document.getElementById('nome').value = cliente.nome;
    document.getElementById('documento').value = cliente.documento;
    document.getElementById('email').value = cliente.email || '';
    document.getElementById('telefone').value = cliente.telefone || '';
    document.getElementById('endereco').value = cliente.endereco || '';
    document.getElementById('monitoramento_ativo').checked = cliente.monitoramento_ativo;
    
    document.getElementById('modal-title').innerText = 'Editar Cliente';
    document.getElementById('modal-cliente').style.display = 'flex';
}