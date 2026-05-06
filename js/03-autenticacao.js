// Autenticacao

function cursosDestaqueAuth() {
  return `
    <div class="login-cursos-destaque">
      <div class="login-cursos-topo">
        <span>4 cursos disponíveis</span>
        <strong>15 módulos por curso</span>
      <span class="badge-certificado">Certificados disponíveis</span></strong>
      </div>

      <div class="login-cursos-grid">
        <div class="login-curso-card curso-engenharia">
          <div class="login-curso-icone">${icone("puzzle")}</div>
          <div>
            <strong>Engenharia de Software</strong>
            <span>Requisitos, processos, testes, qualidade e arquitetura de sistemas.</span>
          </div>
        </div>

        <div class="login-curso-card curso-banco">
          <div class="login-curso-icone">${icone("banco")}</div>
          <div>
            <strong>Modelagem de Banco de Dados</strong>
            <span>MER, SQL, normalização, consultas e projetos de dados.</span>
          </div>
        </div>

        <div class="login-curso-card curso-web">
          <div class="login-curso-icone">${icone("web")}</div>
          <div>
            <strong>Desenvolvimento Web</strong>
            <span>HTML, CSS, JavaScript, interfaces modernas e responsividade.</span>
          </div>
        </div>

        <div class="login-curso-card curso-c">
          <div class="login-curso-icone">${icone("codigo")}</div>
          <div>
            <strong>Programação C</strong>
            <span>Lógica, funções, arquivos, ponteiros e estruturas de dados.</span>
          </div>
        
      </div>
      </div>
    </div>
  `;
}


function mostrarErroAuth(mensagem) {
  const erro = document.getElementById("erroAuth");
  if (!erro) {
    alert(mensagem);
    return;
  }

  erro.innerHTML = mensagem;
  erro.style.display = "block";
}

function limparErroAuth() {
  const erro = document.getElementById("erroAuth");

  if (erro) {
    erro.innerHTML = "";
    erro.style.display = "none";
  }

  document.querySelectorAll(".campo-erro").forEach(campo => {
    campo.classList.remove("campo-erro");
  });
}

function marcarCampoErro(id) {
  const campo = document.getElementById(id);
  if (!campo) return;

  const area = campo.closest(".campo");
  if (area) {
    area.classList.add("campo-erro");
  }
}

function textoCamposFaltando(campos) {
  return `Preencha os campos obrigatórios: <strong>${campos.join(", ")}</strong>.`;
}

function iconeOlhoSenha(visivel = false) {
  if (visivel) {
    return `<svg class="icone-olho" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 3l18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 4.2A10.8 10.8 0 0 1 12 4c5 0 8.6 3.3 10 8a12.4 12.4 0 0 1-2.1 3.8"/><path d="M6.1 6.1C4.2 7.4 2.8 9.4 2 12c1.4 4.7 5 8 10 8 1.5 0 2.9-.3 4.1-.9"/></svg>`;
  }

  return `<svg class="icone-olho" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>`;
}

function alternarSenha(id, botao) {
  const campo = document.getElementById(id);
  if (!campo) return;

  const visivel = campo.type === "text";
  campo.type = visivel ? "password" : "text";
  botao.innerHTML = iconeOlhoSenha(!visivel);
  botao.setAttribute("aria-label", visivel ? "Mostrar senha" : "Ocultar senha");
}

function campoSenha(id, valor = "") {
  return `
    <div class="senha-wrapper">
      <input id="${id}" type="password" value="${valor}" placeholder="••••••••">
      <button type="button" class="botao-ver-senha" aria-label="Mostrar senha" onclick="alternarSenha('${id}', this)">${iconeOlhoSenha(false)}</button>
    </div>
  `;
}



function abrirEsqueciSenha() {
  const antigo = document.getElementById("modalEsqueciSenha");
  if (antigo) antigo.remove();

  const modal = document.createElement("div");
  modal.id = "modalEsqueciSenha";
  modal.className = "modal-fundo modal-esqueci-senha";
  modal.innerHTML = `
    <div class="modal-card card-esqueci-senha" onclick="event.stopPropagation()">
      <button class="fechar-esqueci-senha" onclick="fecharEsqueciSenha()" aria-label="Fechar">×</button>

      <div class="modal-icone">${icone("cadeado")}</div>
      <h3>Recuperar senha</h3>
      <p>Digite seu e-mail cadastrado para receber um código de recuperação.</p>

      <div class="campo">
        <label>E-mail</label>
        <input id="emailRecuperacao" placeholder="nome@exemplo.com">
      </div>

      <button class="botao botao-principal" onclick="enviarCodigoRecuperacao()">Enviar código</button>
      <small class="muted">Função demonstrativa. O envio real do código ainda não está ativo.</small>
    </div>
  `;

  document.body.appendChild(modal);
  document.getElementById("emailRecuperacao")?.focus();
}

function fecharEsqueciSenha() {
  const modal = document.getElementById("modalEsqueciSenha");
  if (modal) modal.remove();
}

function enviarCodigoRecuperacao() {
  const email = document.getElementById("emailRecuperacao")?.value.trim() || "";

  abrirModalConfirmacao({
    icone: icone("alerta"),
    titulo: "Envio ainda não ativo",
    texto: email
      ? `A recuperação para ${email} ainda é apenas demonstrativa.`
      : "Digite um e-mail para simular o envio do código.",
    confirmarTexto: "Entendi",
    cancelarTexto: "Fechar",
    aoConfirmar: () => {}
  });
}


function renderLogin() {
  document.getElementById("app").innerHTML = `
    <section class="auth-page">
      <div class="auth-hero">
        <div class="logo-marca"><span class="logo-livro">${icone("livroLogo")}</span> NextDev</div>
        <h1>Bem-vindo de volta ao seu futuro em <span>tecnologia.</span></h1>
        <p>Acesse sua conta para continuar seus estudos, atividades, módulos e progresso acadêmico com uma experiência moderna e responsiva.</p>
        ${cursosDestaqueAuth()}
      </div>

      <div class="auth-card">
        <h2>Entrar</h2>
        <p>Use seu e-mail e senha cadastrados.</p>

        <div class="campo">
          <label>E-mail</label>
          <input id="email" placeholder="nome@exemplo.com">
        </div>

        <div class="campo">
          <label>Senha</label>
          ${campoSenha("senha")}
        </div>

        <button class="link-esqueci-senha" onclick="abrirEsqueciSenha()">Esqueci minha senha</button>
        <button class="botao botao-principal" onclick="entrar()">Entrar</button>
        <div id="erroAuth" class="erro-auth"></div>

        <div class="auth-troca">
          Ainda não possui conta?
          <button class="link" onclick="renderCadastro()">Cadastrar-se</button>
        </div>
      </div>
    </section>`;
}

function renderCadastro() {
  const temp = estado.tempCadastro || {};
  const v_nomeCompleto = temp.nomeCompleto || "";
  const v_nickname = temp.nickname || "";
  const v_email = temp.email || "";
  const v_senha = temp.senha || "";

  document.getElementById("app").innerHTML = `
    <section class="auth-page">
      <div class="auth-hero">
        <div class="logo-marca"><span class="logo-livro">${icone("livroLogo")}</span> NextDev</div>
        <h1>Crie sua conta de <span>estudante.</span></h1>
        <p>Preencha seus dados para começar sua jornada acadêmica em tecnologia, com módulos, atividades e acompanhamento de desempenho.</p>

        <div class="auth-impactos">
          <div class="auth-impacto">
            <div class="auth-impacto-numero">01</div>
            <div>
              <strong>Crie sua identidade de estudante.</strong>
              <span>Use um nickname no site e mantenha seu nome completo reservado ao perfil.</span>
            </div>
          </div>

          <div class="auth-impacto">
            <div class="auth-impacto-numero">02</div>
            <div>
              <strong>Escolha uma área para começar.</strong>
              <span>Software, banco de dados, desenvolvimento web ou programação C.</span>
            </div>
          </div>

          <div class="auth-impacto">
            <div class="auth-impacto-numero">03</div>
            <div>
              <strong>Aprenda fazendo.</strong>
              <span>Complete módulos, responda atividades e acompanhe sua pontuação.</span>
            </div>
          </div>
        </div>
      </div>

      <div class="auth-card">
        <h2>Cadastrar</h2>

        <div class="campo">
          <label>Nome completo</label>
          <input id="nomeCompleto" placeholder="Seu nome completo" value="${v_nomeCompleto}">
        </div>

        <div class="campo">
          <label>Nickname</label>
          <input id="nickname" placeholder="Como você quer aparecer no site" value="${v_nickname}">
        </div>

        <div class="campo">
          <label>E-mail</label>
          <input id="email" value="${v_email}" placeholder="nome@exemplo.com">
        </div>

        <div class="campo">
          <label>Tipo de usuário</label>
          <input value="Aluno" disabled>
        </div>

        <div class="campo">
          <label>Senha</label>
          ${campoSenha("senha", v_senha)}
        </div>

        <div class="campo">
          <label>Confirmar senha</label>
          ${campoSenha("confirmar", v_senha)}
        </div>

        <button type="button" class="botao botao-principal" onclick="cadastrar()">Cadastrar</button>
        <div id="erroAuth" class="erro-auth"></div>

        <div class="auth-troca">
          Já possui uma conta?
          <button class="link" onclick="renderLogin()">Entrar agora</button>
        </div>
      </div>
    </section>`;
}

function entrar() {
  limparErroAuth();

  const email = document.getElementById("email").value.trim();
  const senha = document.getElementById("senha").value;
  const faltando = [];

  if (!email) {
    faltando.push("E-mail");
    marcarCampoErro("email");
  }

  if (!senha) {
    faltando.push("Senha");
    marcarCampoErro("senha");
  }

  if (faltando.length) {
    mostrarErroAuth(textoCamposFaltando(faltando));
    return;
  }

  const usuario = estado.usuarios.find(u => u.email === email);

  if (!usuario) {
    marcarCampoErro("email");
    mostrarErroAuth("E-mail não encontrado.");
    return;
  }

  if (usuario.senha !== senha) {
    marcarCampoErro("senha");
    mostrarErroAuth("Senha incorreta.");
    return;
  }

  estado.usuarioLogado = usuario;
  salvar();
  app();
}


function nomeCompletoValido(nome) {
  return nome.trim().split(/\s+/).filter(parte => parte.length >= 2).length >= 2;
}

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function cadastrar() {
  try {
    limparErroAuth();

    const nomeCompleto = document.getElementById("nomeCompleto").value.trim();
    const nickname = document.getElementById("nickname").value.trim();
    const email = document.getElementById("email").value.trim();
    const tipo = "aluno";
    const senha = document.getElementById("senha").value;
    const confirmar = document.getElementById("confirmar").value;
    const faltando = [];

    if (!nomeCompleto) {
      faltando.push("Nome completo");
      marcarCampoErro("nomeCompleto");
    }

    if (!nickname) {
      faltando.push("Nickname");
      marcarCampoErro("nickname");
    }

    if (!email) {
      faltando.push("E-mail");
      marcarCampoErro("email");
    }

    if (!senha) {
      faltando.push("Senha");
      marcarCampoErro("senha");
    }

    if (!confirmar) {
      faltando.push("Confirmar senha");
      marcarCampoErro("confirmar");
    }

    if (faltando.length) {
      mostrarErroAuth(textoCamposFaltando(faltando));
      return;
    }

    if (!nomeCompletoValido(nomeCompleto)) {
      marcarCampoErro("nomeCompleto");
      mostrarErroAuth("Digite nome e sobrenome. Exemplo: <strong>Felipe Tevez</strong> ou <strong>Pedro Akira</strong>.");
      return;
    }

    if (!emailValido(email)) {
      marcarCampoErro("email");
      mostrarErroAuth("Digite um e-mail válido no padrão <strong>nome@exemplo.com</strong>.");
      return;
    }

    if (senha.length < 5) {
      marcarCampoErro("senha");
      mostrarErroAuth("A senha precisa ter no mínimo <strong>5 caracteres</strong>.");
      return;
    }

    if (senha !== confirmar) {
      marcarCampoErro("senha");
      marcarCampoErro("confirmar");
      mostrarErroAuth("As senhas não são iguais.");
      return;
    }

    if (estado.usuarios.some(u => u.email === email)) {
      marcarCampoErro("email");
      mostrarErroAuth("Este e-mail já está cadastrado.");
      return;
    }

    limparDadosUsuarioExcluido(email);
    const novo = { nome: nickname, nomeCompleto, email, senha, tipo, pontos: 0, fotoPerfil: "" };
    estado.usuarios.push(novo);
    estado.usuarioLogado = novo;
    estado.tempCadastro = null;
    salvar();
    app();
  } catch (erro) {
    mostrarErroAuth("Não foi possível cadastrar. Verifique os campos e tente novamente.");
    console.error("Erro no cadastro:", erro);
  }
}


function renderPersonalizar() {
  const usuario = estado.usuarioLogado;
  if (usuario.tipo === "admin") {
    tela = "admin";
    renderLayout();
    return;
  }
  document.getElementById("app").innerHTML = `
    <section class="auth-page">
      <div class="auth-hero">
        <div class="logo-marca"><span class="logo-livro">${icone("livroLogo")}</span> NextDev</div>
        <h1>Personalize sua <span>jornada acadêmica.</span></h1>
        <p>Escolha o curso e o nível para que os módulos, conteúdos e perguntas sejam adequados ao seu momento.</p>
        <div class="auth-impactos">
          <div class="auth-impacto">
            <div class="auth-impacto-numero">01</div>
            <div>
              <strong>Comece pelo nível certo.</strong>
              <span>Iniciante, intermediário ou avançado: você define seu ponto de partida.</span>
            </div>
          </div>
          <div class="auth-impacto">
            <div class="auth-impacto-numero">02</div>
            <div>
              <strong>Receba uma jornada direcionada.</strong>
              <span>Os módulos e perguntas acompanham o curso escolhido.</span>
            </div>
          </div>
          <div class="auth-impacto">
            <div class="auth-impacto-numero">03</div>
            <div>
              <strong>Acompanhe sua evolução.</strong>
              <span>Veja pontuação, módulos feitos e desempenho direto no perfil.</span>
            </div>
          </div>
        </div>
      </div>
      <div class="auth-card">
        <h2>Olá, ${nomeExibicao(usuario)}</h2>
        <div class="campo">
          <label>Curso desejado</label>
          <select class="select-moderno" id="curso" onchange="atualizarNiveisPersonalizar()">${Object.keys(cursos).map(c => `<option>${c}</option>`).join("")}</select>
        </div>
        <div class="campo">
          <label>Nível atual</label>
          <select class="select-moderno" id="nivel">${opcoesNiveisLivres("Iniciante")}</select>
        </div>
        <button class="botao botao-principal" onclick="salvarJornada()">Prosseguir</button>
        <button class="botao botao-secundario" style="margin-top:12px;width:100%" onclick="voltarCadastroJornada()">Voltar</button>
      </div>
    </section>`;
}

function voltarCadastroJornada() {
  const u = estado.usuarioLogado;
  if (u) {
    estado.tempCadastro = {
      nomeCompleto: u.nomeCompleto || "",
      nickname: u.nome || "",
      email: u.email || "",
      senha: u.senha || ""
    };
    // remove usuário criado provisoriamente
    estado.usuarios = estado.usuarios.filter(x => x.email !== u.email);
  }
  estado.usuarioLogado = null;
  salvar();
  renderCadastro();
}

function opcoesNiveisLivres(nivelAtual = "Iniciante") {
  return niveis.map(nivel => {
    const selected = nivel === nivelAtual ? "selected" : "";
    return `<option value="${nivel}" ${selected}>${nivel}</option>`;
  }).join("");
}

function atualizarNiveisPersonalizar() {
  const nivel = document.getElementById("nivel");
  const nivelAtual = nivel.value || "Iniciante";
  nivel.innerHTML = opcoesNiveisLivres(nivelAtual);
}

function salvarJornada() {
  const curso = document.getElementById("curso").value;
  const nivel = document.getElementById("nivel").value;

  if (!cursos[curso] || !cursos[curso][nivel]) {
    alert("Escolha um curso e nível válidos.");
    return;
  }

  estado.usuarioLogado.curso = curso;
  estado.usuarioLogado.nivel = nivel;
  estado.usuarioLogado.nivelInicial = estado.usuarioLogado.nivelInicial || nivel;
  estado.mostrarProximoNivel = false;
  estado.tempCadastro = null;
  atualizarUsuario();
  salvar();
  app();
}

