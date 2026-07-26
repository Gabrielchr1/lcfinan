// app/static/js/modules/financeiro/dashboard/main.js
import { obterResumoDashboard, obterDespesasPorCategoria } from './api.js';
import Chart from 'https://cdn.jsdelivr.net/npm/chart.js/auto/auto.mjs';

document.addEventListener('DOMContentLoaded', () => {
    carregarIndicadoresDashboard();
    carregarCategorias(); 
    renderizarGraficoFluxo(); // NOVA FUNÇÃO AQUI
});

// ==========================================
// UTILITÁRIOS (Formatadores)
// ==========================================
const formatarMoeda = (valor) => {
    return new Intl.NumberFormat('pt-BR', { 
        style: 'currency', 
        currency: 'BRL' 
    }).format(valor || 0);
};

// ==========================================
// RENDERIZAÇÃO DOS INDICADORES
// ==========================================
async function carregarIndicadoresDashboard() {
    // Busca os dados consolidados da API
    const resumo = await obterResumoDashboard();

    // 1. Atualiza as Receitas (A receber no mês)
    const elReceitas = document.getElementById('dash-receitas-mes');
    if (elReceitas) elReceitas.innerText = formatarMoeda(resumo.receitas_mes);

    // 2. Atualiza as Despesas (A pagar no mês)
    const elDespesas = document.getElementById('dash-despesas-mes');
    if (elDespesas) elDespesas.innerText = formatarMoeda(resumo.despesas_mes);

    // 3. Atualiza o Saldo Previsto
    const elSaldo = document.getElementById('dash-saldo');
    if (elSaldo) {
        const saldo = resumo.receitas_mes - resumo.despesas_mes;
        elSaldo.innerText = formatarMoeda(saldo);
        // Colore o saldo de verde (positivo) ou vermelho (negativo)
        elSaldo.style.color = saldo >= 0 ? '#15803d' : '#b91c1c';
    }

    // 4. Atualiza Valores Realizados (Já pagos/recebidos)
    const elRecebido = document.getElementById('dash-total-recebido');
    if (elRecebido) elRecebido.innerText = formatarMoeda(resumo.total_recebido);

    const elPago = document.getElementById('dash-total-pago');
    if (elPago) elPago.innerText = formatarMoeda(resumo.total_pago);

    // 5. Atualiza Alertas (Inadimplência / Contas Vencidas)
    const elVencidas = document.getElementById('dash-contas-vencidas');
    if (elVencidas) {
        elVencidas.innerText = resumo.contas_vencidas;
        // Destaca se houver contas vencidas
        if (resumo.contas_vencidas > 0) {
            elVencidas.style.color = '#ef4444';
            elVencidas.style.fontWeight = '700';
        }
    }
}

// ==========================================
// RENDERIZAÇÃO DAS CATEGORIAS
// ==========================================
async function carregarCategorias() {
    let categorias = await obterDespesasPorCategoria();
    const container = document.getElementById('dash-lista-categorias');
    if (!container) return;

    container.innerHTML = '';

    // MOCK DE DADOS: Se o banco estiver vazio, preenchemos com dados fictícios para demonstração
    if (categorias.length === 0) {
        categorias = [
            { nome: "Materiais Elétricos", cor: "#f59e0b", valor: 14500, percentual: 45 },
            { nome: "Folha de Pagamento", cor: "#3b82f6", valor: 8200, percentual: 25 },
            { nome: "Combustível (Frota)", cor: "#ef4444", valor: 4800, percentual: 15 },
            { nome: "Impostos", cor: "#8b5cf6", valor: 3200, percentual: 10 },
            { nome: "Software & TI", cor: "#10b981", valor: 1600, percentual: 5 }
        ];
    }

    categorias.forEach(cat => {
        const html = `
            <div>
                <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px;">
                    <span style="font-weight: 500; color: var(--text-dark);">${cat.nome}</span>
                    <span style="color: var(--text-gray);">${cat.percentual}%</span>
                </div>
                <div style="width: 100%; background: #f1f5f9; border-radius: 4px; height: 6px; overflow: hidden;">
                    <div style="width: ${cat.percentual}%; background: ${cat.cor}; height: 100%; border-radius: 4px;"></div>
                </div>
                <div style="text-align: right; font-size: 11px; color: var(--text-gray); margin-top: 4px;">
                    ${formatarMoeda(cat.valor)}
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', html);
    });

    container.insertAdjacentHTML('beforeend', `
        <div style="text-align: center; margin-top: auto; padding-top: 16px;">
             <a href="/financeiro/pagar" class="btn-link" style="margin: 0 auto; text-decoration: none;">Ver todas as despesas</a>
        </div>
    `);
}

// ==========================================
// GRÁFICO DE FLUXO DE CAIXA (CHART.JS)
// ==========================================
function renderizarGraficoFluxo() {
    const ctx = document.getElementById('graficoFluxoCaixa');
    if (!ctx) return;

    // Dados fictícios projetando crescimento
    const meses = ['Ago', 'Set', 'Out', 'Nov', 'Dez', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul'];
    const receitasMock = [42000, 48000, 45000, 55000, 72000, 68000, 75000, 82000, 79000, 88000, 95000, 105000];
    const despesasMock = [35000, 38000, 40000, 42000, 58000, 52000, 54000, 60000, 58000, 65000, 70000, 72000];

    new Chart(ctx, {
        type: 'bar', // Tipo barra dupla
        data: {
            labels: meses,
            datasets: [
                {
                    label: 'Receitas',
                    data: receitasMock,
                    backgroundColor: '#15803d', // Verde LC Energia
                    borderRadius: 4,
                    barPercentage: 0.7,
                    categoryPercentage: 0.8
                },
                {
                    label: 'Despesas',
                    data: despesasMock,
                    backgroundColor: '#ef4444', // Vermelho alerta
                    borderRadius: 4,
                    barPercentage: 0.7,
                    categoryPercentage: 0.8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        boxWidth: 8,
                        font: { family: "'Poppins', sans-serif", size: 12 }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    titleFont: { family: "'Poppins', sans-serif" },
                    bodyFont: { family: "'Poppins', sans-serif" },
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) label += ': ';
                            if (context.parsed.y !== null) {
                                label += new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(context.parsed.y);
                            }
                            return label;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#f1f5f9', drawBorder: false },
                    ticks: {
                        font: { family: "'Poppins', sans-serif", size: 11 },
                        color: '#64748b',
                        callback: function(value) {
                            // Resume valores grandes para "K" (Ex: 100.000 vira 100k)
                            return value >= 1000 ? (value / 1000) + 'k' : value;
                        }
                    }
                },
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: {
                        font: { family: "'Poppins', sans-serif", size: 12 },
                        color: '#64748b'
                    }
                }
            }
        }
    });
}