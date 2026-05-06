// Admin

function pontosAlunoRanking(usuario) {
  const salvo = estado.usuarios.find(u => u.email === usuario.email) || usuario;
  const pontosDiretos = Number(salvo.pontos || usuario.pontos || 0);

  if (pontosDiretos > 0) return pontosDiretos;

  let total = 0;
  Object.keys(estado.progresso || {}).forEach(chave => {
    if (!chave.startsWith(usuario.email + "_")) return;

    const percentual = Number(estado.progresso[chave] || 0);
    if (percentual > 0) {
      total += Math.round((percentual / 100) * 10) * 10;
    }
  });

  return total;
}

function rankingAlunosMesHtml() {
  const alunos = estado.usuarios
    .filter(usuario => usuario.tipo === "aluno")
    .map(usuario => ({
      ...usuario,
      pontosRanking: pontosAlunoRanking(usuario)
    }))
    .sort((a, b) => b.pontosRanking - a.pontosRanking)
    .slice(0, 10);

  if (!alunos.length) {
    return `<p class="muted">Nenhum aluno cadastrado para exibir no ranking.</p>`;
  }

  return `
    <div class="ranking-admin-tabela">
      <div class="ranking-admin-linha cabecalho">
        <span>Posição</span>
        <span>Aluno</span>
        <span>E-mail</span>
        <span>Pontuação</span>
      </div>

      ${alunos.map((aluno, index) => `
        <div class="ranking-admin-linha">
          <span class="ranking-posicao">${index + 1}º</span>
          <span>
            <strong>${nomeExibicao(aluno)}</strong>
            <small>${nomeCompletoPerfil(aluno)}</small>
          </span>
          <span>${aluno.email}</span>
          <span class="ranking-pontos">${aluno.pontosRanking}</span>
        </div>
      `).join("")}
    </div>
  `;
}



function ultimosUsuariosCadastradosHtml() {
  const usuarios = estado.usuarios
    .filter(usuario => usuario.email !== estado.usuarioLogado.email)
    .slice(-3)
    .reverse();

  if (!usuarios.length) {
    return `<p class="muted">Nenhum usuário cadastrado recentemente.</p>`;
  }

  return usuarios.map(usuario => cardGerenciarUsuarioHtml(usuario)).join("");
}

function cardGerenciarUsuarioHtml(usuario) {
  return `
    <div class="usuario-admin-card usuario-gerenciar-card">
      <div>
        <strong>${nomeExibicao(usuario)}</strong>
        <span>${usuario.email}</span>
        <span>Nome completo: ${nomeCompletoPerfil(usuario)}</span>
        <span>Função atual: ${usuario.tipo}</span>
      </div>
      <button class="botao botao-principal" style="width:auto" onclick="abrirGerenciarPermissoes('${usuario.email}')">Gerenciar usuário</button>
    </div>
  `;
}

function equipeAdminHtml() {
  const equipe = estado.usuarios
    .filter(usuario => usuario.tipo === "coordenador" || usuario.tipo === "tutor")
    .sort((a, b) => {
      const ordem = { coordenador: 0, tutor: 1 };
      return ordem[a.tipo] - ordem[b.tipo] || nomeExibicao(a).localeCompare(nomeExibicao(b));
    });

  if (!equipe.length) {
    return `<p class="muted">Nenhum coordenador ou tutor cadastrado ainda.</p>`;
  }

  return equipe.map(usuario => `
    <div class="usuario-admin-card equipe-admin-card">
      <div>
        <strong>${nomeExibicao(usuario)}</strong>
        <span>${usuario.email}</span>
        <span>Nome completo: ${nomeCompletoPerfil(usuario)}</span>
      </div>
      <span class="badge ${usuario.tipo === "coordenador" ? "badge-coordenador" : "badge-tutor"}">${usuario.tipo}</span>
    </div>
  `).join("");
}



function administradoresHtml() {
  const admins = estado.usuarios
    .filter(usuario => usuario.tipo === "admin")
    .sort((a, b) => nomeExibicao(a).localeCompare(nomeExibicao(b)));

  if (!admins.length) {
    return `<p class="muted">Nenhum administrador cadastrado.</p>`;
  }

  return admins.map(usuario => `
    <div class="usuario-admin-card admin-master-card">
      <div>
        <strong>${nomeExibicao(usuario)}</strong>
        <span>${usuario.email}</span>
        <span>Nome completo: ${nomeCompletoPerfil(usuario)}</span>
      </div>

      <span class="badge badge-admin-master">admin</span>
    </div>
  `).join("");
}

function renderAdmin() {
  const totalUsuarios = estado.usuarios.length;
  const totalAlunos = estado.usuarios.filter(u => u.tipo === "aluno").length;
  const totalTutores = estado.usuarios.filter(u => u.tipo === "tutor").length;
  const totalCoordenadores = estado.usuarios.filter(u => u.tipo === "coordenador").length;
  const totalAdmins = estado.usuarios.filter(u => u.tipo === "admin").length;

  document.getElementById("conteudo").innerHTML = `
    <div class="card admin-hero">
      <span class="badge" style="background:rgba(255,255,255,.18);color:white;border:1px solid rgba(255,255,255,.25)">${icone("perfil")} Painel administrativo</span>
      <h2>Gerencie permissões e usuários</h2>
      <p>Promova, rebaixe ou exclua contas. Todas as ações críticas exigem a senha do administrador.</p>

      <div class="admin-stat-grid">
        <div class="admin-stat"><span>Usuários totais</span><strong>${totalUsuarios}</strong></div>
        <div class="admin-stat"><span>Alunos</span><strong>${totalAlunos}</strong></div>
        <div class="admin-stat"><span>Tutores</span><strong>${totalTutores}</strong></div>
        <div class="admin-stat"><span>Coordenadores</span><strong>${totalCoordenadores}</strong></div>
        <div class="admin-stat"><span>Admins</span><strong>${totalAdmins}</strong></div>
      </div>
    </div>


    <div class="card ranking-admin-card" style="margin-top:22px">
      <div class="ranking-admin-topo">
        <div>
          <span class="badge">${icone("trofeu")} Ranking do mês</span>
          <h3>Alunos com maior pontuação</h3>
          <p class="muted">Ranking local baseado na pontuação acumulada dos alunos.</p>
        </div>
        <div class="ranking-admin-medalha">${icone("trofeu")}</div>
      </div>

      ${rankingAlunosMesHtml()}
    </div>

    <div class="grid grid-2 admin-gestao-grid" style="margin-top:22px">
      <div class="card admin-gestao-card">
        <span class="badge">${icone("perfil")} Gestão de usuários e permissões</span>
        <h3 style="margin-top:12px">Buscar usuários e administrar acessos</h3>
        <p class="muted">Pesquise qualquer conta para promover, rebaixar ou excluir. Abaixo aparecem apenas os 3 usuários cadastrados mais recentemente.</p>

        <div class="tutor-search-box admin-busca-usuarios">
          <div class="campo admin-campo-pesquisa">
            <label>Pesquisar usuário</label>
            <input id="pesquisaAlunoTutor" placeholder="Digite nome, nickname ou e-mail..." oninput="listarAlunosParaTutor()">
            <div id="listaAlunosTutor" class="lista-usuarios-admin lista-busca-usuarios resultado-pesquisa-admin"></div>
          </div>

          <div class="admin-subsecao admin-subsecao-recentes">
            <div class="admin-subsecao-topo">
              <strong>Últimos usuários cadastrados</strong>
              <span>3 mais recentes</span>
            </div>

            <div class="lista-usuarios-admin">
              ${ultimosUsuariosCadastradosHtml()}
            </div>
          </div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:18px">
        <div class="card admin-equipe-card">
          <span class="badge">${icone("livro")} Equipe acadêmica</span>
          <h3 style="margin-top:12px">Coordenadores e tutores</h3>
          <p class="muted">Lista da equipe cadastrada. Coordenadores aparecem primeiro, seguidos pelos tutores.</p>

          <div class="lista-usuarios-admin">
            ${equipeAdminHtml()}
          </div>
        </div>

        <div class="card admin-admins-card">
          <span class="badge">${icone("chave")} Administradores</span>
          <h3 style="margin-top:12px">Acesso administrativo</h3>
          <p class="muted">Contas com acesso total ao gerenciamento da plataforma.</p>

          <div class="lista-usuarios-admin">
            ${administradoresHtml()}
          </div>
        </div>
      </div>
    </div>

    <div id="adminConfirmacaoFlutuante"></div>
  `;

  listarAlunosParaTutor();
}

function adicionarTutor() {
  listarAlunosParaTutor();
}

function listarAlunosParaTutor() {
  const campo = document.getElementById("pesquisaAlunoTutor");
  const lista = document.getElementById("listaAlunosTutor");
  if (!lista) return;

  const termo = (campo?.value || "").toLowerCase().trim();

  if (!termo) {
    lista.innerHTML = "";
    return;
  }

  const usuarios = estado.usuarios.filter(usuario => {
    if (usuario.email === estado.usuarioLogado.email) return false;

    const texto = `${nomeExibicao(usuario)} ${nomeCompletoPerfil(usuario)} ${usuario.email} ${usuario.tipo}`.toLowerCase();
    return texto.includes(termo);
  });

  lista.innerHTML = usuarios.length
    ? usuarios.map(usuario => cardGerenciarUsuarioHtml(usuario)).join("")
    : `<p class="muted">Nenhum usuário encontrado.</p>`;
}

function abrirGerenciarPermissoes(email) {
  const usuario = estado.usuarios.find(u => u.email === email);
  if (!usuario) return;

  const box = document.getElementById("adminConfirmacaoFlutuante");
  if (!box) return;

  box.innerHTML = `
    <div class="overlay-admin-senha">
      <div class="admin-senha-card admin-permissoes-card">
        <span class="badge">${icone("perfil")} Gerenciar permissões</span>
        <h3>${nomeExibicao(usuario)}</h3>
        <p class="muted">Escolha uma ação administrativa para esta conta.</p>

        <div class="info-linha">
          <span>E-mail</span>
          <strong>${usuario.email}</strong>
        </div>
        <div class="info-linha">
          <span>Função atual</span>
          <strong>${usuario.tipo}</strong>
        </div>

        <div class="grade-acoes-admin">
          <button class="botao botao-secundario" onclick="solicitarSenhaAdmin('${usuario.email}', 'promover', 'tutor')">Tornar tutor</button>
          <button class="botao botao-secundario" onclick="solicitarSenhaAdmin('${usuario.email}', 'promover', 'coordenador')">Tornar coordenador</button>
          <button class="botao botao-secundario" onclick="solicitarSenhaAdmin('${usuario.email}', 'promover', 'admin')">Tornar admin</button>
          ${usuario.tipo !== "aluno" ? `<button class="botao botao-secundario" onclick="solicitarSenhaAdmin('${usuario.email}', 'rebaixar', 'aluno')">Rebaixar para aluno</button>` : ""}
          <button class="botao botao-perigo" onclick="solicitarSenhaAdmin('${usuario.email}', 'excluir', '')">Excluir usuário</button>
        </div>

        <button class="botao botao-secundario" style="margin-top:14px;width:100%" onclick="fecharConfirmacaoAdmin()">Cancelar</button>
      </div>
    </div>
  `;
}

function solicitarSenhaAdmin(email, acao, tipoDestino) {
  const usuario = estado.usuarios.find(u => u.email === email);
  if (!usuario) return;

  const titulos = {
    promover: `Alterar função para ${tipoDestino}?`,
    rebaixar: "Rebaixar usuário?",
    excluir: "Excluir usuário?"
  };

  const descricoes = {
    promover: `Você vai alterar a função de ${nomeExibicao(usuario)} para ${tipoDestino}.`,
    rebaixar: `Você vai rebaixar ${nomeExibicao(usuario)} para aluno.`,
    excluir: `Você vai excluir a conta de ${nomeExibicao(usuario)}. Essa ação não pode ser desfeita.`
  };

  const box = document.getElementById("adminConfirmacaoFlutuante");
  if (!box) return;

  box.innerHTML = `
    <div class="overlay-admin-senha">
      <div class="admin-senha-card">
        <span class="badge">${icone("chave")} Confirmação administrativa</span>
        <h3>${titulos[acao]}</h3>
        <p class="muted">${descricoes[acao]}</p>

        <div class="info-linha">
          <span>Usuário</span>
          <strong>${nomeExibicao(usuario)}</strong>
        </div>
        <div class="info-linha">
          <span>E-mail</span>
          <strong>${usuario.email}</strong>
        </div>

        <div class="campo" id="campoSenhaAdminConfirmacao" style="margin-top:16px">
          <label>Senha do administrador</label>
          <input id="senhaAdminConfirmacao" type="password" placeholder="••••••••" oninput="document.getElementById('erroSenhaAdminConfirmacao').style.display='none';document.getElementById('campoSenhaAdminConfirmacao').classList.remove('campo-erro')">
        </div>

        <div id="erroSenhaAdminConfirmacao" class="erro-admin-confirmacao"></div>

        <div style="display:flex;gap:12px;flex-wrap:wrap">
          <button class="botao botao-principal" style="width:auto" onclick="confirmarAcaoAdmin('${email}', '${acao}', '${tipoDestino}')">Confirmar</button>
          <button class="botao botao-secundario" onclick="fecharConfirmacaoAdmin()">Cancelar</button>
        </div>
      </div>
    </div>
  `;
}

function fecharConfirmacaoAdmin() {
  const box = document.getElementById("adminConfirmacaoFlutuante");
  if (box) box.innerHTML = "";
}

function confirmarAcaoAdmin(email, acao, tipoDestino) {
  const senha = document.getElementById("senhaAdminConfirmacao")?.value || "";

  if (senha !== estado.usuarioLogado.senha) {
    const erro = document.getElementById("erroSenhaAdminConfirmacao");
    const campo = document.getElementById("campoSenhaAdminConfirmacao");

    if (erro) {
      erro.textContent = "Senha incorreta.";
      erro.style.display = "block";
    }

    if (campo) {
      campo.classList.add("campo-erro");
    }

    return;
  }

  if (acao === "excluir") {
    excluirUsuario(email);
    return;
  }

  if (acao === "rebaixar") {
    promoverUsuario(email, "aluno");
    return;
  }

  if (acao === "promover") {
    promoverUsuario(email, tipoDestino);
  }
}

function promoverUsuario(email, tipo) {
  estado.usuarios = estado.usuarios.map(usuario => {
    if (usuario.email === email) {
      return { ...usuario, tipo };
    }
    return usuario;
  });

  if (estado.usuarioLogado && estado.usuarioLogado.email === email) {
    estado.usuarioLogado.tipo = tipo;
  }

  salvar();
  fecharConfirmacaoAdmin();
  renderAdmin();
}

function limparDadosUsuarioExcluido(email) {
  // Remove progresso dos módulos vinculado ao e-mail.
  Object.keys(estado.progresso || {}).forEach(chave => {
    if (chave.startsWith(email + "_")) {
      delete estado.progresso[chave];
    }
  });

  // Remove dúvidas abertas, respondidas ou encerradas desse usuário.
  estado.duvidas = (estado.duvidas || []).filter(duvida => {
    return duvida.email !== email &&
           duvida.alunoEmail !== email &&
           duvida.tutorEmail !== email;
  });

  // Remove qualquer conversa/cache antigo que use o e-mail.
  if (estado.conversas) {
    estado.conversas = estado.conversas.filter(conversa => {
      return conversa.email !== email &&
             conversa.alunoEmail !== email &&
             conversa.tutorEmail !== email;
    });
  }

  // Limpa dados temporários se forem do usuário excluído.
  if (estado.tempCadastro && estado.tempCadastro.email === email) {
    estado.tempCadastro = null;
  }

  // Remove chaves soltas do localStorage que possam ter sido criadas usando o e-mail.
  Object.keys(localStorage).forEach(chave => {
    if (chave.includes(email)) {
      localStorage.removeItem(chave);
    }
  });
}


function excluirUsuario(email) {
  if (email === estado.usuarioLogado.email) {
    alert("Você não pode excluir a própria conta administrativa enquanto está logado.");
    return;
  }

  estado.usuarios = estado.usuarios.filter(usuario => usuario.email !== email);
  limparDadosUsuarioExcluido(email);

  salvar();
  fecharConfirmacaoAdmin();
  renderAdmin();
}

function confirmarPromoverUsuario(email, tipo) {
  solicitarSenhaAdmin(email, "promover", tipo);
}

function promoverAlunoParaTutor(email) {
  solicitarSenhaAdmin(email, "promover", "tutor");
}

function renderCoordenador() {
  const totalUsuarios = estado.usuarios.length;
  const totalAlunos = estado.usuarios.filter(u => u.tipo === "aluno").length;
  const totalTutores = estado.usuarios.filter(u => u.tipo === "tutor").length;
  const totalDuvidas = estado.duvidas.length;
  const duvidasPendentes = estado.duvidas.filter(d => d.status !== "encerrada" && !d.resposta).length;

  document.getElementById("conteudo").innerHTML = `
    <div class="card admin-hero">
      <span class="badge" style="background:rgba(255,255,255,.18);color:white;border:1px solid rgba(255,255,255,.25)">${icone("perfil")} Painel do coordenador</span>
      <h2>Administre tutores</h2>
      <p>O coordenador acompanha tutores, dúvidas dos alunos e pode promover alunos para a função de tutor.</p>

      <div class="admin-stat-grid">
        <div class="admin-stat"><span>Tutores</span><strong>${totalTutores}</strong></div>
        <div class="admin-stat"><span>Alunos</span><strong>${totalAlunos}</strong></div>
        <div class="admin-stat"><span>Dúvidas totais</span><strong>${totalDuvidas}</strong></div>
        <div class="admin-stat"><span>Pendentes</span><strong>${duvidasPendentes}</strong></div>
      </div>
    </div>

    <div class="grid grid-2" style="margin-top:22px">
      <div class="card">
        <span class="badge">${icone("perfil")} Adicionar tutores</span>
        <h3 style="margin-top:12px">Transformar aluno em tutor</h3>
        <p class="muted">Pesquise um aluno e atribua a função de tutor. Coordenadores não criam outros coordenadores.</p>

        <div class="tutor-search-box">
          <div class="campo">
            <label>Pesquisar aluno</label>
            <input id="pesquisaAlunoTutor" placeholder="Digite nome, nickname ou e-mail..." oninput="listarAlunosParaTutorCoordenador()">
          </div>
          <div id="listaAlunosTutor" class="lista-usuarios-admin"></div>
        </div>
      </div>

      <div class="card">
        <span class="badge">${icone("livro")} Tutores cadastrados</span>
        <h3 style="margin-top:12px">Equipe de tutoria</h3>
        <p class="muted">Quantidade atual de tutores: <strong>${totalTutores}</strong></p>

        <div class="lista-usuarios-admin">
          ${estado.usuarios.filter(u => u.tipo === "tutor").length ? estado.usuarios.filter(u => u.tipo === "tutor").map(u => `
            <div class="usuario-admin-card">
              <div>
                <strong>${nomeExibicao(u)}</strong>
                <span>${u.email}</span>
                <span>Nome completo: ${nomeCompletoPerfil(u)}</span>
              </div>
              <span class="badge">tutor</span>
            </div>
          `).join("") : `<p class="muted">Nenhum tutor cadastrado ainda.</p>`}
        </div>
      </div>
    </div>`;

  listarAlunosParaTutorCoordenador();
}

function listarAlunosParaTutorCoordenador() {
  const campo = document.getElementById("pesquisaAlunoTutor");
  const lista = document.getElementById("listaAlunosTutor");
  if (!lista) return;

  const termo = (campo?.value || "").toLowerCase().trim();
  const alunos = estado.usuarios.filter(usuario => {
    if (usuario.tipo !== "aluno") return false;
    const texto = `${nomeExibicao(usuario)} ${nomeCompletoPerfil(usuario)} ${usuario.email}`.toLowerCase();
    return !termo || texto.includes(termo);
  });

  lista.innerHTML = alunos.length
    ? alunos.map(usuario => `
      <div class="usuario-admin-card">
        <div>
          <strong>${nomeExibicao(usuario)}</strong>
          <span>${usuario.email}</span>
          <span>Nome completo: ${nomeCompletoPerfil(usuario)}</span>
        </div>
        <button class="botao botao-principal" style="width:auto" onclick="confirmarPromoverTutorCoordenador('${usuario.email}')">Tornar tutor</button>
      </div>
    `).join("")
    : `<p class="muted">Nenhum aluno encontrado.</p>`;
}

function confirmarPromoverTutorCoordenador(email) {
  const usuario = estado.usuarios.find(u => u.email === email);
  if (!usuario) return;

  abrirModalConfirmacao({
    icone: icone("perfil"),
    titulo: "Definir como tutor?",
    texto: `Deseja alterar a função de ${nomeExibicao(usuario)} para tutor?`,
    confirmarTexto: "Sim, tornar tutor",
    aoConfirmar: () => promoverUsuario(email, "tutor")
  });

}

