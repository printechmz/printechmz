// Lista dos 9 serviços com imagens reais e preços em MZN
const servicosLista = [
  { nome: "Impressão Digital Profissional", desc: "Serviços de impressão rápida com qualidade superior", img: "imagens/1.jpg", preco: "0.50 MZN/página", valorBase: 0.50 },
  { nome: "Encadernação e Plastificação", desc: "Acabamento resistente para projetos e documentos", img: "imagens/2.jfif", preco: "25.00 MZN", valorBase: 25.00 },
  { nome: "Criação de Cartões de Visita", desc: "Cartões premium com design profissional", img: "imagens/3.jpg", preco: "180.00 MZN", valorBase: 180.00 },
  { nome: "Digitalização de Documentos", desc: "Digitalização com organização e nitidez", img: "imagens/4.jpg", preco: "0.30 MZN/página", valorBase: 0.30 },
  { nome: "Design Gráfico Personalizado", desc: "Identidade visual, logotipos e peças criativas", img: "imagens/5.jpg", preco: "400.00 MZN/hora", valorBase: 400.00 },
  { nome: "Impressão de Materiais Comerciais", desc: "Flyers, banners e materiais promocionais", img: "imagens/6.jpg", preco: "Sob consulta", valorBase: 0 },
  { nome: "Serviços de Informática", desc: "Suporte técnico, manutenção e configuração", img: "imagens/7.jpg", preco: "600.00 MZN/sessão", valorBase: 600.00 },
  { nome: "Impressão Acadêmica", desc: "Trabalhos, monografias e teses com acabamento profissional", img: "imagens/8.jpg", preco: "0.40 MZN/página", valorBase: 0.40 },
  { nome: "Sublimação e Personalização", desc: "Brindes, camisetas e canecas personalizadas", img: "imagens/9.gif", preco: "200.00 MZN/unidade", valorBase: 200.00 }
];

let pedidosMock = [];
let usuarioLogado = false;
let slideIndex = 0;
const slides = document.querySelectorAll('.slide');

// Função para animar o slideshow (a cada 3 segundos)
function startSlideshow() {
  if (!slides.length) return;
  setInterval(() => {
    slides[slideIndex].classList.remove('active');
    slideIndex = (slideIndex + 1) % slides.length;
    slides[slideIndex].classList.add('active');
  }, 3000);
}

// Elementos DOM
const servicesGrid = document.getElementById('servicesGrid');
const dashboardStats = document.getElementById('dashboardStats');
const quickActions = document.getElementById('quickActions');
const historicoLista = document.getElementById('historicoLista');
const notifCountSpan = document.getElementById('notifCount');
const toast = document.getElementById('notificacaoToast');
const loginModal = document.getElementById('loginModal');
const loginBtn = document.getElementById('loginBtn');
const pedidosModal = document.getElementById('pedidosModal');
const historicoModalLista = document.getElementById('historicoModalLista');
const orcamentoModal = document.getElementById('orcamentoModal');
const orcamentoModalContent = document.getElementById('orcamentoModalContent');
const pageContent = document.getElementById('pageContent');

// Funções do Modal de Orçamento
function aplicarBlur() {
  if (pageContent) pageContent.classList.add('blurred');
}

function removerBlur() {
  if (pageContent) pageContent.classList.remove('blurred');
}

function abrirModalOrcamento(total, servico) {
  orcamentoModal.style.display = 'flex';
  aplicarBlur();
  if (total > 0) {
    orcamentoModalContent.innerHTML = `
      <p>Você solicitou orçamento para:</p>
      <strong>${servico}</strong>
      <div class="valor-grande">💰 ${total.toFixed(2)} MZN</div>
      <p><small>Entraremos em contacto para confirmar o pedido.</small></p>
      <button class="btn btn-primary" onclick="fecharModalOrcamento()">Voltar ao Index</button>
    `;
  } else {
    orcamentoModalContent.innerHTML = `
      <p>⚠️ Nenhum orçamento disponível</p>
      <p><small>Selecione um serviço válido.</small></p>
      <button class="btn btn-primary" onclick="fecharModalOrcamento()">Voltar ao Index</button>
    `;
  }
}

function fecharModalOrcamento() {
  orcamentoModal.style.display = 'none';
  removerBlur();
}

// Funções do Modal de Pedidos
function abrirModalPedidos() {
  pedidosModal.style.display = 'flex';
  marcarNotificacoesLidas();
  atualizarHistoricoModal();
}

function fecharModalPedidos() {
  pedidosModal.style.display = 'none';
}

function atualizarHistoricoModal() {
  if (pedidosMock.length === 0) {
    historicoModalLista.innerHTML = '<p style="color:#6c757d; text-align:center;">Nenhum pedido registrado.</p>';
    return;
  }
  let html = '';
  pedidosMock.slice().reverse().forEach(p => {
    html += `<div style="border-bottom:1px solid #e2e8f0; padding: 12px 0;">
              <i class="fas fa-receipt"></i> <strong>${p.servico}</strong><br>
              <small>📅 ${p.data} | Status: <span style="color: #00c3a0; font-weight:600;">${p.status}</span></small><br>
              <small>💰 ${p.valor} MZN</small>
             </div>`;
  });
  historicoModalLista.innerHTML = html;
}

// Notificações
function exibirNotificacao(msg) {
  toast.innerText = msg;
  toast.style.display = 'block';
  setTimeout(() => toast.style.display = 'none', 3500);
}

// Função para solicitar um serviço (adiciona ao histórico)
function solicitarServico(servico) {
  if (servico.valorBase === 0) {
    exibirNotificacao(`✅ Serviço "${servico.nome}" solicitado! Entraremos em contacto para orçamento.`);
  } else {
    exibirNotificacao(`✅ Serviço "${servico.nome}" solicitado! Valor base: ${servico.preco}. Em breve confirmamos.`);
  }
  // Adiciona ao histórico como pedido pendente
  const hoje = new Date().toLocaleDateString('pt-BR');
  const valorExibido = servico.valorBase > 0 ? servico.valorBase.toFixed(2) : "Sob consulta";
  pedidosMock.unshift({
    id: Date.now(),
    servico: servico.nome,
    status: "pendente",
    valor: servico.valorBase > 0 ? servico.valorBase.toFixed(2) : "A definir",
    data: hoje,
    lida: false
  });
  atualizarHistorico();
  atualizarDashboard();
}

// Renderizar cards de serviços com imagens e botão Solicitar
function renderServicos() {
  servicesGrid.innerHTML = '';
  servicosLista.forEach(serv => {
    const card = document.createElement('div');
    card.className = 'service-card';
    card.innerHTML = `
      <img src="${serv.img}" alt="${serv.nome}" class="service-img" loading="lazy">
      <div class="service-icon"><i class="fas fa-print"></i></div>
      <h3>${serv.nome}</h3>
      <p>${serv.desc}</p>
      <small><strong>${serv.preco}</strong></small>
      <button class="service-btn"><i class="fas fa-cart-plus"></i> Solicitar Serviço</button>
    `;
    const btn = card.querySelector('.service-btn');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      solicitarServico(serv);
    });
    // manter o clique no card apenas para informação extra (opcional)
    card.addEventListener('click', (e) => {
      if (e.target !== btn) {
        exibirNotificacao(`📄 ${serv.nome} - Preço: ${serv.preco}. Use o botão "Solicitar Serviço" para pedir.`);
      }
    });
    servicesGrid.appendChild(card);
  });
}

// Dashboard dinâmica
function atualizarDashboard() {
  const total = pedidosMock.length;
  const producao = pedidosMock.filter(p => p.status === 'produção').length;
  const concluidos = pedidosMock.filter(p => p.status === 'concluído').length;
  const pendentes = pedidosMock.filter(p => p.status === 'pendente').length;
  dashboardStats.innerHTML = `
    <div class="stat-card"><div class="stat-icon"><i class="fas fa-copy"></i></div><div class="stat-info"><h4>${total}</h4><p>Pedidos totais</p></div></div>
    <div class="stat-card"><div class="stat-icon"><i class="fas fa-hourglass-half"></i></div><div class="stat-info"><h4>${pendentes}</h4><p>Solicitados</p></div></div>
    <div class="stat-card"><div class="stat-icon"><i class="fas fa-gear"></i></div><div class="stat-info"><h4>${producao}</h4><p>Em produção</p></div></div>
    <div class="stat-card"><div class="stat-icon"><i class="fas fa-check-circle"></i></div><div class="stat-info"><h4>${concluidos}</h4><p>Concluídos</p></div></div>
  `;
  const atalhos = ['Impressão', 'Encadernação', 'Cartões', 'Digitalização', 'Design'];
  quickActions.innerHTML = '';
  atalhos.forEach(nome => {
    const btn = document.createElement('button');
    btn.className = 'quick-btn';
    btn.innerHTML = `<i class="fas fa-bolt"></i> ${nome}`;
    btn.onclick = () => exibirNotificacao(`Atalho: ${nome} - Fale connosco pelo WhatsApp!`);
    quickActions.appendChild(btn);
  });
}

// Histórico
function atualizarHistorico() {
  if (pedidosMock.length === 0) {
    historicoLista.innerHTML = '<p style="color:#6c757d;">Nenhum pedido registrado.</p>';
    notifCountSpan.innerText = '0';
    return;
  }
  let html = '';
  pedidosMock.slice().reverse().forEach(p => {
    html += `<div style="border-bottom:1px solid #e2e8f0; padding: 8px 0;">
              <i class="fas fa-receipt"></i> <strong>${p.servico}</strong> - ${p.data} - Status: ${p.status}<br>
              <small>Valor: ${p.valor} MZN</small>
             </div>`;
  });
  historicoLista.innerHTML = html;
  atualizarHistoricoModal();
  const naoLidas = pedidosMock.filter(p => !p.lida).length;
  notifCountSpan.innerText = naoLidas;
  if (naoLidas > 0) exibirNotificacao(`🔔 ${naoLidas} novo(s) pedido(s) no histórico!`);
}

function adicionarPedidoSimulado() {
  const servicos = ['Impressão Digital', 'Encadernação', 'Cartões de Visita', 'Sublimação', 'Design Gráfico'];
  const statusList = ['produção', 'concluído', 'pendente'];
  const randomServ = servicos[Math.floor(Math.random() * servicos.length)];
  const randomStatus = statusList[Math.floor(Math.random() * statusList.length)];
  const valor = (Math.random() * 800 + 50).toFixed(2);
  const hoje = new Date().toLocaleDateString('pt-BR');
  pedidosMock.unshift({
    id: Date.now(),
    servico: randomServ,
    status: randomStatus,
    valor: valor,
    data: hoje,
    lida: false
  });
  atualizarHistorico();
  atualizarDashboard();
  exibirNotificacao(`📦 Novo pedido simulado: ${randomServ} - ${valor} MZN (${randomStatus})`);
}

function marcarNotificacoesLidas() {
  pedidosMock.forEach(p => p.lida = true);
  atualizarHistorico();
  exibirNotificacao("Notificações marcadas como lidas.");
}

// Orçamento
function calcularOrcamento() {
  try {
    const servicoSelect = document.getElementById('servicoOrcamento');
    const quantidadeInput = document.getElementById('quantidadeOrc');
    const resultDiv = document.getElementById('resultOrcamento');
    
    if (!servicoSelect || !quantidadeInput || !resultDiv) {
      console.error('Elementos do orçamento não encontrados');
      return;
    }
    
    const tipo = servicoSelect.value;
    let qtd = parseFloat(quantidadeInput.value) || 1;
    if (isNaN(qtd) || qtd < 1) qtd = 1;
    
    let total = 0;
    switch (tipo) {
      case 'impressao': total = 0.50 * qtd; break;
      case 'encadernacao': total = 25.00; break;
      case 'cartao': total = 180.00; break;
      case 'digitalizacao': total = 0.30 * qtd; break;
      case 'design': total = 400.00 * qtd; break;
      default: total = 0;
    }
    
    if (total > 0) {
      resultDiv.innerHTML = `💰 Orçamento estimado: ${total.toFixed(2)} MZN<br><small>Solicite já pelo chat ou botão "Solicitar Serviço"!</small>`;
      exibirNotificacao(`✅ Orçamento calculado: ${total.toFixed(2)} MZN`);
    } else {
      resultDiv.innerHTML = `⚠️ Selecione um serviço válido.`;
    }
    const servicoNome = servicoSelect.options[servicoSelect.selectedIndex]?.text || 'Orçamento';
    abrirModalOrcamento(total, servicoNome);
  } catch (error) {
    console.error('Erro ao calcular orçamento:', error);
    exibirNotificacao('⚠️ Erro ao calcular orçamento. Tente novamente.');
    abrirModalOrcamento(0, 'Orçamento inválido');
  }
}

// Upload
function simularUpload(file) {
  if (!file) return;
  const statusDiv = document.getElementById('uploadStatus');
  statusDiv.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Enviando ${file.name}...`;
  setTimeout(() => {
    statusDiv.innerHTML = `<i class="fas fa-check-circle" style="color:green"></i> Arquivo enviado! Entraremos em contacto.`;
    exibirNotificacao(`📎 Arquivo "${file.name}" recebido com sucesso.`);
  }, 1200);
}

// Chat
function enviarChat() {
  const input = document.getElementById('chatInput');
  const msg = input.value.trim();
  if (!msg) return;
  const chatDiv = document.getElementById('chatMessages');
  chatDiv.innerHTML += `<div><span class="msg-user" style="background:#0a1c2f; color:white;">Você:</span> ${msg}</div>`;
  chatDiv.scrollTop = chatDiv.scrollHeight;
  input.value = '';
  setTimeout(() => {
    chatDiv.innerHTML += `<div><span class="msg-user">Suporte:</span> Obrigado! Responderemos em breve via WhatsApp. 🚀</div>`;
    chatDiv.scrollTop = chatDiv.scrollHeight;
    exibirNotificacao("Suporte online! Em breve retornamos.");
  }, 1000);
}

// Modal Login
function mostrarModalLogin() {
  loginModal.style.display = 'flex';
}
function fecharModal() {
  loginModal.style.display = 'none';
}
document.querySelector('.close-modal').addEventListener('click', fecharModal);
window.addEventListener('click', (e) => {
  if (e.target === loginModal) fecharModal();
});
document.getElementById('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const user = document.getElementById('loginUser').value;
  if (user.trim() !== "") {
    usuarioLogado = true;
    exibirNotificacao(`Bem-vindo, ${user}! Área de cliente em construção.`);
    fecharModal();
  } else {
    exibirNotificacao("Digite um nome de usuário.");
  }
});

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  startSlideshow();

  pedidosMock = [
    { id: 1, servico: 'Impressão Digital', status: 'produção', valor: '187.50', data: '10/05/2025', lida: false },
    { id: 2, servico: 'Cartões de Visita', status: 'concluído', valor: '180.00', data: '08/05/2025', lida: false }
  ];
  renderServicos();
  atualizarDashboard();
  atualizarHistorico();

  // Event listeners para orçamento
  const calcBtn = document.getElementById('calcularOrcamentoBtn');
  const servicoSelect = document.getElementById('servicoOrcamento');
  const qtdInput = document.getElementById('quantidadeOrc');
  
  if (calcBtn) calcBtn.addEventListener('click', calcularOrcamento);
  if (servicoSelect) servicoSelect.addEventListener('change', calcularOrcamento);
  if (qtdInput) qtdInput.addEventListener('input', calcularOrcamento);
  
  document.getElementById('simularPedidoBtn').addEventListener('click', adicionarPedidoSimulado);
  document.getElementById('fileUploadBtn').addEventListener('click', () => document.getElementById('fileInput').click());
  document.getElementById('fileInput').addEventListener('change', (e) => {
    if (e.target.files.length) simularUpload(e.target.files[0]);
  });
  document.getElementById('sendChatBtn').addEventListener('click', enviarChat);
  document.getElementById('chatInput').addEventListener('keypress', (e) => { if (e.key === 'Enter') enviarChat(); });
  document.getElementById('showPedidosLink').addEventListener('click', (e) => {
    e.preventDefault();
    abrirModalPedidos();
  });
  document.querySelector('.close-modal-pedidos').addEventListener('click', fecharModalPedidos);
  document.getElementById('fecharPedidosModal').addEventListener('click', fecharModalPedidos);
  window.addEventListener('click', (e) => {
    if (e.target === pedidosModal) fecharModalPedidos();
    if (e.target === orcamentoModal) fecharModalOrcamento();
  });
  document.getElementById('showSuporteLink').addEventListener('click', (e) => {
    e.preventDefault();
    const suporteCard = document.querySelector('.chat-preview')?.closest('.module-card');
    if (suporteCard) suporteCard.scrollIntoView({ behavior: 'smooth' });
  });
  loginBtn.addEventListener('click', mostrarModalLogin);
});