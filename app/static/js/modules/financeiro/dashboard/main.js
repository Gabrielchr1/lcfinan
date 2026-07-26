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
let chartFluxoCaixa = null; // Variável global para guardar a instância do gráfico

function renderizarGraficoFluxo() {
    const ctx = document.getElementById('graficoFluxoCaixa');
    if (!ctx) return;

    // Se o gráfico já existe, nós o destruímos antes de criar outro (útil para quando muda o tema)
    if (chartFluxoCaixa) {
        chartFluxoCaixa.destroy();
    }

    // 1. Descobre qual é o tema atual para ajustar as cores das fontes e das linhas
    const isDark = document.body.classList.contains('dark-theme');
    const textColor = isDark ? '#94a3b8' : '#64748b'; // Cinza claro no dark, cinza escuro no light
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)'; // Linhas super discretas

    // Dados fictícios
    const meses = ['Ago', 'Set', 'Out', 'Nov', 'Dez', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul'];
    const receitasMock = [42000, 48000, 45000, 55000, 72000, 68000, 75000, 82000, 79000, 88000, 95000, 105000];
    const despesasMock = [35000, 38000, 40000, 42000, 58000, 52000, 54000, 60000, 58000, 65000, 70000, 72000];

    chartFluxoCaixa = new Chart(ctx, {
        type: 'bar', 
        data: {
            labels: meses,
            datasets: [
                {
                    label: 'Receitas',
                    data: receitasMock,
                    // Cor verde mais suave e elegante (com transparência)
                    backgroundColor: isDark ? 'rgba(34, 197, 94, 0.85)' : 'rgba(21, 128, 61, 0.75)', 
                    hoverBackgroundColor: isDark ? '#22c55e' : '#15803d',
                    borderRadius: 6, // Cantos mais arredondados
                    borderSkipped: false, // Arredonda a base também
                    barPercentage: 0.55, // Barras mais finas
                    categoryPercentage: 0.7
                },
                {
                    label: 'Despesas',
                    data: despesasMock,
                    // Cor vermelha mais suave e elegante
                    backgroundColor: isDark ? 'rgba(244, 63, 94, 0.85)' : 'rgba(225, 29, 72, 0.75)',
                    hoverBackgroundColor: isDark ? '#f43f5e' : '#e11d48',
                    borderRadius: 6,
                    borderSkipped: false,
                    barPercentage: 0.55,
                    categoryPercentage: 0.7
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index', // Ao passar o mouse, mostra receitas e despesas juntas no tooltip
                intersect: false,
            },
            plugins: {
                legend: {
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        boxWidth: 8,
                        boxHeight: 8,
                        color: textColor, // Cor da fonte ajustável ao tema
                        font: { family: "'Poppins', sans-serif", size: 12, weight: 500 }
                    }
                },
                tooltip: {
                    backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                    titleColor: isDark ? '#f8fafc' : '#0f172a',
                    bodyColor: isDark ? '#cbd5e1' : '#475569',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                    borderWidth: 1,
                    padding: 12,
                    boxPadding: 6,
                    usePointStyle: true,
                    titleFont: { family: "'Poppins', sans-serif", size: 13, weight: 600 },
                    bodyFont: { family: "'Poppins', sans-serif", size: 12 },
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
                    border: { display: false }, // Remove a linha dura do eixo Y
                    grid: { 
                        color: gridColor, 
                        drawTicks: false, // Remove os tracinhos para fora do gráfico
                        borderDash: [5, 5] // Deixa a linha do fundo pontilhada
                    },
                    ticks: {
                        color: textColor,
                        padding: 10,
                        font: { family: "'Poppins', sans-serif", size: 11 },
                        callback: function(value) {
                            return value >= 1000 ? (value / 1000) + 'k' : value;
                        }
                    }
                },
                x: {
                    border: { display: false },
                    grid: { display: false }, // Remove as linhas verticais do fundo
                    ticks: {
                        color: textColor,
                        padding: 10,
                        font: { family: "'Poppins', sans-serif", size: 12 }
                    }
                }
            }
        }
    });
}