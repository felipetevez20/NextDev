// Navegacao

function modulosAtuais(usuario = estado.usuarioLogado) {
  const curso = usuario.curso && cursos[usuario.curso] ? usuario.curso : Object.keys(cursos)[0];
  const nivel = usuario.nivel && cursos[curso][usuario.nivel] ? usuario.nivel : "Iniciante";
  return cursos[curso][nivel] || [];
}

function chaveModuloNivel(curso, nivel, modulo) {
  return `${estado.usuarioLogado.email}_${curso}_${nivel}_${modulo}`;
}

function progressoNivel(curso, nivel) {
  const modulos = cursos[curso][nivel] || [];
  return modulos.map((_, i) => Math.round(Number(estado.progresso[chaveModuloNivel(curso, nivel, i)] || 0)));
}

function nivelAnterior(nivel) {
  const index = niveis.indexOf(nivel);
  return index > 0 ? niveis[index - 1] : null;
}

function nivelLiberado(curso, nivel) {
  return Boolean(cursos[curso] && cursos[curso][nivel]);
}

function opcoesNiveisParaCurso(curso, nivelAtual = "Iniciante") {
  return niveis.map(nivel => {
    const selected = nivel === nivelAtual ? "selected" : "";
    return `<option value="${nivel}" ${selected}>${nivel}</option>`;
  }).join("");
}

function podeMudarParaCursoNivel(curso, nivel) {
  return Boolean(cursos[curso] && cursos[curso][nivel]);
}


function atualizarUsuario() {
  estado.usuarios = estado.usuarios.map(u => u.email === estado.usuarioLogado.email ? estado.usuarioLogado : u);
}

function nomeExibicao(usuario) {
  return usuario.nome || usuario.nickname || usuario.nomeCompleto || "Usuário";
}

function nomeCompletoPerfil(usuario) {
  return usuario.nomeCompleto || usuario.nome || "Não informado";
}

function fotoPerfilHtml(usuario, classe) {
  if (usuario.fotoPerfil) {
    return `<div class="${classe}"><img src="${usuario.fotoPerfil}" alt="Foto de perfil"></div>`;
  }
  return `<div class="${classe}">${icone("usuario")}</div>`;
}

function lerFotoPerfil(input, callback) {
  const arquivo = input.files && input.files[0];
  if (!arquivo) return;

  const leitor = new FileReader();
  leitor.onload = () => callback(leitor.result);
  leitor.readAsDataURL(arquivo);
}


function travarTelaModal() {
  document.body.classList.add("modal-confirmacao-aberto");
}

function destravarTelaModal() {
  document.body.classList.remove("modal-confirmacao-aberto");
}


function abrirModalConfirmacao({icone: iconeModal = icone("alerta"), titulo, texto, confirmarTexto = "Confirmar", cancelarTexto = "Cancelar", aoConfirmar}) {
  const antigo = document.getElementById("modalConfirmacao");
  if (antigo) antigo.remove();

  travarTelaModal();

  const modal = document.createElement("div");
  modal.id = "modalConfirmacao";
  modal.className = "modal-fundo";
  modal.innerHTML = `
    <div class="modal-card" onclick="event.stopPropagation()">
      <div class="modal-icone">${iconeModal}</div>
      <h3>${titulo}</h3>
      <p>${texto}</p>
      <div class="modal-acoes">
        <button class="botao botao-secundario" id="modalCancelar">${cancelarTexto}</button>
        <button class="botao botao-principal" id="modalConfirmar" style="width:auto">${confirmarTexto}</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  function fecharModalConfirmacao() {
    modal.remove();
    destravarTelaModal();
  }

  document.getElementById("modalCancelar").onclick = fecharModalConfirmacao;
  document.getElementById("modalConfirmar").onclick = () => {
    fecharModalConfirmacao();
    if (typeof aoConfirmar === "function") aoConfirmar();
  };
}


function normalizarBusca(texto) {
  return (texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function opcoesPesquisaGlobal() {
  const usuario = estado.usuarioLogado;
  const opcoes = [];

  function adicionar(titulo, descricao, destino, palavras, acaoExtra = "") {
    opcoes.push({ titulo, descricao, destino, palavras, acaoExtra });
  }

  if (usuario.tipo === "aluno") {
    adicionar("Início", "Voltar para a página inicial do aluno.", "inicio", "inicio home pagina inicial dashboard");
    adicionar("Cursos", "Ver módulos, atividades e conteúdos do curso.", "cursos", "curso cursos modulo modulos atividade prova questoes estudar aula conteudo");
    adicionar("Perfil", "Ver pontuação, foto, nome, curso e desempenho.", "perfil", "perfil foto nome nickname pontuacao pontos desempenho editar perfil");
    adicionar("Editar curso ou nível", "Alterar curso ou nível quando estiver liberado.", "perfil", "editar curso nivel trocar curso mudar nivel jornada", "abrirSeletorCursoNivel");
    adicionar("Ajustes", "Abrir configurações da conta.", "ajustes", "ajustes configuracoes conta");
    adicionar("Alterar senha", "Ir para Ajustes e abrir o card de alteração de senha.", "ajustes", "alterar senha mudar senha trocar senha senha antiga nova senha", "abrirCardAlterarSenha");
    adicionar("Sair da conta", "Ir para Ajustes para sair com confirmação.", "ajustes", "sair logout encerrar sessao desconectar");
    adicionar("Falar com tutor", "Abrir a área de mentoria para enviar dúvidas.", "inicio", "tutor tutores mentoria duvida pergunta ajuda suporte falar tutor conversar");
  }

  if (usuario.tipo === "tutor") {
    adicionar("Área do tutor", "Ver dúvidas e responder alunos.", "tutores", "tutor area tutor duvidas responder aluno atendimento conversa");
    adicionar("Perfil", "Editar nome, foto e dados do tutor.", "perfil", "perfil editar nome foto nickname");
    adicionar("Ajustes", "Configurações da conta do tutor.", "ajustes", "ajustes configuracoes conta");
    adicionar("Alterar senha", "Ir para Ajustes e abrir o card de alteração de senha.", "ajustes", "alterar senha mudar senha trocar senha senha antiga", "abrirCardAlterarSenha");
    adicionar("Sair da conta", "Ir para Ajustes para sair da conta.", "ajustes", "sair logout encerrar sessao");
  }

  if (usuario.tipo === "coordenador") {
    adicionar("Coordenação", "Painel do coordenador com estatísticas.", "coordenador", "coordenacao coordenador painel estatisticas tutores");
    adicionar("Dúvidas", "Histórico de dúvidas e desempenho dos tutores.", "tutores", "duvidas historico tutor tutores pesquisar tutor respostas");
    adicionar("Perfil", "Editar dados do coordenador.", "perfil", "perfil editar nome foto nickname");
    adicionar("Ajustes", "Configurações da conta.", "ajustes", "ajustes configuracoes conta");
    adicionar("Alterar senha", "Ir para Ajustes e abrir o card de alteração de senha.", "ajustes", "alterar senha mudar senha trocar senha senha antiga", "abrirCardAlterarSenha");
  }

  if (usuario.tipo === "admin") {
    adicionar("Administração", "Gerenciar usuários e permissões.", "admin", "admin administracao usuarios permissoes gerenciar excluir rebaixar promover");
    adicionar("Tornar tutor", "Pesquisar usuário e gerenciar permissões.", "admin", "tornar tutor adicionar tutor promover tutor");
    adicionar("Tornar coordenador", "Pesquisar usuário e gerenciar permissões.", "admin", "tornar coordenador promover coordenador");
    adicionar("Tornar admin", "Pesquisar usuário e gerenciar permissões.", "admin", "tornar admin promover admin administrador");
    adicionar("Excluir usuário", "Pesquisar usuário para excluir conta.", "admin", "excluir usuario apagar conta deletar remover");
    adicionar("Perfil", "Editar dados do administrador.", "perfil", "perfil editar nome foto nickname");
    adicionar("Ajustes", "Configurações da conta.", "ajustes", "ajustes configuracoes conta");
    adicionar("Alterar senha", "Ir para Ajustes e abrir o card de alteração de senha.", "ajustes", "alterar senha mudar senha trocar senha senha antiga", "abrirCardAlterarSenha");
  }

  return opcoes;
}

function renderizarResultadosPesquisa() {
  const termoOriginal = document.getElementById("campoPesquisaGlobal")?.value || "";
  const termo = normalizarBusca(termoOriginal);
  const caixa = document.getElementById("resultadosPesquisaGlobal");
  if (!caixa) return;

  if (!termo) {
    caixa.innerHTML = `
      <div class="pesquisa-vazia">
        Digite algo como <strong>alterar senha</strong>, <strong>cursos</strong>, <strong>perfil</strong> ou <strong>tutor</strong>.
      </div>
    `;
    return;
  }

  const opcoes = opcoesPesquisaGlobal();
  const resultados = opcoes.filter(opcao => {
    const texto = normalizarBusca(`${opcao.titulo} ${opcao.descricao} ${opcao.palavras}`);
    return texto.includes(termo) || termo.split(/\s+/).some(palavra => texto.includes(palavra));
  }).slice(0, 6);

  caixa.innerHTML = resultados.length
    ? resultados.map((opcao, index) => `
      <button class="resultado-pesquisa" onclick="irParaResultadoPesquisa('${opcao.destino}', '${opcao.acaoExtra || ""}')">
        <span>${index + 1}</span>
        <div>
          <strong>${opcao.titulo}</strong>
          <small>${opcao.descricao}</small>
        </div>
      </button>
    `).join("")
    : `
      <div class="pesquisa-vazia">
        Nenhuma opção encontrada para <strong>${termoOriginal}</strong>.
      </div>
    `;
}

function abrirPesquisaGlobal() {
  const box = document.getElementById("pesquisaGlobalBox");
  if (!box) return;

  box.innerHTML = `
    <div class="overlay-pesquisa" onclick="fecharPesquisaGlobal(event)">
      <div class="card-pesquisa-global" onclick="event.stopPropagation()">
        <div class="pesquisa-topo">
          <div>
            <span class="badge">${icone("lupa") || "⌕"} Pesquisa global</span>
            <h3>O que você procura?</h3>
          </div>
          <button class="botao botao-secundario" onclick="fecharPesquisaGlobal()">Fechar</button>
        </div>

        <div class="campo pesquisa-campo">
          <label>Pesquisar no site</label>
          <input id="campoPesquisaGlobal" placeholder="Ex: alterar senha, cursos, perfil..." oninput="renderizarResultadosPesquisa()" onkeydown="atalhosPesquisaGlobal(event)">
        </div>

        <div id="resultadosPesquisaGlobal" class="resultados-pesquisa"></div>
      </div>
    </div>
  `;

  setTimeout(() => {
    document.getElementById("campoPesquisaGlobal")?.focus();
    renderizarResultadosPesquisa();
  }, 50);
}

function fecharPesquisaGlobal(event) {
  if (event && event.target !== event.currentTarget) return;
  const box = document.getElementById("pesquisaGlobalBox");
  if (box) box.innerHTML = "";
}

function atalhosPesquisaGlobal(event) {
  if (event.key === "Escape") {
    fecharPesquisaGlobal();
  }

  if (event.key === "Enter") {
    const primeiro = document.querySelector(".resultado-pesquisa");
    if (primeiro) primeiro.click();
  }
}

function irParaResultadoPesquisa(destino, acaoExtra = "") {
  fecharPesquisaGlobal();
  mudarTela(destino);

  if (acaoExtra) {
    setTimeout(() => {
      if (typeof window[acaoExtra] === "function") {
        window[acaoExtra]();
      } else if (typeof globalThis[acaoExtra] === "function") {
        globalThis[acaoExtra]();
      } else if (acaoExtra === "abrirCardAlterarSenha" && typeof abrirCardAlterarSenha === "function") {
        abrirCardAlterarSenha();
      } else if (acaoExtra === "abrirSeletorCursoNivel" && typeof abrirSeletorCursoNivel === "function") {
        abrirSeletorCursoNivel();
      }
    }, 120);
  }
}



let atividadeEmAndamento = false;

function sairDaAtividadeComConfirmacao(destino = "cursos") {
  if (!atividadeEmAndamento) {
    mudarTela(destino);
    return;
  }

  abrirModalConfirmacao({
    icone: icone("alerta"),
    titulo: "Sair da atividade?",
    texto: "Se você voltar agora, o progresso desta atividade será perdido.",
    confirmarTexto: "Sim, sair",
    aoConfirmar: () => {
      atividadeEmAndamento = false;
      window.perguntasTemp = [];
      window.respostasTemp = [];
      mudarTela(destino);
    }
  });
}

function confirmarTrocaTelaDuranteAtividade(novaTela) {
  if (!atividadeEmAndamento) return false;

  abrirModalConfirmacao({
    icone: icone("alerta"),
    titulo: "Sair da atividade?",
    texto: "Se você mudar de tela agora, o progresso desta atividade será perdido.",
    confirmarTexto: "Sim, sair",
    aoConfirmar: () => {
      atividadeEmAndamento = false;
      window.perguntasTemp = [];
      window.respostasTemp = [];
      mudarTela(novaTela);
    }
  });

  return true;
}


function renderLayout() {
  const usuario = estado.usuarioLogado;
  document.getElementById("app").innerHTML = `
    <div class="layout">
      <header class="global-nav">
        <div class="logo-marca"><span class="logo-livro">${icone("livroLogo")}</span> NextDev</div>
        <nav class="nav-links">${botoesMenu()}</nav>
        <div class="nav-actions">
          <button class="nav-search" type="button" onclick="abrirPesquisaGlobal()" aria-label="Pesquisar no site">⌕</button>
          <div class="nav-user">${nomeExibicao(usuario)}</div>
        </div>
      </header>

      <main class="main">
        <div class="topbar">
          <div><h1>${tituloTela()}</h1><p class="muted">${usuario.curso} • ${usuario.nivel} • ${usuario.tipo}</p></div>
          <div class="usuario-mini">${nomeExibicao(usuario)}</div>
        </div>
        <section id="conteudo"></section>
      </main>
      <div id="pesquisaGlobalBox"></div>
    </div>`;
  renderConteudo();
  voltarTopoTela();
}

function botoesMenu() {
  const usuario = estado.usuarioLogado;

  if (usuario.tipo === "admin") {
    return `
      <button onclick="mudarTela('admin')" class="${tela==='admin'?'ativo':''}">Administração</button>
      <button onclick="mudarTela('perfil')" class="${tela==='perfil'?'ativo':''}">Perfil</button>
      <button onclick="mudarTela('ajustes')" class="${tela==='ajustes'?'ativo':''}">Ajustes</button>
    `;
  }

  if (usuario.tipo === "coordenador") {
    return `
      <button onclick="mudarTela('coordenador')" class="${tela==='coordenador'?'ativo':''}">Coordenação</button>
      <button onclick="mudarTela('tutores')" class="${tela==='tutores'?'ativo':''}">Dúvidas</button>
      <button onclick="mudarTela('perfil')" class="${tela==='perfil'?'ativo':''}">Perfil</button>
      <button onclick="mudarTela('ajustes')" class="${tela==='ajustes'?'ativo':''}">Ajustes</button>
    `;
  }

  if (usuario.tipo === "tutor") {
    return `
      <button onclick="mudarTela('tutores')" class="${tela==='tutores'?'ativo':''}">Área do tutor</button>
      <button onclick="mudarTela('perfil')" class="${tela==='perfil'?'ativo':''}">Perfil</button>
      <button onclick="mudarTela('ajustes')" class="${tela==='ajustes'?'ativo':''}">Ajustes</button>
    `;
  }

  return `
    <button onclick="mudarTela('inicio')" class="${tela==='inicio'?'ativo':''}">Início</button>
    <button onclick="mudarTela('cursos')" class="${tela==='cursos'?'ativo':''}">Cursos</button>
    <button onclick="mudarTela('perfil')" class="${tela==='perfil'?'ativo':''}">Meu perfil</button>
    <button onclick="mudarTela('ajustes')" class="${tela==='ajustes'?'ativo':''}">Ajustes</button>
  `;
}


function voltarTopoTela() {
  setTimeout(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });

    const main = document.querySelector(".main");
    if (main) {
      main.scrollTop = 0;
      main.scrollLeft = 0;
    }

    const conteudo = document.getElementById("conteudo");
    if (conteudo) {
      conteudo.scrollTop = 0;
      conteudo.scrollLeft = 0;
    }
  }, 40);
}


function mudarTela(novaTela) {
  if (confirmarTrocaTelaDuranteAtividade(novaTela)) return;
  document.body.classList.remove("modal-resultado-aberto");
  const modalResultado = document.getElementById("resultadoModalGlobal");
  if (modalResultado) modalResultado.innerHTML = "";
  const usuario = estado.usuarioLogado;

  if (usuario.tipo === "admin" && !["admin", "perfil", "ajustes"].includes(novaTela)) {
    novaTela = "admin";
  }

  if (usuario.tipo === "coordenador" && !["coordenador", "tutores", "perfil", "ajustes"].includes(novaTela)) {
    novaTela = "coordenador";
  }

  if (usuario.tipo === "tutor" && !["tutores", "perfil", "ajustes"].includes(novaTela)) {
    novaTela = "tutores";
  }

  tela = novaTela;
  renderLayout();
}

function tituloTela() {
  return { inicio: "Bem-vindo", cursos: "Cursos e Aulas", perfil: "Perfil", ajustes: "Ajustes", tutores: "Dúvidas dos Alunos", admin: "Painel Administrativo", coordenador: "Painel da Coordenação" }[tela];
}

function renderConteudo() {
  const telas = {
    inicio: renderInicio,
    cursos: renderCursos,
    perfil: renderPerfil,
    ajustes: renderAjustes,
    tutores: renderTutores,
    admin: renderAdmin,
    coordenador: renderCoordenador
  };
  telas[tela]();
}
