// Perfil

function conversasDoAlunoHtml() {
  const conversas = estado.duvidas.filter(d => d.email === estado.usuarioLogado.email && d.status !== "encerrada");

  if (!conversas.length) {
    return "";
  }

  return `
    <section class="card conversa-aluno-card">
      <div class="conversa-topo">
        <div>
          <span class="badge">${icone("pergunta")} Minhas conversas</span>
          <h3 style="margin-top:12px">Respostas dos tutores</h3>
          <p class="muted">Continue a conversa com o tutor ou encerre quando sua dúvida for resolvida.</p>
        </div>
      </div>

      <div class="lista-conversas">
        ${conversas.map((d) => {
          const indiceReal = estado.duvidas.indexOf(d);

          return `
            <div class="conversa-aberta">
              <div class="conversa-cabecalho">
                <div>
                  <strong>${d.curso}</strong>
                  <span>${d.tutorNome ? `Tutor responsável: ${d.tutorNome}` : "Aguardando tutor responsável"}</span>
                </div>
                <span class="badge">${d.status === "respondida" ? "Respondida" : d.tutorEmail ? "Em atendimento" : "Aberta"}</span>
              </div>

              <div class="chat-box">
                ${(d.mensagens || []).map(msg => `
                  <div class="chat-msg ${msg.autorTipo === "aluno" ? "chat-aluno" : "chat-tutor"}">
                    <strong>${msg.autorNome}</strong>
                    <p>${msg.texto}</p>
                    <small>${msg.data}</small>
                  </div>
                `).join("")}
              </div>

              <div class="aluno-responder-box">
                <div class="campo">
                  <label>Continuar conversa</label>
                  <textarea id="alunoResp${indiceReal}" placeholder="Digite uma nova mensagem para o tutor..."></textarea>
                </div>

                <div class="conversa-acoes">
                  <button class="botao botao-secundario" onclick="alunoContinuarConversa(${indiceReal})">Enviar mensagem</button>
                  <button class="botao botao-perigo" onclick="confirmarEncerrarConversa(${indiceReal})">Encerrar conversa</button>
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </section>
  `;

  setTimeout(() => animarPontuacao(pontos), 150);
}

function alunoContinuarConversa(i) {
  const duvida = estado.duvidas[i];
  const campo = document.getElementById("alunoResp" + i);
  const texto = campo.value.trim();

  if (!texto) {
    alert("Digite uma mensagem para continuar a conversa.");
    return;
  }

  duvida.mensagens = duvida.mensagens || [];
  duvida.mensagens.push({
    autorTipo: "aluno",
    autorNome: nomeExibicao(estado.usuarioLogado),
    texto,
    data: new Date().toLocaleString("pt-BR")
  });

  duvida.status = duvida.tutorEmail ? "em atendimento" : "aberta";
  salvar();
  renderInicio();
}

function confirmarEncerrarConversa(i) {
  abrirModalConfirmacao({
    icone: icone("check"),
    titulo: "Encerrar conversa?",
    texto: "Ao encerrar, essa conversa deixará de aparecer na sua tela inicial.",
    confirmarTexto: "Sim, encerrar",
    aoConfirmar: () => encerrarConversaAluno(i)
  });
}

function encerrarConversaAluno(i) {
  estado.duvidas[i].status = "encerrada";
  estado.duvidas[i].dataEncerramento = new Date().toLocaleString("pt-BR");
  salvar();
  renderInicio();
}


function mediaGeralCurso(curso){
  if (!curso || !cursos[curso]) return "0,0";

  const email = estado.usuarioLogado.email;
  let soma = 0;
  let count = 0;

  niveis.forEach(nivel => {
    const modulos = cursos[curso][nivel] || [];
    modulos.forEach((_, i) => {
      const chave = `${email}_${curso}_${nivel}_${i}`;
      const valor = Number(estado.progresso[chave] || 0);

      if (valor > 0) {
        soma += valor;
        count++;
      }
    });
  });

  if (count === 0) return "0,0";

  const mediaPercentual = soma / count;
  const nota = mediaPercentual / 10;

  return nota.toFixed(1).replace(".", ",");
}


function desempenhoNivelCurso(curso, nivel) {
  const email = estado.usuarioLogado.email;
  const modulos = cursos[curso]?.[nivel] || [];
  let soma = 0;
  let concluidos = 0;

  modulos.forEach((_, i) => {
    const chave = `${email}_${curso}_${nivel}_${i}`;
    const valor = Number(estado.progresso[chave] || 0);

    if (valor > 0) {
      soma += valor;
      concluidos++;
    }
  });

  const media = concluidos ? (soma / concluidos) / 10 : 0;

  return {
    nivel,
    concluidos,
    total: modulos.length,
    media: media.toFixed(1).replace(".", ",")
  };
}

function tabelaDesempenhoCurso(curso) {
  return niveis.map(nivel => desempenhoNivelCurso(curso, nivel));
}


function renderPerfil() {
  const u = estado.usuarioLogado;

  if (u.tipo !== "aluno") {
    const resumoTipo = {
      admin: "Conta administrativa com acesso ao painel geral do sistema.",
      tutor: "Conta de tutor responsável por responder dúvidas dos alunos.",
      coordenador: "Conta de coordenação responsável por acompanhar e administrar tutores."
    };

    const metricas = u.tipo === "admin"
      ? `
        <div class="perfil-ponto-card"><span>Usuários</span><strong>${estado.usuarios.length}</strong></div>
        <div class="perfil-ponto-card"><span>Tutores</span><strong>${estado.usuarios.filter(x => x.tipo === "tutor").length}</strong></div>
      `
      : u.tipo === "coordenador"
        ? `
          <div class="perfil-ponto-card"><span>Tutores</span><strong>${estado.usuarios.filter(x => x.tipo === "tutor").length}</strong></div>
          <div class="perfil-ponto-card"><span>Dúvidas</span><strong>${estado.duvidas.length}</strong></div>
        `
        : `
          <div class="perfil-ponto-card"><span>Respondidas</span><strong>${totalRespondidasTutor(u.email)}</strong></div>
          <div class="perfil-ponto-card"><span>Em aberto</span><strong>${estado.duvidas.filter(d => d.status !== "encerrada" && !d.tutorEmail).length}</strong></div>
        `;

    document.getElementById("conteudo").innerHTML = `
      <div class="perfil-hero-novo">
        <div class="card perfil-identidade">
          ${fotoPerfilHtml(u, "foto-perfil-grande")}
          <span class="badge" style="background:rgba(255,255,255,.18);color:white;border:1px solid rgba(255,255,255,.25)">${u.tipo}</span>
          <h2 style="margin-top:14px">${nomeExibicao(u)}</h2>
          <p>@${nomeExibicao(u).toLowerCase().replaceAll(" ", "")}</p>
          <p style="margin-top:10px">${resumoTipo[u.tipo] || "Perfil do sistema."}</p>

          <div class="perfil-pontos-lateral">
            ${metricas}
          </div>

          <div class="perfil-acoes" style="justify-content:center">
            <button class="botao botao-secundario" onclick="abrirEditorPerfil()">Editar perfil</button>
          </div>
        </div>

        <div class="card perfil-detalhes">
          <div>
            <span class="badge">${icone("perfil")} Perfil institucional</span>
            <h3 style="margin-top:12px">Dados da conta</h3>
            <p class="muted">Este perfil não possui curso nem nível. Essas informações são exclusivas de alunos.</p>
          </div>

          <div class="info-linha">
            <span>Nome completo</span>
            <strong>${nomeCompletoPerfil(u)}</strong>
          </div>
          <div class="info-linha">
            <span>Nome exibido</span>
            <strong>${nomeExibicao(u)}</strong>
          </div>
          <div class="info-linha">
            <span>E-mail</span>
            <strong>${u.email}</strong>
          </div>
          <div class="info-linha">
            <span>Função</span>
            <strong>${u.tipo}</strong>
          </div>

          <div id="editorPerfil"></div>
        </div>
      </div>
    `;
    return;
  }

  const pontos = u.pontos || 0;
  const progressoAtual = progressoNivel(u.curso, u.nivel);
  const media = progressoAtual.length ? Math.round(progressoAtual.reduce((soma, valor) => soma + valor, 0) / progressoAtual.length) : 0;
  const concluidos = progressoAtual.filter(valor => valor > 0).length;

  document.getElementById("conteudo").innerHTML = `
    <div class="perfil-hero-novo">
      <div class="card perfil-identidade">
        ${fotoPerfilHtml(u, "foto-perfil-grande")}
        <span class="badge" style="background:rgba(255,255,255,.18);color:white;border:1px solid rgba(255,255,255,.25)">${u.tipo}</span>
        <h2 style="margin-top:14px">${nomeExibicao(u)}</h2>
        <p>@${nomeExibicao(u).toLowerCase().replaceAll(" ", "")}</p>
        <p style="margin-top:10px">${u.curso} • ${u.nivel}</p>

        <div class="perfil-pontos-lateral">
          <div class="perfil-ponto-card">
            <span>Pontuação</span>
            <strong>${pontos}</strong>
          </div>
          <div class="perfil-ponto-card">
            <span>Módulos feitos</span>
            <strong>${concluidos}/5</strong>
          </div>
        </div>

        <div class="perfil-acoes" style="justify-content:center">
          <button class="botao botao-secundario" onclick="abrirEditorPerfil()">Editar perfil</button>
          <button class="botao botao-secundario" onclick="abrirSeletorCursoNivel()">Editar curso ou nível</button>
        </div>
      </div>

      <div class="card perfil-detalhes">
        <div>
          <span class="badge">${icone("perfil")} Informações do perfil</span>
          <h3 style="margin-top:12px">Dados do estudante</h3>
          <p class="muted">O nome completo fica reservado para esta tela. No restante do site, usamos seu nickname.</p>
        </div>

        <div class="info-linha">
          <span>Nome completo</span>
          <strong>${nomeCompletoPerfil(u)}</strong>
        </div>
        <div class="info-linha">
          <span>Nickname</span>
          <strong>${nomeExibicao(u)}</strong>
        </div>
        <div class="info-linha">
          <span>E-mail</span>
          <strong>${u.email}</strong>
        </div>
        <div class="info-linha">
          <span>Curso atual</span>
          <strong>${u.curso}</strong>
        </div>

        <div id="editorPerfil"></div>
      </div>
    </div>

    <div class="perfil-indicadores">
      <div class="indicador">
        <span>${icone("grafico")} Média do curso</span>
        <strong>${mediaGeralCurso(u.curso)}</strong>
      </div>
      <div class="indicador">
        <span>${icone("alvo")} Nível atual</span>
        <strong>${u.nivel}</strong>
      </div>
      <div class="indicador">
        <span>${icone("livro")} Curso</span>
        <strong style="font-size:18px">${u.curso}</strong>
      </div>
    </div>

    <div class="card feedback-desempenho-card" style="margin-top:22px">
      <span class="badge">${icone("grafico")} Feedback</span>
      <h3 style="margin-top:12px">Resumo do desempenho</h3>
      <p class="muted">${feedback(pontos)}</p>

      <div class="feedback-grid-niveis">
        ${tabelaDesempenhoCurso(u.curso).map(item => {
          const porcentagemNivel = item.total ? Math.round((item.concluidos / item.total) * 100) : 0;
          const status = item.concluidos === item.total ? "Concluído" : item.concluidos > 0 ? "Em andamento" : "Não iniciado";
          const classeStatus = item.concluidos === item.total ? "status-ok" : item.concluidos > 0 ? "status-andamento" : "status-neutro";

          return `
            <div class="feedback-nivel-card ${classeStatus}">
              <div class="feedback-nivel-topo">
                <div>
                  <small>Nível</small>
                  <strong>${item.nivel}</strong>
                </div>
                <span>${status}</span>
              </div>

              <div class="feedback-nivel-metricas">
                <div>
                  <small>Média</small>
                  <strong>${item.media}</strong>
                </div>
                <div>
                  <small>Módulos</small>
                  <strong>${item.concluidos}/${item.total}</strong>
                </div>
              </div>

              <div class="feedback-progresso">
                <i style="width:${porcentagemNivel}%"></i>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>


    <div class="card certificados-card" id="meusCertificados">
      <span class="badge">${icone("trofeu")} Meus certificados</span>
      <h3 style="margin-top:12px">Certificados dos cursos</h3>
      <p class="muted">Cada certificado é liberado após concluir os 15 módulos do respectivo curso.</p>

      <div class="certificados-grid">
        ${certificadosUsuario().map(item => `
          <div class="certificado-item ${item.liberado ? "liberado" : "bloqueado"}">
            <div class="certificado-icone">${item.liberado ? icone("trofeu") : icone("cadeado")}</div>
            <div>
              <strong>${item.curso}</strong>
              <span>${item.liberado ? "Certificado liberado" : "Conclua os 15 módulos para liberar"}</span>
            </div>
            <button class="botao ${item.liberado ? "botao-principal" : "botao-secundario"}" onclick="abrirCertificado('${item.curso}')">
              ${item.liberado ? "Baixar certificado" : "Bloqueado"}
            </button>
          </div>
        `).join("")}
      </div>
    </div>

  `;
}

function abrirEditorPerfil() {
  const u = estado.usuarioLogado;
  const editor = document.getElementById("editorPerfil");

  editor.innerHTML = `
    <div class="editor-perfil">
      <h3>Editar perfil</h3>
      <p class="muted">Altere seu nickname, nome completo ou foto de perfil.</p>

      ${fotoPerfilHtml(u, "preview-foto")}

      <div class="campo">
        <label>Nome completo</label>
        <input id="editarNomeCompleto" value="${nomeCompletoPerfil(u)}">
      </div>

      <div class="campo">
        <label>Nickname</label>
        <input id="editarNickname" value="${nomeExibicao(u)}">
      </div>

      <div class="campo">
        <label>Foto de perfil</label>
        <input id="editarFoto" type="file" accept="image/*">
      </div>

      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <button class="botao botao-principal" style="width:auto" onclick="salvarPerfilEditado()">Salvar alterações</button>
        <button class="botao botao-secundario" onclick="renderPerfil()">Cancelar</button>
      </div>
    </div>
  `;
}

function salvarPerfilEditado() {
  const nomeCompleto = document.getElementById("editarNomeCompleto").value.trim();
  const nickname = document.getElementById("editarNickname").value.trim();
  const inputFoto = document.getElementById("editarFoto");

  if (!nomeCompleto || !nickname) {
    alert("Preencha o nome completo e o nickname.");
    return;
  }

  estado.usuarioLogado.nomeCompleto = nomeCompleto;
  estado.usuarioLogado.nome = nickname;

  if (inputFoto.files && inputFoto.files[0]) {
    lerFotoPerfil(inputFoto, (fotoOriginal) => {
      abrirEditorFotoPerfil(fotoOriginal);
    });
    return;
  }

  atualizarUsuario();
  salvar();
  renderPerfil();
}

let fotoTemporaria = {
  imagem: null,
  escala: 1,
  deslocamentoX: 0,
  deslocamentoY: 0,
  arrastando: false,
  inicioX: 0,
  inicioY: 0
};

function abrirEditorFotoPerfil(fotoOriginal) {
  abrirModalConfirmacao({
    icone: icone("camera"),
    titulo: "Redimensionar foto",
    texto: "Ajuste o zoom e arraste a imagem para centralizar antes de salvar como foto de perfil.",
    confirmarTexto: "Salvar foto",
    cancelarTexto: "Cancelar",
    aoConfirmar: () => salvarFotoRecortada()
  });

  const modal = document.querySelector("#modalConfirmacao .modal-card");
  modal.innerHTML = `
    <div class="modal-icone">${icone("camera")}</div>
    <h3>Redimensionar foto</h3>
    <p>Ajuste o zoom e arraste a imagem para enquadrar melhor seu perfil.</p>

    <div class="foto-editor-corpo">
      <div class="area-corte">
        <canvas id="canvasFotoPerfil" width="520" height="520"></canvas>
      </div>

      <div class="controles-foto">
        <div class="campo">
          <label>Zoom</label>
          <input id="zoomFotoPerfil" type="range" min="1" max="3" step="0.05" value="1">
        </div>

        <p class="muted">Dica: arraste a imagem dentro do quadro para reposicionar.</p>

        <div class="modal-acoes" style="justify-content:flex-start">
          <button class="botao botao-secundario" onclick="document.getElementById('modalConfirmacao').remove()">Cancelar</button>
          <button class="botao botao-principal" style="width:auto" onclick="salvarFotoRecortada()">Salvar foto</button>
        </div>
      </div>
    </div>
  `;

  const img = new Image();
  img.onload = () => {
    fotoTemporaria = {
      imagem: img,
      escala: 1,
      deslocamentoX: 0,
      deslocamentoY: 0,
      arrastando: false,
      inicioX: 0,
      inicioY: 0
    };

    configurarCanvasFoto();
    desenharFotoPerfil();
  };
  img.src = fotoOriginal;
}

function configurarCanvasFoto() {
  const canvas = document.getElementById("canvasFotoPerfil");
  const zoom = document.getElementById("zoomFotoPerfil");

  zoom.oninput = () => {
    fotoTemporaria.escala = Number(zoom.value);
    desenharFotoPerfil();
  };

  canvas.onmousedown = (evento) => {
    fotoTemporaria.arrastando = true;
    fotoTemporaria.inicioX = evento.clientX - fotoTemporaria.deslocamentoX;
    fotoTemporaria.inicioY = evento.clientY - fotoTemporaria.deslocamentoY;
  };

  window.onmouseup = () => {
    fotoTemporaria.arrastando = false;
  };

  canvas.onmousemove = (evento) => {
    if (!fotoTemporaria.arrastando) return;
    fotoTemporaria.deslocamentoX = evento.clientX - fotoTemporaria.inicioX;
    fotoTemporaria.deslocamentoY = evento.clientY - fotoTemporaria.inicioY;
    desenharFotoPerfil();
  };

  canvas.ontouchstart = (evento) => {
    const toque = evento.touches[0];
    fotoTemporaria.arrastando = true;
    fotoTemporaria.inicioX = toque.clientX - fotoTemporaria.deslocamentoX;
    fotoTemporaria.inicioY = toque.clientY - fotoTemporaria.deslocamentoY;
  };

  canvas.ontouchmove = (evento) => {
    if (!fotoTemporaria.arrastando) return;
    const toque = evento.touches[0];
    fotoTemporaria.deslocamentoX = toque.clientX - fotoTemporaria.inicioX;
    fotoTemporaria.deslocamentoY = toque.clientY - fotoTemporaria.inicioY;
    desenharFotoPerfil();
  };

  canvas.ontouchend = () => {
    fotoTemporaria.arrastando = false;
  };
}

function desenharFotoPerfil() {
  const canvas = document.getElementById("canvasFotoPerfil");
  if (!canvas || !fotoTemporaria.imagem) return;

  const ctx = canvas.getContext("2d");
  const tamanho = canvas.width;
  const img = fotoTemporaria.imagem;

  ctx.clearRect(0, 0, tamanho, tamanho);
  ctx.fillStyle = "#eef4ff";
  ctx.fillRect(0, 0, tamanho, tamanho);

  const base = Math.max(tamanho / img.width, tamanho / img.height);
  const largura = img.width * base * fotoTemporaria.escala;
  const altura = img.height * base * fotoTemporaria.escala;
  const x = (tamanho - largura) / 2 + fotoTemporaria.deslocamentoX * 2;
  const y = (tamanho - altura) / 2 + fotoTemporaria.deslocamentoY * 2;

  ctx.drawImage(img, x, y, largura, altura);
}

function salvarFotoRecortada() {
  const canvas = document.getElementById("canvasFotoPerfil");
  if (!canvas) return;

  estado.usuarioLogado.fotoPerfil = canvas.toDataURL("image/jpeg", 0.9);
  atualizarUsuario();
  salvar();

  const modal = document.getElementById("modalConfirmacao");
  if (modal) modal.remove();

  renderPerfil();
}

function abrirSeletorCursoNivel() {
  const u = estado.usuarioLogado;
  const editor = document.getElementById("editorPerfil");

  editor.innerHTML = `
    <div class="seletor-flutuante">
      <span class="badge">${icone("alvo")} Jornada acadêmica</span>
      <h3 style="margin-top:12px">Editar curso ou nível</h3>
      <p class="muted">O nível intermediário só libera após finalizar o iniciante. O avançado só libera após finalizar o intermediário.</p>

      <div class="seletor-grid" style="margin-top:16px">
        <div class="campo">
          <label>Curso</label>
          <select class="select-moderno" id="novoCursoPerfil" onchange="atualizarNiveisPerfil()">
            ${Object.keys(cursos).map(c => `<option value="${c}" ${c === u.curso ? "selected" : ""}>${c}</option>`).join("")}
          </select>
        </div>

        <div class="campo">
          <label>Nível</label>
          <select class="select-moderno" id="novoNivelPerfil">
            ${opcoesNiveisParaCurso(u.curso, u.nivel)}
          </select>
        </div>
      </div>

      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <button class="botao botao-principal" style="width:auto" onclick="confirmarMudancaCursoNivel()">Salvar jornada</button>
        <button class="botao botao-secundario" onclick="renderPerfil()">Cancelar</button>
      </div>
    </div>
  `;
}

function atualizarNiveisPerfil() {
  const curso = document.getElementById("novoCursoPerfil").value;
  const nivelAtual = estado.usuarioLogado.nivel || "Iniciante";
  document.getElementById("novoNivelPerfil").innerHTML = opcoesNiveisParaCurso(curso, nivelAtual);
}

function confirmarMudancaCursoNivel() {
  const novoCurso = document.getElementById("novoCursoPerfil").value;
  const novoNivel = document.getElementById("novoNivelPerfil").value;

  if (!podeMudarParaCursoNivel(novoCurso, novoNivel)) {
    abrirModalConfirmacao({
      icone: icone("alerta"),
      titulo: "Opção inválida",
      texto: "Escolha um curso e nível disponíveis.",
      confirmarTexto: "Entendi",
      aoConfirmar: () => abrirSeletorCursoNivel()
    });
    return;
  }

  abrirModalConfirmacao({
    icone: icone("alvo"),
    titulo: "Confirmar alteração?",
    texto: `Deseja mudar sua jornada para ${novoCurso} no nível ${novoNivel}? Você poderá trocar novamente quando quiser, e o progresso de cada curso e nível continuará salvo.`,
    confirmarTexto: "Sim, alterar",
    aoConfirmar: () => {
      estado.usuarioLogado.curso = novoCurso;
      estado.usuarioLogado.nivel = novoNivel;
      estado.mostrarProximoNivel = false;
      atualizarUsuario();
      salvar();
      renderPerfil();
    }
  });
}


function feedback(pontos) {
  if (pontos >= 400) return "Excelente desempenho. Você demonstra domínio consistente dos módulos.";
  if (pontos >= 180) return "Bom avanço. Continue praticando para consolidar os conteúdos.";
  return "Você está no começo da jornada. Faça as atividades e revise os conteúdos dos módulos.";
}

function editarPerfil() {
  abrirEditorPerfil();
}
