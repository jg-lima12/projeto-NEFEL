// 🔐 PAINEL ADMINISTRATIVO - JOGOS INTERCLASSE IFRO CALAMA

// Variáveis globais
let usuarioLogado = false
let dadosCarregados = false

// Elementos DOM
const loginSection = document.getElementById("login-section")
const adminPanel = document.getElementById("admin-panel")
const loginForm = document.getElementById("login-form")
const loginError = document.getElementById("login-error")
const btnLogout = document.getElementById("btn-logout")

// 🚀 Inicialização
document.addEventListener("DOMContentLoaded", () => {
  configurarEventos()
  configurarTabs()
  verificarLogin()
})

// ⚙️ Configurar todos os eventos
function configurarEventos() {
  // Login
  loginForm.addEventListener("submit", fazerLogin)

  // Logout
  btnLogout.addEventListener("click", fazerLogout)

  // Formulários
  document.getElementById("form-noticia").addEventListener("submit", publicarNoticia)
  document.getElementById("form-torneio").addEventListener("submit", criarTorneio)

  // Busca e filtros
  document.getElementById("search-inscricoes").addEventListener("input", filtrarInscricoes)
  document.getElementById("filtro-esporte-inscricoes").addEventListener("change", filtrarInscricoes)
  document.getElementById("filtro-tipo-inscricoes").addEventListener("change", filtrarInscricoes)

  // Backup
  document.getElementById("btn-backup").addEventListener("click", fazerBackup)
  document.getElementById("btn-restore").addEventListener("click", () => {
    document.getElementById("file-restore").click()
  })
  document.getElementById("file-restore").addEventListener("change", restaurarBackup)
  document.getElementById("btn-clear").addEventListener("click", limparDados)

  // Exportar
  document.getElementById("btn-exportar-inscricoes").addEventListener("click", exportarInscricoes)
}

// 🔐 Verificar se já está logado
function verificarLogin() {
  const loginSalvo = localStorage.getItem("ifro_admin_logado")
  if (loginSalvo === "true") {
    usuarioLogado = true
    mostrarPainelAdmin()
  }
}

// 🚪 Sistema de login
function fazerLogin(e) {
  e.preventDefault()

  const usuario = document.getElementById("usuario").value.trim()
  const senha = document.getElementById("senha").value.trim()

  // Validação simples (em produção seria no servidor)
  if (usuario === "admin" && senha === "admin123") {
    usuarioLogado = true
    localStorage.setItem("ifro_admin_logado", "true")
    mostrarPainelAdmin()
    loginError.textContent = ""
    mostrarMensagem("✅ Login realizado com sucesso!", "success")
  } else {
    loginError.textContent = "❌ Usuário ou senha incorretos!"
    mostrarMensagem("❌ Credenciais inválidas!", "error")

    // Shake animation no form
    const loginBox = document.querySelector(".login-box")
    loginBox.style.animation = "shake 0.5s"
    setTimeout(() => {
      loginBox.style.animation = ""
    }, 500)
  }
}

// 🚪 Logout
function fazerLogout() {
  if (confirm("❌ Tem certeza que deseja sair?")) {
    usuarioLogado = false
    localStorage.removeItem("ifro_admin_logado")

    // Mostrar tela de login
    loginSection.style.display = "block"
    adminPanel.style.display = "none"
    btnLogout.style.display = "none"

    // Limpar formulários
    document.getElementById("login-form").reset()
    document.getElementById("form-noticia").reset()

    mostrarMensagem("🚪 Logout realizado com sucesso!", "info")
  }
}

// 🎛️ Mostrar painel administrativo
function mostrarPainelAdmin() {
  loginSection.style.display = "none"
  adminPanel.style.display = "block"
  btnLogout.style.display = "block"

  if (!dadosCarregados) {
    carregarDadosAdmin()
    dadosCarregados = true
  }

  atualizarDashboard()
}

// 📑 Configurar sistema de tabs
function configurarTabs() {
  const tabBtns = document.querySelectorAll(".tab-btn")
  const tabContents = document.querySelectorAll(".tab-content")

  tabBtns.forEach(btn => {
    btn.addEventListener("click", function() {
      const tabId = this.getAttribute("data-tab")

      // Remover classe active de todos
      tabBtns.forEach(b => b.classList.remove("active"))
      tabContents.forEach(c => c.classList.remove("active"))

      // Adicionar classe active ao clicado
      this.classList.add("active")
      document.getElementById(`tab-${tabId}`).classList.add("active")

      // Carregar dados específicos da tab
      if (tabId === "inscricoes") {
        atualizarListaInscricoes()
      } else if (tabId === "relatorios") {
        carregarRelatorios()
      } else if (tabId === "enchaveamento") {
        atualizarListaTorneios()
      }
    })
  })
}

// 🏆 Criar torneio
function criarTorneio(e) {
  e.preventDefault()

  const formData = new FormData(e.target)
  const novoTorneio = {
    id: Date.now(),
    nome: formData.get("nome").trim(),
    modalidade: formData.get("modalidade"),
    tipo: formData.get("tipo"),
    dataInicio: formData.get("dataInicio"),
    status: "planejamento",
    participantes: [],
    jogos: [],
    data: new Date().toISOString(),
  }

  // Validações
  if (!novoTorneio.nome || !novoTorneio.modalidade || !novoTorneio.tipo || !novoTorneio.dataInicio) {
    mostrarMensagem("❌ Todos os campos são obrigatórios!", "error")
    return
  }

  // Adicionar torneio
  const torneios = window.ifroJogos.obterTorneios()
  torneios.push(novoTorneio)
  window.ifroJogos.salvarTorneios(torneios)

  // Atualizar interface
  atualizarListaTorneios()
  atualizarDashboard()
  e.target.reset()

  mostrarMensagem(`🏆 Torneio "${novoTorneio.nome}" criado com sucesso!`, "success")
}

// 📰 Publicar notícia
function publicarNoticia(e) {
  e.preventDefault()

  const formData = new FormData(e.target)
  const novaNoticia = {
    id: Date.now(),
    titulo: formData.get("titulo").trim(),
    conteudo: formData.get("conteudo").trim(),
    esporte: formData.get("esporte") || "geral",
    destaque: formData.get("destaque") === "true",
    data: new Date().toISOString(),
  }

  // Validações
  if (!novaNoticia.titulo || !novaNoticia.conteudo) {
    mostrarMensagem("❌ Título e conteúdo são obrigatórios!", "error")
    return
  }

  // Adicionar notícia
  const noticias = obterNoticias()
  noticias.unshift(novaNoticia) // Adicionar no início
  salvarNoticias(noticias)

  // Atualizar interface
  atualizarListaNoticias()
  atualizarDashboard()
  e.target.reset()

  mostrarMensagem(`📢 Notícia "${novaNoticia.titulo}" publicada com sucesso!`, "success")
}

// 📋 Funções para gerenciar dados
function obterAlunos() {
  return JSON.parse(localStorage.getItem("ifro_alunos") || "[]")
}

function obterNoticias() {
  return JSON.parse(localStorage.getItem("ifro_noticias") || "[]")
}

function salvarNoticias(noticias) {
  localStorage.setItem("ifro_noticias", JSON.stringify(noticias))
}

// 📊 Atualizar dashboard
function atualizarDashboard() {
  const alunos = obterAlunos()
  const noticias = obterNoticias()

  // Contar turmas únicas
  const turmasUnicas = [...new Set(alunos.map(aluno => aluno.turma))].length

  document.getElementById("dash-alunos").textContent = alunos.length
  document.getElementById("dash-noticias").textContent = noticias.length
  document.getElementById("dash-turmas").textContent = turmasUnicas
}

// 📋 Atualizar lista de inscrições
function atualizarListaInscricoes() {
  const lista = document.getElementById("lista-inscricoes")
  const alunos = obterAlunos()

  document.getElementById("total-inscricoes-lista").textContent = alunos.length

  lista.innerHTML = ""

  if (alunos.length === 0) {
    lista.innerHTML = `
      <div style="text-align: center; padding: 3rem; color: #666;">
        <h3>📋 Nenhuma inscrição recebida</h3>
        <p>Aguardando inscrições dos alunos...</p>
      </div>
    `
    return
  }

  // Ordenar por data de inscrição (mais recentes primeiro)
  alunos.sort((a, b) => new Date(b.data) - new Date(a.data))

  alunos.forEach(aluno => {
    const esporteNome = window.ifroJogos.esportesMap[aluno.esporte] || aluno.esporte
    const tipoNome = window.ifroJogos.tiposInscricaoMap[aluno.tipo] || aluno.tipo
    const dataFormatada = new Date(aluno.data).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })

    const alunoDiv = document.createElement("div")
    alunoDiv.className = "aluno-item"
    alunoDiv.setAttribute("data-nome", aluno.nome.toLowerCase())
    alunoDiv.setAttribute("data-matricula", aluno.matricula.toLowerCase())
    alunoDiv.setAttribute("data-turma", aluno.turma.toLowerCase())
    alunoDiv.setAttribute("data-esporte", aluno.esporte)
    alunoDiv.setAttribute("data-tipo", aluno.tipo)

    alunoDiv.innerHTML = `
      <div class="item-actions">
        <button class="btn-small btn-delete" onclick="excluirInscricao(${aluno.id})">🗑️</button>
      </div>
      <h4>👤 ${aluno.nome}</h4>
      <div class="aluno-info">
        <strong>🎓 Matrícula:</strong> ${aluno.matricula}<br>
        <strong>🏫 Turma:</strong> ${aluno.turma}<br>
        <strong>⚽ Modalidade:</strong> ${esporteNome}<br>
        <strong>📋 Tipo:</strong> ${tipoNome}<br>
        ${aluno.telefone ? `<strong>📱 Telefone:</strong> ${aluno.telefone}<br>` : ''}
        <strong>📅 Inscrito em:</strong> ${dataFormatada}
      </div>
    `

    lista.appendChild(alunoDiv)
  })
}

// 🏆 Atualizar lista de torneios
function atualizarListaTorneios() {
  const lista = document.getElementById("lista-torneios")
  if (!lista) return

  const torneios = window.ifroJogos.obterTorneios()

  lista.innerHTML = ""

  if (torneios.length === 0) {
    lista.innerHTML = `
      <div style="text-align: center; padding: 3rem; color: #666; grid-column: 1 / -1;">
        <h3>🏆 Nenhum torneio criado</h3>
        <p>Crie o primeiro torneio para começar!</p>
      </div>
    `
    return
  }

  torneios.forEach(torneio => {
    const esporteNome = window.ifroJogos.esportesMap[torneio.modalidade] || torneio.modalidade
    const dataFormatada = new Date(torneio.dataInicio).toLocaleDateString("pt-BR")

    const torneioDiv = document.createElement("div")
    torneioDiv.className = "torneio-card"
    torneioDiv.innerHTML = `
      <div class="torneio-header">
        <h4>🏆 ${torneio.nome}</h4>
        <span class="status-badge status-${torneio.status}">${torneio.status}</span>
      </div>
      <div class="torneio-info">
        <p><strong>⚽ Modalidade:</strong> ${esporteNome}</p>
        <p><strong>📋 Tipo:</strong> ${torneio.tipo}</p>
        <p><strong>📅 Início:</strong> ${dataFormatada}</p>
        <p><strong>👥 Participantes:</strong> ${torneio.participantes.length}</p>
      </div>
      <div class="torneio-actions">
        <button class="btn-small btn-primary" onclick="gerenciarTorneio(${torneio.id})">⚙️ Gerenciar</button>
        <button class="btn-small btn-delete" onclick="excluirTorneio(${torneio.id})">🗑️</button>
      </div>
    `

    lista.appendChild(torneioDiv)
  })
}

// 📰 Atualizar lista de notícias
function atualizarListaNoticias() {
  const lista = document.getElementById("lista-noticias-admin")
  const noticias = obterNoticias()

  document.getElementById("total-noticias-lista").textContent = noticias.length

  lista.innerHTML = ""

  if (noticias.length === 0) {
    lista.innerHTML = `
      <div style="text-align: center; padding: 3rem; color: #666;">
        <h3>📰 Nenhuma notícia publicada</h3>
        <p>Publique a primeira notícia!</p>
      </div>
    `
    return
  }

  // Ordenar por data (mais recentes primeiro)
  noticias.sort((a, b) => new Date(b.data) - new Date(a.data))

  noticias.forEach(noticia => {
    const esporteNome = window.ifroJogos.esportesMap[noticia.esporte] || "📋 Geral"
    const dataFormatada = new Date(noticia.data).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })

    const noticiaDiv = document.createElement("div")
    noticiaDiv.className = "noticia-item"
    noticiaDiv.innerHTML = `
      <div class="item-actions">
        <button class="btn-small btn-delete" onclick="excluirNoticia(${noticia.id})">🗑️</button>
      </div>
      <h4>📰 ${noticia.titulo} ${noticia.destaque ? "⭐" : ""}</h4>
      <p>${noticia.conteudo}</p>
      <div class="noticia-info">
        <strong>⚽ Modalidade:</strong> ${esporteNome}<br>
        <strong>📅 Publicado em:</strong> ${dataFormatada}<br>
        <strong>⭐ Destaque:</strong> ${noticia.destaque ? "Sim" : "Não"}
      </div>
    `

    lista.appendChild(noticiaDiv)
  })
}

// 🔍 Filtrar inscrições
function filtrarInscricoes() {
  const termo = document.getElementById("search-inscricoes").value.toLowerCase()
  const esporteFiltro = document.getElementById("filtro-esporte-inscricoes").value
  const tipoFiltro = document.getElementById("filtro-tipo-inscricoes").value
  const itens = document.querySelectorAll(".aluno-item")

  itens.forEach(item => {
    const nome = item.getAttribute("data-nome")
    const matricula = item.getAttribute("data-matricula")
    const turma = item.getAttribute("data-turma")
    const esporte = item.getAttribute("data-esporte")
    const tipo = item.getAttribute("data-tipo")

    const matchTexto = nome.includes(termo) || matricula.includes(termo) || turma.includes(termo)
    const matchEsporte = !esporteFiltro || esporte === esporteFiltro
    const matchTipo = !tipoFiltro || tipo === tipoFiltro

    if (matchTexto && matchEsporte && matchTipo) {
      item.style.display = "block"
    } else {
      item.style.display = "none"
    }
  })
}

// 📄 Exportar inscrições
function exportarInscricoes() {
  const alunos = obterAlunos()
  
  if (alunos.length === 0) {
    mostrarMensagem("❌ Não há inscrições para exportar!", "error")
    return
  }

  // Criar CSV
  let csvContent = "Nome,Matrícula,Turma,Modalidade,Tipo,Telefone,Data de Inscrição\n"
  
  alunos.forEach(aluno => {
    const esporteNome = window.ifroJogos.esportesMap[aluno.esporte] || aluno.esporte
    const tipoNome = window.ifroJogos.tiposInscricaoMap[aluno.tipo] || aluno.tipo
    const dataFormatada = new Date(aluno.data).toLocaleDateString("pt-BR")
    
    csvContent += `"${aluno.nome}","${aluno.matricula}","${aluno.turma}","${esporteNome}","${tipoNome}","${aluno.telefone || ''}","${dataFormatada}"\n`
  })

  // Download do arquivo
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = `inscricoes-jogos-ifro-${new Date().toISOString().split('T')[0]}.csv`
  link.click()

  mostrarMensagem("📄 Lista de inscrições exportada com sucesso!", "success")
}

// 🗑️ Excluir inscrição
function excluirInscricao(id) {
  if (confirm("❌ Tem certeza que deseja excluir esta inscrição?")) {
    const alunos = obterAlunos()
    const alunosAtualizados = alunos.filter(aluno => aluno.id !== id)
    window.ifroJogos.salvarAlunos(alunosAtualizados)

    atualizarListaInscricoes()
    atualizarDashboard()
    mostrarMensagem("🗑️ Inscrição excluída com sucesso!", "info")
  }
}

// 🗑️ Excluir notícia
function excluirNoticia(id) {
  if (confirm("❌ Tem certeza que deseja excluir esta notícia?")) {
    const noticias = obterNoticias()
    const noticiasAtualizadas = noticias.filter(noticia => noticia.id !== id)
    salvarNoticias(noticiasAtualizadas)

    atualizarListaNoticias()
    atualizarDashboard()
    mostrarMensagem("🗑️ Notícia excluída com sucesso!", "info")
  }
}

// 🗑️ Excluir torneio
function excluirTorneio(id) {
  if (confirm("❌ Tem certeza que deseja excluir este torneio?")) {
    const torneios = window.ifroJogos.obterTorneios()
    const torneiosAtualizados = torneios.filter(torneio => torneio.id !== id)
    window.ifroJogos.salvarTorneios(torneiosAtualizados)

    atualizarListaTorneios()
    atualizarDashboard()
    mostrarMensagem("🗑️ Torneio excluído com sucesso!", "info")
  }
}

// ⚙️ Gerenciar torneio
function gerenciarTorneio(id) {
  const torneios = window.ifroJogos.obterTorneios()
  const torneio = torneios.find(t => t.id === id)
  
  if (!torneio) return

  // Aqui você pode implementar uma modal ou página para gerenciar o torneio
  mostrarMensagem(`⚙️ Gerenciamento do torneio "${torneio.nome}" em desenvolvimento!`, "info")
}

// 📊 Carregar relatórios
function carregarRelatorios() {
  const alunos = obterAlunos()

  // Gráfico de modalidades
  const modalidadesDiv = document.getElementById("grafico-modalidades")
  const participantesPorEsporte = {}

  alunos.forEach(aluno => {
    const esporte = window.ifroJogos.esportesMap[aluno.esporte] || aluno.esporte
    participantesPorEsporte[esporte] = (participantesPorEsporte[esporte] || 0) + 1
  })

  modalidadesDiv.innerHTML = ""

  if (Object.keys(participantesPorEsporte).length === 0) {
    modalidadesDiv.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">📊 Nenhum dado disponível</p>'
  } else {
    Object.entries(participantesPorEsporte)
      .sort(([, a], [, b]) => b - a)
      .forEach(([esporte, count]) => {
        const barra = document.createElement("div")
        barra.style.cssText = `
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          padding: 1rem;
          background: #f8f9fa;
          border-radius: 10px;
          border-left: 4px solid #1e5128;
        `

        const porcentagem = (count / alunos.length) * 100

        barra.innerHTML = `
          <span style="font-weight: 500; flex: 1;">${esporte}</span>
          <div style="flex: 2; margin: 0 1rem;">
            <div style="background: #e9ecef; height: 10px; border-radius: 5px;">
              <div style="background: linear-gradient(135deg, #1e5128, #2d5a3d); height: 100%; width: ${porcentagem}%; border-radius: 5px; transition: width 0.5s ease;"></div>
            </div>
          </div>
          <span style="font-weight: 600; color: #1e5128; min-width: 40px; text-align: right;">${count}</span>
        `

        modalidadesDiv.appendChild(barra)
      })
  }

  // Gráfico de turmas
  const turmasDiv = document.getElementById("grafico-turmas")
  const participantesPorTurma = {}

  alunos.forEach(aluno => {
    participantesPorTurma[aluno.turma] = (participantesPorTurma[aluno.turma] || 0) + 1
  })

  turmasDiv.innerHTML = ""

  if (Object.keys(participantesPorTurma).length === 0) {
    turmasDiv.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">🏫 Nenhum dado disponível</p>'
  } else {
    Object.entries(participantesPorTurma)
      .sort(([, a], [, b]) => b - a)
      .forEach(([turma, count]) => {
        const barra = document.createElement("div")
        barra.style.cssText = `
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          padding: 1rem;
          background: #f8f9fa;
          border-radius: 10px;
          border-left: 4px solid #ff6b35;
        `

        const porcentagem = (count / alunos.length) * 100

        barra.innerHTML = `
          <span style="font-weight: 500; flex: 1;">${turma}</span>
          <div style="flex: 2; margin: 0 1rem;">
            <div style="background: #e9ecef; height: 10px; border-radius: 5px;">
              <div style="background: linear-gradient(135deg, #ff6b35, #f7931e); height: 100%; width: ${porcentagem}%; border-radius: 5px; transition: width 0.5s ease;"></div>
            </div>
          </div>
          <span style="font-weight: 600; color: #ff6b35; min-width: 40px; text-align: right;">${count}</span>
        `

        turmasDiv.appendChild(barra)
      })
  }

  // Gráfico de tempo (inscrições por dia)
  const tempoDiv = document.getElementById("grafico-tempo")
  const inscricoesPorDia = {}

  alunos.forEach(aluno => {
    const data = new Date(aluno.data).toLocaleDateString("pt-BR")
    inscricoesPorDia[data] = (inscricoesPorDia[data] || 0) + 1
  })

  tempoDiv.innerHTML = ""

  if (Object.keys(inscricoesPorDia).length === 0) {
    tempoDiv.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">📅 Nenhum dado disponível</p>'
  } else {
    Object.entries(inscricoesPorDia)
      .sort(([a], [b]) => new Date(a.split("/").reverse().join("-")) - new Date(b.split("/").reverse().join("-")))
      .forEach(([data, count]) => {
        const barra = document.createElement("div")
        barra.style.cssText = `
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          padding: 1rem;
          background: #f8f9fa;
          border-radius: 10px;
          border-left: 4px solid #17a2b8;
        `

        const maxInscricoes = Math.max(...Object.values(inscricoesPorDia))
        const porcentagem = (count / maxInscricoes) * 100

        barra.innerHTML = `
          <span style="font-weight: 500; flex: 1;">📅 ${data}</span>
          <div style="flex: 2; margin: 0 1rem;">
            <div style="background: #e9ecef; height: 10px; border-radius: 5px;">
              <div style="background: linear-gradient(135deg, #17a2b8, #138496); height: 100%; width: ${porcentagem}%; border-radius: 5px; transition: width 0.5s ease;"></div>
            </div>
          </div>
          <span style="font-weight: 600; color: #17a2b8; min-width: 40px; text-align: right;">${count}</span>
        `

        tempoDiv.appendChild(barra)
      })
  }

  // Ranking de modalidades
  const rankingDiv = document.getElementById("ranking-modalidades")
  rankingDiv.innerHTML = ""

  if (Object.keys(participantesPorEsporte).length === 0) {
    rankingDiv.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">🏆 Nenhum dado disponível</p>'
  } else {
    const ranking = Object.entries(participantesPorEsporte)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5) // Top 5

    ranking.forEach(([esporte, count], index) => {
      const posicao = index + 1
      const medalha = posicao === 1 ? "🥇" : posicao === 2 ? "🥈" : posicao === 3 ? "🥉" : ""

      const item = document.createElement("div")
      item.className = "ranking-item"
      item.innerHTML = `
        <span style="font-weight: 600;">${medalha} ${posicao}º ${esporte}</span>
        <span style="font-weight: 700; color: #1e5128;">${count} inscritos</span>
      `

      rankingDiv.appendChild(item)
    })
  }
}

// 💾 Fazer backup
function fazerBackup() {
  const dados = {
    alunos: obterAlunos(),
    noticias: obterNoticias(),
    torneios: window.ifroJogos.obterTorneios(),
    dataBackup: new Date().toISOString(),
    versao: "2.0",
  }

  const dataStr = JSON.stringify(dados, null, 2)
  const dataBlob = new Blob([dataStr], { type: "application/json" })

  const link = document.createElement("a")
  link.href = URL.createObjectURL(dataBlob)
  link.download = `backup-jogos-ifro-${new Date().toISOString().split("T")[0]}.json`
  link.click()

  mostrarMensagem("💾 Backup realizado com sucesso!", "success")
}

// 📤 Restaurar backup
function restaurarBackup(e) {
  const file = e.target.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (event) => {
    try {
      const dados = JSON.parse(event.target.result)

      if (dados.alunos && dados.noticias) {
        if (confirm("❌ Tem certeza que deseja restaurar o backup? Isso substituirá todos os dados atuais!")) {
          localStorage.setItem("ifro_alunos", JSON.stringify(dados.alunos))
          localStorage.setItem("ifro_noticias", JSON.stringify(dados.noticias))
          
          if (dados.torneios) {
            localStorage.setItem("ifro_torneios", JSON.stringify(dados.torneios))
          }

          // Recarregar dados
          atualizarListaInscricoes()
          atualizarListaNoticias()
          atualizarListaTorneios()
          atualizarDashboard()

          mostrarMensagem("📤 Backup restaurado com sucesso!", "success")
        }
      } else {
        mostrarMensagem("❌ Arquivo de backup inválido!", "error")
      }
    } catch (error) {
      mostrarMensagem("❌ Erro ao ler arquivo de backup!", "error")
    }
  }

  reader.readAsText(file)
  e.target.value = "" // Limpar input
}

// 🗑️ Limpar todos os dados
function limparDados() {
  if (confirm("🗑️ ATENÇÃO! Tem certeza que deseja limpar TODOS os dados? Esta ação não pode ser desfeita!")) {
    if (confirm("⚠️ ÚLTIMA CONFIRMAÇÃO! Todas as inscrições, notícias e torneios serão removidos permanentemente!")) {
      localStorage.removeItem("ifro_alunos")
      localStorage.removeItem("ifro_noticias")
      localStorage.removeItem("ifro_torneios")

      // Reinicializar com dados vazios
      localStorage.setItem("ifro_alunos", "[]")
      localStorage.setItem("ifro_noticias", "[]")
      localStorage.setItem("ifro_torneios", "[]")

      // Recarregar dados
      atualizarListaInscricoes()
      atualizarListaNoticias()
      atualizarListaTorneios()
      atualizarDashboard()

      mostrarMensagem("🗑️ Todos os dados foram removidos!", "info")
    }
  }
}

// 📊 Carregar dados iniciais do admin
function carregarDadosAdmin() {
  atualizarListaInscricoes()
  atualizarListaNoticias()
  atualizarListaTorneios()
}

// 📢 Mostrar mensagens
function mostrarMensagem(texto, tipo) {
  // Usar a função do script principal se disponível
  if (window.ifroJogos && window.ifroJogos.mostrarToast) {
    window.ifroJogos.mostrarToast(texto, tipo)
    return
  }

  // Fallback para mensagem simples
  const toast = document.createElement("div")
  toast.className = `toast ${tipo}`
  toast.textContent = texto

  document.body.appendChild(toast)

  setTimeout(() => {
    toast.classList.add("show")
  }, 100)

  setTimeout(() => {
    toast.classList.remove("show")
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast)
      }
    }, 300)
  }, 4000)
}
