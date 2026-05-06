// Inicio

function chaveModulo(curso, modulo) {
  return `${estado.usuarioLogado.email}_${curso}_${modulo}`;
}

function pontosUsuarioAtual() {
  const logado = estado.usuarioLogado || {};
  const salvo = estado.usuarios.find(u => u.email === logado.email) || {};

  const candidatos = [
    salvo.pontos,
    logado.pontos,
    salvo.pontuacao,
    logado.pontuacao,
    salvo.score,
    logado.score
  ].map(v => Number(v)).filter(v => !Number.isNaN(v) && v > 0);

  if (candidatos.length) {
    return Math.max(...candidatos);
  }

  // Compatibilidade: se houver progresso salvo, reconstrói pontos aproximados.
  // Cada módulo tem 10 questões e cada acerto vale 10 pontos.
  const email = logado.email || salvo.email || "";
  let total = 0;

  Object.keys(estado.progresso || {}).forEach(chave => {
    if (!email || !chave.startsWith(email + "_")) return;

    const percentual = Number(estado.progresso[chave] || 0);
    if (percentual > 0) {
      const partes = chave.split("_");
      const nivelModulo = partes[partes.length - 2] || estado.usuarioLogado.nivel;
      const totalQuestoes = quantidadeQuestoesPorNivel(nivelModulo);
      const acertosEstimados = Math.round((percentual / 100) * totalQuestoes);
      total += acertosEstimados * 10;
    }
  });

  return total;
}

function animarPontuacao(valorFinal) {
  const elemento = document.getElementById("contadorPontuacao");
  if (!elemento) {
    console.log("contadorPontuacao não encontrado");
    return;
  }

  const destino = Number(valorFinal || pontosUsuarioAtual() || 0);

  if (destino <= 0) {
    elemento.textContent = "0";
    return;
  }

  let atual = 0;
  elemento.textContent = "0";

  const passos = 36;
  const duracao = 950;
  const incremento = destino / passos;
  const intervalo = Math.max(16, Math.floor(duracao / passos));

  const timer = setInterval(() => {
    atual += incremento;

    if (atual >= destino) {
      elemento.textContent = destino;
      clearInterval(timer);
      return;
    }

    elemento.textContent = Math.round(atual);
  }, intervalo);
}


function proximaJornadaUsuario() {
  const usuario = estado.usuarioLogado;
  const cursoAtual = usuario.curso;
  const nivelAtual = usuario.nivel;

  const progressoAtual = progressoNivel(cursoAtual, nivelAtual);
  const nivelCompleto = progressoAtual.length > 0 && progressoAtual.every(valor => valor > 0);

  if (!nivelCompleto) {
    return {
      curso: cursoAtual,
      nivel: nivelAtual,
      titulo: cursoAtual,
      descricao: cursos[cursoAtual]?.[nivelAtual]?.[0] || "Continue seus estudos no ponto em que parou.",
      botao: "Continuar estudando"
    };
  }

  const indiceNivel = niveis.indexOf(nivelAtual);

  if (indiceNivel >= 0 && indiceNivel < niveis.length - 1) {
    const proximoNivel = niveis[indiceNivel + 1];

    return {
      curso: cursoAtual,
      nivel: proximoNivel,
      titulo: cursoAtual,
      descricao: `Você concluiu ${nivelAtual}. Continue agora no nível ${proximoNivel}.`,
      botao: `Continuar no ${proximoNivel}`
    };
  }

  const listaCursos = Object.keys(cursos);
  const indiceCurso = listaCursos.indexOf(cursoAtual);
  const proximoCurso = listaCursos[indiceCurso + 1];

  if (proximoCurso) {
    return {
      curso: proximoCurso,
      nivel: "Iniciante",
      titulo: proximoCurso,
      descricao: `Você finalizou ${cursoAtual}. Comece agora o próximo curso da sua jornada.`,
      botao: `Começar ${proximoCurso}`
    };
  }

  return {
    curso: cursoAtual,
    nivel: nivelAtual,
    titulo: "Todos os cursos concluídos",
    descricao: "Parabéns! Você concluiu todos os cursos disponíveis na NextDev.",
    botao: "Ver certificados"
  };
}

function continuarJornadaSugerida() {
  const jornada = proximaJornadaUsuario();

  if (jornada.titulo === "Todos os cursos concluídos") {
    tela = "perfil";
    renderLayout();
    setTimeout(() => {
      const secao = document.getElementById("meusCertificados");
      if (secao) secao.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return;
  }

  estado.usuarioLogado.curso = jornada.curso;
  estado.usuarioLogado.nivel = jornada.nivel;
  atualizarUsuario();
  salvar();
  mudarTela("cursos");
}



function animarPontuacaoInicio(valorFinal) {
  const elemento = document.getElementById("contadorPontuacao");
  if (!elemento) return;

  const destino = Number(valorFinal || pontosUsuarioAtual() || 0);

  elemento.textContent = "0";
  elemento.classList.remove("pontos-animando", "pontos-finalizado");
  void elemento.offsetWidth;
  elemento.classList.add("pontos-animando");

  if (destino <= 0) {
    elemento.textContent = "0";
    elemento.classList.remove("pontos-animando");
    elemento.classList.add("pontos-finalizado");
    return;
  }

  const duracao = 1850;
  const inicio = performance.now();

  function suavizar(t) {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function animar(agora) {
    const progresso = Math.min((agora - inicio) / duracao, 1);
    const valor = Math.round(destino * suavizar(progresso));

    elemento.textContent = valor;

    if (progresso < 1) {
      requestAnimationFrame(animar);
    } else {
      elemento.textContent = destino;
      elemento.classList.remove("pontos-animando");
      elemento.classList.add("pontos-finalizado");
    }
  }

  requestAnimationFrame(animar);
}


function rankingAlunosInicioHtml() {
  const alunos = estado.usuarios
    .filter(usuario => usuario.tipo === "aluno")
    .map(usuario => ({
      ...usuario,
      pontosRanking: pontosAlunoRanking ? pontosAlunoRanking(usuario) : Number(usuario.pontos || 0)
    }))
    .sort((a, b) => b.pontosRanking - a.pontosRanking)
    .slice(0, 5);

  if (!alunos.length) {
    return `
      <section class="home-ranking-card">
        <div class="home-ranking-topo">
          <div>
            <span class="badge">${icone("trofeu")} Ranking do mês</span>
            <h3>Alunos em destaque</h3>
            <p class="muted">Assim que houver alunos pontuando, o ranking aparecerá aqui.</p>
          </div>
        </div>
      </section>
    `;
  }

  return `
    <section class="home-ranking-card">
      <div class="home-ranking-topo">
        <div>
          <span class="badge">${icone("trofeu")} Ranking do mês</span>
          <h3>Alunos em destaque</h3>
          <p class="muted">Veja quem mais pontuou nas atividades concluídas.</p>
        </div>
        <div class="home-ranking-medalha">${icone("trofeu")}</div>
      </div>

      <div class="home-ranking-lista">
        ${alunos.map((aluno, index) => `
          <div class="home-ranking-item ${index === 0 ? "primeiro" : ""}">
            <div class="home-ranking-posicao">${index + 1}</div>
            <div class="home-ranking-aluno">
              <strong>${nomeExibicao(aluno)}</strong>
              <span>${aluno.curso || "Curso não definido"} • ${aluno.nivel || "Nível não definido"}</span>
            </div>
            <div class="home-ranking-pontos">
              <strong>${aluno.pontosRanking}</strong>
              <span>pontos</span>
            </div>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}


function renderInicio() {
  const u = estado.usuarioLogado;
  const jornada = proximaJornadaUsuario();
  const pontos = pontosUsuarioAtual();
  u.pontos = pontos;

  const iconesCursos = {
    "Engenharia de Software": "puzzle",
    "Modelagem de Banco de Dados": "banco",
    "Desenvolvimento Web": "web",
    "Programação C": "codigo"
  };

  document.getElementById("conteudo").innerHTML = `
    <div class="card home-brand-hero">
      <div class="home-logo-destaque">
        <div class="home-logo-icone">${icone("livroLogo")}</div>
        <div>
          <div class="home-logo-texto">NextDev</div>
          <div class="home-logo-sub">Aprendizado gratuito em tecnologia</div>
        </div>
      </div>

      <h2>Sua jornada em tecnologia começa aqui — do zero ao avançado.</h2>
      <p>Estude por módulos, pratique com atividades, acompanhe sua evolução e conte com suporte quando precisar.</p>

      <div class="home-beneficios">
        <div class="home-beneficio">
          <div class="home-beneficio-icone">${icone("livro")}</div>
          <div>
            <strong>Conteúdo gratuito</strong>
            <span>Acesse os módulos sem custo.</span>
          </div>
        </div>

        <div class="home-beneficio">
          <div class="home-beneficio-icone">${icone("alvo")}</div>
          <div>
            <strong>Do iniciante ao avançado</strong>
            <span>Escolha seu nível de estudo.</span>
          </div>
        </div>

        <div class="home-beneficio">
          <div class="home-beneficio-icone">${icone("pergunta")}</div>
          <div>
            <strong>Suporte com tutores</strong>
            <span>Envie dúvidas quando precisar.</span>
          </div>
        </div>
      </div>
    </div>

    ${u.tipo !== "aluno" ? `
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
    ` : ""}

    <div class="grid grid-2" style="margin-top:22px">
      <div class="card">
        <span class="badge">${icone("foguete")} <span class="home-label-jornada">Continue sua jornada</span></span>
        <h3 style="margin-top:12px">${jornada.titulo}</h3>
        <p>${jornada.descricao}</p>
        <div class="modulo-meta">
          <span>${icone("alvo")} ${jornada.nivel}</span>
          <span>${icone("livro")} 5 módulos</span>
          <span>${icone("pergunta")} 3 níveis</span>
        </div>
        <button class="botao botao-principal" style="margin-top:18px;width:auto" onclick="continuarJornadaSugerida()">${jornada.botao} →</button>
      </div>

      <div class="card desempenho-card-moderno">
        <div class="desempenho-topo">
          <div>
            <span class="badge">${icone("trofeu")} Seu desempenho</span>
            <h3>Progresso acumulado</h3>
          </div>
          <div class="desempenho-icone">${icone("grafico")}</div>
        </div>

        <div id="contadorPontuacao" class="pontos-destaque">0</div>
        <p class="muted desempenho-texto">Pontos acumulados nas atividades concluídas.</p>
        <p class="muted">${feedback(pontos)}</p>
      </div>
    </div>

    <section class="cursos-showcase">
      <div class="showcase-topo">
        <div>
          <span class="badge">${icone("estrela")} <span class="home-label-cursos">Cursos disponíveis</span></span>
          <h3 style="margin-top:10px">Escolha uma área para evoluir</h3>
        </div>
        <button class="botao botao-secundario" onclick="abrirSeletorCursoNivelPelaHome()">Trocar curso ou nível</button>
      </div>

      <div class="showcase-grid">
        ${Object.keys(cursos).map(c => `
          <div class="showcase-card ${c === u.curso ? "ativo" : ""}" onclick="pedirTrocaCurso('${c}')">
            <div class="showcase-icon">${icone(iconesCursos[c])}</div>
            <h4>${c}</h4>
            
            <div class="showcase-meta">
              <span>5 módulos</span>
              <span>3 níveis</span>
              <span>atividades práticas</span>
            </div>
            <div class="showcase-link">${c === u.curso ? "Curso atual" : ""}</div>
          </div>
        `).join("")}
      </div>
    </section>

    ${u.tipo === "tutor" ? `
      <section class="painel-tutor-home">
        <div class="card tutor-resumo-card">
          <span class="badge" style="background:rgba(255,255,255,.18);color:white;border:1px solid rgba(255,255,255,.25)">${icone("perfil")} Área do tutor</span>
          <h3 style="margin-top:12px">Você está no perfil de tutor</h3>
          <p>Por isso, a área de enviar perguntas para tutores foi removida da sua tela inicial.</p>
          <button class="botao botao-secundario" style="margin-top:18px" onclick="mudarTela('tutores')">Abrir dúvidas dos alunos</button>
        </div>

        <div class="card">
          <span class="badge">${icone("pergunta")} Dúvidas recebidas</span>
          <h3 style="margin-top:12px">${estado.duvidas.filter(d => !d.resposta).length} pendentes</h3>
          <p class="muted">Acesse a Área do tutor para responder perguntas enviadas pelos alunos.</p>
        </div>
      </section>
    ` : `
      <section class="tutor-home-card">
        <div class="card tutor-home-info">
          <div class="tutor-home-title">
            <div class="tutor-home-icon">${icone("pergunta")}</div>
            <div>
              <span class="badge">${icone("perfil")} Área de mentoria</span>
              <h3 style="margin-top:10px">Fale com um tutor quando travar</h3>
            </div>
          </div>

          <p class="muted">Envie dúvidas sobre exercícios, módulos, conteúdos ou escolhas de estudo. Um tutor poderá responder pelo painel dele.</p>

          <div class="tutor-steps">
            <div class="tutor-step">
              <strong>1. Explique a dúvida</strong>
              <span>Conte o que você tentou fazer e onde ficou preso.</span>
            </div>
            <div class="tutor-step">
              <strong>2. Envie para análise</strong>
              <span>Sua pergunta fica salva para os tutores.</span>
            </div>
            <div class="tutor-step">
              <strong>3. Acompanhe a resposta</strong>
              <span>Use o retorno para continuar evoluindo.</span>
            </div>
          </div>
        </div>

        <div class="card tutor-home-form">
          <h3>Enviar dúvida</h3>
          <p>Seja claro e objetivo para receber uma resposta melhor.</p>

          <div class="tutor-tags">
            <span>Exercícios</span>
            <span>Módulos</span>
            <span>Conteúdo</span>
            <span>Carreira</span>
          </div>

          <div class="campo" style="margin-top:16px">
            <textarea id="duvida" placeholder="Descreva sua dúvida com detalhes. Ex: estou travado no módulo 2 e não entendi a questão sobre DOM..."></textarea>
          </div>

          <button class="botao" onclick="enviarDuvida()">Enviar para tutores</button>
        </div>
      </section>
    `}

    ${u.tipo === "aluno" ? rankingAlunosInicioHtml() : ""}
    ${u.tipo === "aluno" ? conversasDoAlunoHtml() : ""}`;
  setTimeout(() => {
    const valorAtual = pontosUsuarioAtual();
    animarPontuacaoInicio(valorAtual);
  }, 150);

}

function abrirSeletorCursoNivelPelaHome() {
  tela = "perfil";
  renderLayout();
  setTimeout(() => abrirSeletorCursoNivel(), 50);
}


function notaMediaNivel(progressoCurso) {
  if (!progressoCurso.length) return "0,0";

  const mediaPercentual = progressoCurso.reduce((soma, valor) => soma + valor, 0) / progressoCurso.length;
  const nota = mediaPercentual / 10;

  return nota.toFixed(1).replace(".", ",");
}

function proximoNivelAtual(nivelAtual) {
  const indice = niveis.indexOf(nivelAtual);
  return indice >= 0 && indice < niveis.length - 1 ? niveis[indice + 1] : null;
}

function confirmarPassarProximoNivel() {
  const curso = estado.usuarioLogado.curso;
  const nivelAtual = estado.usuarioLogado.nivel;
  const novoNivel = proximoNivelAtual(nivelAtual);

  if (!novoNivel) {
    abrirModalConfirmacao({
      icone: icone("trofeu"),
      titulo: "Curso finalizado",
      texto: "Você já concluiu o nível avançado deste curso.",
      confirmarTexto: "Entendi"
    });
    return;
  }

  abrirModalConfirmacao({
    icone: icone("alvo"),
    titulo: "Passar para o próximo nível?",
    texto: `Você concluiu todos os módulos de ${nivelAtual}. Deseja avançar para ${novoNivel}? Seu progresso anterior continuará salvo.`,
    confirmarTexto: "Sim, avançar",
    aoConfirmar: () => {
      estado.usuarioLogado.nivel = novoNivel;
      estado.mostrarProximoNivel = false;
      atualizarUsuario();
      salvar();
      renderCursos();
    }
  });
}



function quantidadeQuestoesPorNivel(nivel) {
  if (nivel === "Avançado") return 5;
  if (nivel === "Intermediário") return 8;
  return 10;
}

function minimoAcertosPorNivel(nivel) {
  if (nivel === "Avançado") return 4;
  if (nivel === "Intermediário") return 5;
  return 7;
}

function totalQuestoesNivel(nivel) {
  return quantidadeQuestoesPorNivel(nivel) * 5;
}



function textoResultadoModulo(resultado, nivel) {
  const total = quantidadeQuestoesPorNivel(nivel);
  const acertos = Math.round((Number(resultado || 0) / 100) * total);
  return `${acertos}/${total}`;
}



function cursoConcluido(curso) {
  if (!cursos[curso]) return false;

  return niveis.every(nivel => {
    const modulos = cursos[curso][nivel] || [];
    return modulos.length > 0 && modulos.every((_, i) => {
      const chave = `${estado.usuarioLogado.email}_${curso}_${nivel}_${i}`;
      return Number(estado.progresso[chave] || 0) > 0;
    });
  });
}

function certificadosUsuario() {
  return Object.keys(cursos).map(curso => ({
    curso,
    liberado: cursoConcluido(curso)
  }));
}


function nomeArquivoCertificado(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}


function escreverTextoCentralizadoAjustado(ctx, texto, x, y, fonteBase, tamanhoInicial, tamanhoMinimo, larguraMaxima, cor) {
  let tamanho = tamanhoInicial;
  ctx.fillStyle = cor;

  do {
    ctx.font = `${fonteBase} ${tamanho}px Georgia`;
    tamanho -= 2;
  } while (ctx.measureText(texto).width > larguraMaxima && tamanho >= tamanhoMinimo);

  ctx.fillText(texto, x, y);
}


function baixarCertificadoCurso(curso) {
  if (!cursoConcluido(curso)) {
    abrirModalConfirmacao({
      icone: icone("cadeado"),
      titulo: "Certificado bloqueado",
      texto: "Finalize todos os 15 módulos deste curso para liberar o certificado.",
      confirmarTexto: "Entendi"
    });
    return;
  }

  const aluno = nomeCompletoPerfil(estado.usuarioLogado);
  const data = new Date().toLocaleDateString("pt-BR");
  const canvas = document.createElement("canvas");
  const largura = 1600;
  const altura = 1100;
  canvas.width = largura;
  canvas.height = altura;

  const ctx = canvas.getContext("2d");

  // fundo
  const fundo = ctx.createLinearGradient(0, 0, largura, altura);
  fundo.addColorStop(0, "#f8fbff");
  fundo.addColorStop(0.5, "#ffffff");
  fundo.addColorStop(1, "#f3efff");
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, largura, altura);

  // borda externa
  const borda = ctx.createLinearGradient(0, 0, largura, 0);
  borda.addColorStop(0, "#1268ff");
  borda.addColorStop(1, "#8a2cff");
  ctx.lineWidth = 22;
  ctx.strokeStyle = borda;
  ctx.strokeRect(55, 55, largura - 110, altura - 110);

  // borda interna
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(18,104,255,.22)";
  ctx.strokeRect(95, 95, largura - 190, altura - 190);

  // cantos decorativos
  ctx.fillStyle = "rgba(18,104,255,.12)";
  ctx.beginPath();
  ctx.moveTo(55, 55);
  ctx.lineTo(420, 55);
  ctx.lineTo(55, 420);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(138,44,255,.13)";
  ctx.beginPath();
  ctx.moveTo(largura - 55, 55);
  ctx.lineTo(largura - 420, 55);
  ctx.lineTo(largura - 55, 420);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(18,104,255,.10)";
  ctx.beginPath();
  ctx.moveTo(55, altura - 55);
  ctx.lineTo(380, altura - 55);
  ctx.lineTo(55, altura - 380);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(138,44,255,.12)";
  ctx.beginPath();
  ctx.moveTo(largura - 55, altura - 55);
  ctx.lineTo(largura - 380, altura - 55);
  ctx.lineTo(largura - 55, altura - 380);
  ctx.closePath();
  ctx.fill();

  // logo
  ctx.fillStyle = "#1268ff";
  ctx.font = "bold 42px Arial";
  ctx.textAlign = "center";
  ctx.fillText("NextDev", largura / 2, 155);

  ctx.fillStyle = "#111827";
  ctx.font = "bold 72px Georgia";
  ctx.fillText("CERTIFICADO", largura / 2, 270);

  ctx.font = "bold 30px Georgia";
  ctx.letterSpacing = "6px";
  ctx.fillText("DE CONCLUSÃO", largura / 2, 320);

  ctx.fillStyle = "#475467";
  ctx.font = "28px Arial";
  ctx.fillText("Certificamos que", largura / 2, 405);

  // nome
  escreverTextoCentralizadoAjustado(ctx, aluno, largura / 2, 505, "italic", 72, 44, 900, "#111827");

  ctx.fillStyle = "#475467";
  ctx.font = "28px Arial";
  ctx.fillText("concluiu com sucesso o curso", largura / 2, 575);

  // curso
  const gradCurso = ctx.createLinearGradient(430, 0, 1170, 0);
  gradCurso.addColorStop(0, "#1268ff");
  gradCurso.addColorStop(1, "#8a2cff");
  ctx.fillStyle = gradCurso;
  ctx.font = "bold 52px Arial";
  ctx.fillText(curso, largura / 2, 655);

  ctx.fillStyle = "#344054";
  ctx.font = "25px Arial";
  ctx.fillText("completando todos os 15 módulos e demonstrando dedicação nos estudos.", largura / 2, 725);

  // rodapé
  ctx.fillStyle = "#475467";
  ctx.font = "22px Arial";
  ctx.textAlign = "left";
  ctx.fillText(`Data de emissão: ${data}`, 170, 920);

  ctx.textAlign = "right";
  ctx.fillText("Plataforma de Ensino NextDev", largura - 170, 920);

  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(largura - 480, 855);
  ctx.lineTo(largura - 250, 855);
  ctx.stroke();

  ctx.fillStyle = "#111827";
  ctx.font = "italic 30px Georgia";
  ctx.fillText("NextDev", largura - 250, 840);

  const link = document.createElement("a");
  link.download = `certificado-${nomeArquivoCertificado(curso)}-${nomeArquivoCertificado(aluno)}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}


function abrirCertificado(curso) {
  baixarCertificadoCurso(curso);
}


function irParaCertificados() {
  tela = "perfil";
  renderLayout();
  setTimeout(() => {
    const secao = document.getElementById("meusCertificados");
    if (secao) secao.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 120);
}
