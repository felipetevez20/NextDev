// Tutores

function totalRespondidasTutor(email) {
  return estado.duvidas.filter(d => 
    d.tutorEmail === email &&
    (d.status === "respondida" || (d.mensagens || []).some(msg => msg.autorTipo === "tutor"))
  ).length;
}

function renderTutores() {
  const usuario = estado.usuarioLogado;
  const modoCoordenador = usuario.tipo === "coordenador";

  if (modoCoordenador) {
    const tutores = estado.usuarios.filter(u => u.tipo === "tutor");
    const totalRespondidas = estado.duvidas.filter(d => d.status === "respondida" || (d.mensagens || []).some(m => m.autorTipo === "tutor")).length;

    document.getElementById("conteudo").innerHTML = `
      <div class="card admin-hero">
        <span class="badge" style="background:rgba(255,255,255,.18);color:white;border:1px solid rgba(255,255,255,.25)">${icone("perfil")} Histórico de dúvidas</span>
        <h2>Dúvidas e desempenho dos tutores</h2>
        <p>Pesquise pelo nome do tutor para visualizar o histórico de atendimentos e respostas realizadas.</p>

        <div class="admin-stat-grid">
          <div class="admin-stat"><span>Tutores</span><strong>${tutores.length}</strong></div>
          <div class="admin-stat"><span>Dúvidas totais</span><strong>${estado.duvidas.length}</strong></div>
          <div class="admin-stat"><span>Respondidas</span><strong>${totalRespondidas}</strong></div>
        </div>
      </div>

      <div class="grid grid-2" style="margin-top:22px">
        <div class="card">
          <span class="badge">${icone("perfil")} Tutores</span>
          <h3 style="margin-top:12px">Resumo por tutor</h3>
          <p class="muted">Cada tutor mostra o total de dúvidas respondidas abaixo do nome.</p>

          <div class="lista-usuarios-admin">
            ${tutores.length ? tutores.map(tutor => `
              <div class="usuario-admin-card">
                <div>
                  <strong>${nomeExibicao(tutor)}</strong>
                  <span>${tutor.email}</span>
                  <span><strong>${totalRespondidasTutor(tutor.email)}</strong> dúvidas respondidas</span>
                </div>
                <span class="badge">tutor</span>
              </div>
            `).join("") : `<p class="muted">Nenhum tutor cadastrado ainda.</p>`}
          </div>
        </div>

        <div class="card">
          <span class="badge">${icone("pergunta")} Pesquisar histórico</span>
          <h3 style="margin-top:12px">Histórico por tutor</h3>
          <p class="muted">Digite o nome, nickname ou e-mail do tutor.</p>

          <div class="campo" style="margin-top:16px">
            <label>Buscar tutor</label>
            <input id="pesquisaHistoricoTutor" placeholder="Ex: Tutor, João, tutor@email.com..." oninput="renderHistoricoTutorCoordenador()">
          </div>

          <div id="historicoTutorCoordenador" class="lista-conversas tutor-lista"></div>
        </div>
      </div>
    `;

    renderHistoricoTutorCoordenador();
    return;
  }

  const tutor = usuario;
  const respondidas = totalRespondidasTutor(tutor.email);

  document.getElementById("conteudo").innerHTML = `
    <div class="card admin-hero">
      <span class="badge" style="background:rgba(255,255,255,.18);color:white;border:1px solid rgba(255,255,255,.25)">${icone("perfil")} Área do tutor</span>
      <h2>Atendimento aos alunos</h2>
      <p>Assuma dúvidas abertas e responda as conversas sob sua responsabilidade.</p>

      <div class="admin-stat-grid">
        <div class="admin-stat"><span>Respondidas</span><strong>${respondidas}</strong></div>
        <div class="admin-stat"><span>Em aberto</span><strong>${estado.duvidas.filter(d => d.status !== "encerrada" && !d.tutorEmail).length}</strong></div>
      </div>
    </div>

    <div class="card" style="margin-top:22px">
      <span class="badge">${icone("pergunta")} Conversas com alunos</span>
      <h3 style="margin-top:12px">${nomeExibicao(tutor)}</h3>
      <p class="muted"><strong>${respondidas}</strong> dúvidas respondidas por este tutor.</p>

      <div class="lista-conversas tutor-lista">
        ${estado.duvidas.filter(d => d.status !== "encerrada").length ? estado.duvidas.map((d, i) => {
          if (d.status === "encerrada") return "";
          const atribuidaOutroTutor = d.tutorEmail && d.tutorEmail !== tutor.email;
          const atribuidaEsteTutor = d.tutorEmail === tutor.email;

          return `
            <div class="conversa-aberta ${atribuidaOutroTutor ? "conversa-bloqueada" : ""}">
              <div class="conversa-cabecalho">
                <div>
                  <strong>${d.aluno}</strong>
                  <span>${d.curso} • ${d.data}</span>
                  <span>${d.tutorNome ? `Tutor responsável: ${d.tutorNome}` : "Ainda sem tutor responsável"}</span>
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

              ${!d.tutorEmail ? `
                <button class="botao botao-principal" style="width:auto;margin-top:14px" onclick="assumirConversa(${i})">Assumir conversa</button>
              ` : ""}

              ${atribuidaEsteTutor ? `
                <div class="campo" style="margin-top:14px">
                  <label>Continuar conversa</label>
                  <textarea id="resp${i}" placeholder="Digite sua resposta para o aluno..."></textarea>
                </div>
                <button class="botao botao-secundario" onclick="responderDuvida(${i})">Enviar resposta</button>
              ` : ""}

              ${atribuidaOutroTutor ? `
                <div class="aviso-permissao" style="margin-top:14px">
                  Esta conversa está em atendimento por ${d.tutorNome}. Apenas esse tutor pode continuar respondendo.
                </div>
              ` : ""}
            </div>
          `;
        }).join("") : "<p class='muted'>Nenhuma dúvida enviada pelos alunos.</p>"}
      </div>
    </div>`;
}

function renderHistoricoTutorCoordenador() {
  const container = document.getElementById("historicoTutorCoordenador");
  if (!container) return;

  const termo = (document.getElementById("pesquisaHistoricoTutor")?.value || "").toLowerCase().trim();
  const tutoresEncontrados = estado.usuarios.filter(u => {
    if (u.tipo !== "tutor") return false;
    const texto = `${nomeExibicao(u)} ${nomeCompletoPerfil(u)} ${u.email}`.toLowerCase();
    return !termo || texto.includes(termo);
  });

  if (!tutoresEncontrados.length) {
    container.innerHTML = `<p class="muted">Nenhum tutor encontrado.</p>`;
    return;
  }

  container.innerHTML = tutoresEncontrados.map(tutor => {
    const historico = estado.duvidas.filter(d => d.tutorEmail === tutor.email);
    return `
      <div class="conversa-aberta">
        <div class="conversa-cabecalho">
          <div>
            <strong>${nomeExibicao(tutor)}</strong>
            <span>${tutor.email}</span>
            <span><strong>${totalRespondidasTutor(tutor.email)}</strong> dúvidas respondidas</span>
          </div>
          <span class="badge">histórico</span>
        </div>

        ${historico.length ? historico.map(d => `
          <div class="historico-duvida-card">
            <strong>${d.aluno}</strong>
            <span>${d.curso} • ${d.status}</span>
            <p>${(d.mensagens || []).find(m => m.autorTipo === "aluno")?.texto || d.pergunta || "Dúvida sem texto registrado."}</p>
            <small>${d.data || ""}</small>
          </div>
        `).join("") : `<p class="muted">Este tutor ainda não possui histórico de dúvidas.</p>`}
      </div>
    `;
  }).join("");
}

function assumirConversa(i) {
  const tutor = estado.usuarioLogado;
  estado.duvidas[i].tutorEmail = tutor.email;
  estado.duvidas[i].tutorNome = nomeExibicao(tutor);
  estado.duvidas[i].status = "em atendimento";
  salvar();
  renderTutores();
}

function responderDuvida(i) {
  const duvida = estado.duvidas[i];
  const tutor = estado.usuarioLogado;

  if (!duvida) {
    alert("Conversa não encontrada.");
    renderTutores();
    return;
  }

  if (!duvida.tutorEmail) {
    duvida.tutorEmail = tutor.email;
    duvida.tutorNome = nomeExibicao(tutor);
  }

  if (duvida.tutorEmail !== tutor.email) {
    abrirModalConfirmacao({
      icone: icone("alerta"),
      titulo: "Conversa bloqueada",
      texto: "Apenas o tutor responsável por esta conversa pode continuar respondendo.",
      confirmarTexto: "Entendi",
      aoConfirmar: () => renderTutores()
    });
    return;
  }

  const campo = document.getElementById("resp" + i);
  const resposta = campo ? campo.value.trim() : "";

  if (!resposta) {
    alert("Digite uma resposta antes de enviar.");
    return;
  }

  duvida.mensagens = duvida.mensagens || [];
  duvida.mensagens.push({
    autorTipo: "tutor",
    autorNome: nomeExibicao(tutor),
    texto: resposta,
    data: new Date().toLocaleString("pt-BR")
  });

  duvida.resposta = resposta;
  duvida.status = "respondida";
  salvar();
  renderTutores();
}
