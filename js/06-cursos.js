// Cursos

function renderCursos() {
  const u = estado.usuarioLogado;

  if (!u || u.tipo !== "aluno") {
    document.getElementById("conteudo").innerHTML = `
      <section class="cursos-forcado-aviso">
        <strong><span class="home-label-cursos">Cursos disponíveis</span> apenas para alunos</strong>
        <span>Tutores e administradores não realizam atividades avaliativas.</span>
      </section>
    `;
    return;
  }

  const curso = u.curso && cursos[u.curso] ? u.curso : Object.keys(cursos)[0];
  const nivel = u.nivel && cursos[curso][u.nivel] ? u.nivel : "Iniciante";
  u.curso = curso;
  u.nivel = nivel;

  const modulos = cursos[curso][nivel] || [];
  const quantidadeQuestoes = quantidadeQuestoesPorNivel(nivel);
  const totalQuestoes = totalQuestoesNivel(nivel);
  const progressoCurso = progressoNivel(curso, nivel);
  const concluidos = progressoCurso.filter(valor => valor > 0).length;
  const proximoModulo = progressoCurso.findIndex(valor => valor === 0);
  const media = notaMediaNivel(progressoCurso);
  const todosModulosConcluidos = progressoCurso.length > 0 && progressoCurso.every(valor => valor > 0);
  const cursoFinalizado = cursoConcluido(curso);
  const mostrarCardProximoNivel = Boolean(estado.mostrarProximoNivel) && todosModulosConcluidos && !cursoFinalizado;
  const nivelSeguinte = proximoNivelAtual(nivel);

  atualizarUsuario();
  salvar();

  document.getElementById("conteudo").innerHTML = `
<section class="cursos-forcado-hero">
      <div>
        <span class="cursos-forcado-chip">${icone("livro")} Jornada sequencial</span>
        <h2>${curso}</h2>
        <p>Nível ${nivel}. Conclua os 5 módulos para liberar o próximo nível deste curso.</p>
      </div>
      <div class="cursos-forcado-medalha">
        <strong>${concluidos}/${modulos.length}</strong>
        <span>finalizados</span>
      </div>
    </section>

    <section class="cursos-forcado-resumo">
      <div><span>Nível</span><strong>${nivel}</strong></div>
      <div><span>Pontos</span><strong>${u.pontos || 0}</strong></div>
      <div><span>Média</span><strong>${media}</strong></div>
    </section>

    ${mostrarCardProximoNivel ? `
      <section class="proximo-nivel-card">
        <div>
          <span class="badge">${icone("trofeu")} Nível concluído</span>
          <h3>${nivelSeguinte ? `Pronto para avançar para ${nivelSeguinte}` : "Você concluiu o nível avançado"}</h3>
          <p>${nivelSeguinte ? "Todos os 5 módulos foram concluídos. Você pode passar para o próximo nível quando quiser." : "Parabéns! Você concluiu todos os níveis disponíveis deste curso."}</p>
        </div>
        ${nivelSeguinte ? `<button class="botao botao-principal" onclick="confirmarPassarProximoNivel()">Passar para ${nivelSeguinte}</button>` : ""}
      </section>
    ` : ""}

    ${cursoFinalizado ? `
      <section class="certificado-final-card">
        <div>
          <span class="badge">${icone("trofeu")} Curso finalizado</span>
          <h3>Parabéns por finalizar ${curso}!</h3>
          <p>Você concluiu os 15 módulos deste curso. Seu certificado já está liberado na área de perfil.</p>
        </div>
        <button class="botao botao-principal" onclick="irParaCertificados()">Pegar certificado</button>
      </section>
    ` : ""}

    <section class="cursos-forcado-lista">
      ${modulos.map((texto, i) => {
        const resultado = progressoCurso[i] || 0;
        const finalizado = resultado > 0;
        const disponivel = !finalizado && i === proximoModulo;
        const estadoCard = finalizado ? "finalizado" : disponivel ? "disponivel" : "bloqueado";
        const rotulo = finalizado ? "Concluído" : disponivel ? "Disponível" : "Bloqueado";
        const iconeCard = finalizado ? "✓" : disponivel ? "🔓" : "🔒";
        const detalhe = finalizado
          ? `Resultado salvo: ${textoResultadoModulo(resultado, nivel)}`
          : disponivel
            ? "Clique no card para iniciar"
            : `Finalize o módulo ${i} para liberar`;

        return `
          <article class="cursos-forcado-card ${estadoCard}" ${disponivel ? `onclick="abrirAtividade(${i})"` : ""}>
            <div class="cursos-forcado-num">${finalizado ? "" : i + 1}</div>
            <div class="cursos-forcado-info">
              <div class="cursos-forcado-topline">
                <span>${iconeCard} ${rotulo}</span>
              </div>
              <h3>Módulo ${i + 1}</h3>
              <p>${texto}</p>
              <div class="cursos-forcado-tags">
                <span>${quantidadeQuestoes} questões</span>
                <span>Sem limite de tempo</span>
                <span>${nivel}</span>
              </div>
              <div class="cursos-forcado-barra"><i style="width:${resultado}%"></i></div>
              <b>${detalhe}</b>
            </div>
            <div class="cursos-forcado-icone">${iconeCard}</div>
          </article>
        `;
      }).join("")}
    </section>
  `;

}

function montarPerguntasModulo(curso, nivel, modulo) {
  const banco = {
    "Engenharia de Software": [
      {
        enunciado: "Qual é o principal objetivo da engenharia de software?",
        alternativas: [
          "Criar sistemas organizados, testáveis, úteis e fáceis de manter.",
          "Programar rapidamente sem documentar decisões.",
          "Focar apenas na aparência visual do sistema.",
          "Evitar testes para acelerar a entrega."
        ]
      },
      {
        enunciado: "O que representa um requisito funcional?",
        alternativas: [
          "Uma ação ou serviço que o sistema deve realizar.",
          "A cor principal usada na interface.",
          "O nome da equipe responsável pelo projeto.",
          "A quantidade de computadores do laboratório."
        ]
      },
      {
        enunciado: "Por que a prototipação ajuda no desenvolvimento?",
        alternativas: [
          "Porque permite validar ideias antes da implementação completa.",
          "Porque substitui totalmente os testes finais.",
          "Porque elimina a necessidade de ouvir usuários.",
          "Porque impede mudanças no projeto."
        ]
      },
      {
        enunciado: "Qual prática melhora a qualidade do código?",
        alternativas: [
          "Revisar, testar e organizar o código em partes compreensíveis.",
          "Colocar todo o sistema em uma única função.",
          "Evitar comentários úteis e nomes claros.",
          "Copiar trechos sem entender o funcionamento."
        ]
      },
      {
        enunciado: "O que é manutenção de software?",
        alternativas: [
          "Correção, melhoria e adaptação do sistema após sua entrega.",
          "Apagar o projeto depois de pronto.",
          "Trocar apenas o logotipo da aplicação.",
          "Remover todos os testes do sistema."
        ]
      },
      {
        enunciado: "Qual item pertence a uma boa documentação?",
        alternativas: [
          "Descrição de funcionalidades, regras e decisões importantes.",
          "Apenas imagens decorativas sem explicação.",
          "Senhas dos usuários do sistema.",
          "Arquivos duplicados sem organização."
        ]
      },
      {
        enunciado: "Qual é a função dos testes?",
        alternativas: [
          "Verificar se o sistema funciona como esperado.",
          "Substituir a necessidade de requisitos.",
          "Criar novas telas automaticamente.",
          "Definir o nome dos usuários."
        ]
      },
      {
        enunciado: "O que significa versionar um projeto?",
        alternativas: [
          "Controlar alterações no código ao longo do tempo.",
          "Excluir versões antigas sem registro.",
          "Salvar tudo apenas na memória do navegador.",
          "Impedir que outras pessoas revisem o código."
        ]
      },
      {
        enunciado: "Qual é uma vantagem de dividir o sistema em módulos?",
        alternativas: [
          "Facilitar manutenção, testes e entendimento.",
          "Deixar o código mais repetido.",
          "Impedir reaproveitamento de partes do sistema.",
          "Misturar todas as responsabilidades."
        ]
      },
      {
        enunciado: "O que uma história de usuário descreve?",
        alternativas: [
          "Uma necessidade do usuário em linguagem simples.",
          "A senha do administrador.",
          "A cor de fundo obrigatória do sistema.",
          "O número de linhas do CSS."
        ]
      },
      {
        enunciado: "Por que critérios de aceite são importantes?",
        alternativas: [
          "Porque ajudam a confirmar se a funcionalidade foi entregue corretamente.",
          "Porque substituem a implementação.",
          "Porque impedem qualquer teste manual.",
          "Porque servem apenas para decorar o documento."
        ]
      },
      {
        enunciado: "Qual atitude combina com melhoria contínua?",
        alternativas: [
          "Analisar feedbacks e ajustar o sistema com cuidado.",
          "Ignorar erros relatados por usuários.",
          "Nunca atualizar funcionalidades.",
          "Remover recursos sem avaliar impacto."
        ]
      }
    ],
    "Modelagem de Banco de Dados": [
      {
        enunciado: "O que é uma entidade em banco de dados?",
        alternativas: [
          "Um objeto ou conceito sobre o qual serão armazenadas informações.",
          "Um botão usado para abrir uma tela.",
          "Uma cor aplicada no layout.",
          "Um arquivo de imagem do sistema."
        ]
      },
      {
        enunciado: "Qual é a função de uma chave primária?",
        alternativas: [
          "Identificar de forma única cada registro de uma tabela.",
          "Definir o tamanho da fonte do sistema.",
          "Apagar registros duplicados automaticamente.",
          "Guardar a senha do banco sem segurança."
        ]
      },
      {
        enunciado: "O que uma chave estrangeira representa?",
        alternativas: [
          "Uma ligação entre tabelas relacionadas.",
          "Um campo usado apenas para imagens.",
          "Um comando para fechar o navegador.",
          "Uma tabela que não possui dados."
        ]
      },
      {
        enunciado: "Qual é o objetivo da normalização?",
        alternativas: [
          "Reduzir redundância e melhorar a organização dos dados.",
          "Duplicar informações em todas as tabelas.",
          "Remover todos os relacionamentos.",
          "Transformar dados em imagens."
        ]
      },
      {
        enunciado: "O que significa cardinalidade?",
        alternativas: [
          "A quantidade de ocorrências possíveis entre entidades relacionadas.",
          "A senha usada pelo administrador.",
          "O nome visual de uma página HTML.",
          "A largura do monitor do usuário."
        ]
      },
      {
        enunciado: "Para que serve o SQL?",
        alternativas: [
          "Consultar, inserir, alterar e excluir dados em bancos relacionais.",
          "Estilizar botões com animação.",
          "Desenhar protótipos no navegador.",
          "Criar senhas automaticamente."
        ]
      },
      {
        enunciado: "Qual comando SQL costuma buscar dados?",
        alternativas: [
          "SELECT",
          "PAINT",
          "DRAW",
          "STYLE"
        ]
      },
      {
        enunciado: "Por que índices podem melhorar consultas?",
        alternativas: [
          "Porque ajudam o banco a localizar dados com mais rapidez.",
          "Porque aumentam o tamanho das imagens.",
          "Porque impedem qualquer filtro.",
          "Porque removem a necessidade de tabelas."
        ]
      },
      {
        enunciado: "O que é integridade referencial?",
        alternativas: [
          "Garantia de consistência entre registros relacionados.",
          "A escolha da fonte do site.",
          "Uma técnica para esconder dados do usuário.",
          "Um atalho para criar telas."
        ]
      },
      {
        enunciado: "O que é uma tabela associativa?",
        alternativas: [
          "Uma tabela usada para representar relacionamentos muitos-para-muitos.",
          "Uma tabela sem campos.",
          "Um botão para acessar o perfil.",
          "Um tipo de imagem do banco."
        ]
      },
      {
        enunciado: "Qual é uma boa prática ao modelar dados?",
        alternativas: [
          "Definir entidades, atributos e relacionamentos com clareza.",
          "Misturar dados sem regras.",
          "Usar nomes aleatórios para todos os campos.",
          "Evitar chaves primárias."
        ]
      },
      {
        enunciado: "O que uma transação busca garantir?",
        alternativas: [
          "Que operações importantes sejam concluídas com consistência.",
          "Que a tela fique mais colorida.",
          "Que não exista validação de dados.",
          "Que usuários não possam consultar informações."
        ]
      }
    ],
    "Desenvolvimento Web": [
      {
        enunciado: "Qual é o papel do HTML?",
        alternativas: [
          "Estruturar o conteúdo de uma página web.",
          "Executar consultas SQL no banco.",
          "Criar ponteiros de memória.",
          "Substituir todos os estilos do CSS."
        ]
      },
      {
        enunciado: "Qual é o papel do CSS?",
        alternativas: [
          "Definir aparência, layout e responsividade da página.",
          "Salvar usuários no banco físico.",
          "Compilar código em linguagem C.",
          "Criar requisitos funcionais sozinho."
        ]
      },
      {
        enunciado: "O que o JavaScript permite fazer?",
        alternativas: [
          "Adicionar interatividade e manipular elementos da página.",
          "Trocar a placa de vídeo do usuário.",
          "Criar tabelas relacionais automaticamente.",
          "Substituir o navegador."
        ]
      },
      {
        enunciado: "O que é responsividade?",
        alternativas: [
          "Adaptação do layout a diferentes tamanhos de tela.",
          "Remoção de todos os textos da página.",
          "Uso obrigatório de apenas uma cor.",
          "Criação de senhas automáticas."
        ]
      },
      {
        enunciado: "Para que serve o DOM?",
        alternativas: [
          "Representar a estrutura da página para ser manipulada por scripts.",
          "Guardar dados em uma tabela SQL.",
          "Compilar programas em C.",
          "Definir o processo Scrum."
        ]
      },
      {
        enunciado: "Qual é uma boa prática de acessibilidade?",
        alternativas: [
          "Usar textos claros, contraste adequado e estrutura semântica.",
          "Remover rótulos dos campos.",
          "Usar botões sem indicação visual.",
          "Impedir navegação por teclado."
        ]
      },
      {
        enunciado: "O que o localStorage permite?",
        alternativas: [
          "Salvar dados no navegador do usuário.",
          "Enviar dados automaticamente para qualquer servidor.",
          "Substituir HTML e CSS.",
          "Criar imagens vetoriais."
        ]
      },
      {
        enunciado: "Por que usar feedback visual em botões?",
        alternativas: [
          "Para o usuário perceber que a ação foi reconhecida.",
          "Para esconder erros do sistema.",
          "Para impedir cliques.",
          "Para remover a usabilidade."
        ]
      },
      {
        enunciado: "O que é uma media query?",
        alternativas: [
          "Uma regra CSS usada para adaptar estilos a condições de tela.",
          "Uma consulta de banco obrigatória.",
          "Um comando para cadastrar tutor.",
          "Uma função exclusiva da linguagem C."
        ]
      },
      {
        enunciado: "Qual é a função de um formulário?",
        alternativas: [
          "Coletar dados inseridos pelo usuário.",
          "Alterar automaticamente o hardware.",
          "Substituir o menu de navegação.",
          "Criar um banco físico."
        ]
      },
      {
        enunciado: "Por que organizar arquivos web?",
        alternativas: [
          "Para facilitar manutenção, leitura e evolução do projeto.",
          "Para deixar tudo em um único bloco confuso.",
          "Para impedir reaproveitamento.",
          "Para apagar estilos."
        ]
      },
      {
        enunciado: "O que melhora a experiência do usuário?",
        alternativas: [
          "Interface clara, legível, responsiva e com boas mensagens.",
          "Textos pequenos e botões confusos.",
          "Falta de confirmação em ações críticas.",
          "Navegação escondida."
        ]
      }
    ],
    "Programação C": [
      {
        enunciado: "O que é uma variável em C?",
        alternativas: [
          "Um espaço nomeado para armazenar um valor na memória.",
          "Uma imagem exibida no navegador.",
          "Uma tabela de banco relacional.",
          "Um botão de menu."
        ]
      },
      {
        enunciado: "Para que serve uma estrutura condicional?",
        alternativas: [
          "Executar decisões diferentes conforme uma condição.",
          "Alterar a cor de todos os cards.",
          "Criar usuários automaticamente.",
          "Substituir funções."
        ]
      },
      {
        enunciado: "Qual é a função de um laço de repetição?",
        alternativas: [
          "Executar um bloco de código várias vezes.",
          "Guardar imagens no banco.",
          "Criar um layout responsivo.",
          "Substituir uma variável."
        ]
      },
      {
        enunciado: "Por que usar funções em C?",
        alternativas: [
          "Para organizar, reutilizar e dividir responsabilidades do código.",
          "Para deixar tudo no main sem organização.",
          "Para evitar qualquer reaproveitamento.",
          "Para impedir testes."
        ]
      },
      {
        enunciado: "O que é um vetor?",
        alternativas: [
          "Uma estrutura que armazena vários valores do mesmo tipo.",
          "Um botão de confirmação.",
          "Uma tabela visual do HTML.",
          "Um campo de senha."
        ]
      },
      {
        enunciado: "O que é uma string em C?",
        alternativas: [
          "Uma sequência de caracteres.",
          "Uma chave estrangeira.",
          "Uma regra CSS.",
          "Um diagrama de requisitos."
        ]
      },
      {
        enunciado: "Qual é o papel de um ponteiro?",
        alternativas: [
          "Armazenar o endereço de memória de outra variável.",
          "Aplicar sombra em um card.",
          "Criar animações em CSS.",
          "Excluir registros do banco."
        ]
      },
      {
        enunciado: "Para que serve manipulação de arquivos?",
        alternativas: [
          "Salvar e ler informações fora da execução do programa.",
          "Alterar automaticamente o navegador.",
          "Criar protótipos visuais.",
          "Substituir variáveis."
        ]
      },
      {
        enunciado: "O que uma struct permite?",
        alternativas: [
          "Agrupar dados relacionados em um novo tipo.",
          "Estilizar uma página web.",
          "Criar uma senha criptografada automaticamente.",
          "Enviar e-mails."
        ]
      },
      {
        enunciado: "Qual cuidado é importante com alocação dinâmica?",
        alternativas: [
          "Liberar memória quando ela não for mais necessária.",
          "Nunca verificar ponteiros.",
          "Ignorar erros de alocação.",
          "Usar memória sem controle."
        ]
      },
      {
        enunciado: "O que é modularização em C?",
        alternativas: [
          "Separar o programa em arquivos e funções bem organizados.",
          "Misturar todas as responsabilidades.",
          "Esconder todos os nomes de variáveis.",
          "Remover cabeçalhos."
        ]
      },
      {
        enunciado: "Qual prática ajuda a evitar erros em C?",
        alternativas: [
          "Validar entradas, revisar limites e testar funções.",
          "Acessar posições inválidas de vetor.",
          "Ignorar avisos do compilador.",
          "Usar ponteiros sem inicializar."
        ]
      }
    ]
  };

  const lista = banco[curso] || banco["Desenvolvimento Web"];

  return perguntasBase.slice(0, quantidadeQuestoesPorNivel(nivel)).map((p, i) => {
    const item = lista[i % lista.length];
    return {
      enunciado: `${item.enunciado} (${curso} - ${nivel} - Módulo ${modulo + 1})`,
      alternativas: item.alternativas,
      correta: 0
    };
  });
}

function abrirAtividade(modulo) {
  atividadeEmAndamento = true;
  document.body.classList.remove("modal-resultado-aberto");
  const modalResultado = document.getElementById("resultadoModalGlobal");
  if (modalResultado) modalResultado.innerHTML = "";
  const u = estado.usuarioLogado;

  if (u.tipo !== "aluno") {
    abrirModalConfirmacao({
      icone: icone("alerta"),
      titulo: "Acesso restrito",
      texto: "Atividades avaliativas são exclusivas para alunos. Tutores e administradores não podem realizar provas.",
      confirmarTexto: "Entendi",
      aoConfirmar: () => mudarTela(u.tipo === "tutor" ? "tutores" : "admin")
    });
    return;
  }

  const curso = u.curso && cursos[u.curso] ? u.curso : Object.keys(cursos)[0];
  const nivel = u.nivel && cursos[curso][u.nivel] ? u.nivel : "Iniciante";
  const progressoCurso = progressoNivel(curso, nivel);
  const proximoModulo = progressoCurso.findIndex(valor => valor === 0);
  const resultadoSalvo = progressoCurso[modulo] || 0;

  if (resultadoSalvo > 0) {
    abrirModalConfirmacao({
      icone: icone("check"),
      titulo: "Módulo já finalizado",
      texto: `Este módulo já foi concluído e seu resultado salvo foi ${Math.round(resultadoSalvo)}%. Para preservar o histórico, ele não pode ser refeito.`,
      confirmarTexto: "Ver módulos",
      aoConfirmar: () => mudarTela("cursos")
    });
    return;
  }

  if (modulo !== proximoModulo) {
    abrirModalConfirmacao({
      icone: icone("cadeado"),
      titulo: "Módulo bloqueado",
      texto: "Você precisa finalizar os módulos anteriores para liberar esta atividade.",
      confirmarTexto: "Entendi",
      aoConfirmar: () => mudarTela("cursos")
    });
    return;
  }

  const perguntas = montarPerguntasModulo(curso, nivel, modulo);

  window.respostasTemp = new Array(perguntas.length).fill(null);
  window.perguntasTemp = perguntas;
  window.quizCursoTemp = curso;
  window.quizNivelTemp = nivel;

  document.getElementById("conteudo").innerHTML = `
    <div class="card">
      <div class="quiz-topo">
        <div>
          <span class="badge">${icone("pergunta")} Atividade avaliativa</span>
          <h2>Módulo ${modulo + 1}</h2>
          <p class="muted">${curso} • ${nivel}</p>
        </div>
        <button class="botao botao-secundario" onclick="sairDaAtividadeComConfirmacao('cursos')">Voltar</button>
      </div>

      <p class="muted" style="margin-bottom:18px">
        Selecione uma resposta em cada questão. O sistema só exibirá seu desempenho quando você finalizar.
      </p>

      <div class="quiz-container">
        ${perguntas.map((q, qi) => `
          <div class="questao" ${qi === 0 ? 'id="questaoInicio"' : ""}>
            <strong>${qi + 1}. ${q.enunciado}</strong>
            <div class="alternativas">
              ${q.alternativas.map((a, ai) => `
                <button onclick="selecionarResposta(${qi}, ${ai}, this)">
                  ${String.fromCharCode(65 + ai)}. ${a}
                </button>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>

      <button class="botao botao-principal" style="margin-top:24px"
        onclick="finalizarQuiz(${modulo})">
        Finalizar atividade
      </button>

      <div id="resultado"></div>
    </div>`;

  setTimeout(() => {
    const primeiraQuestao = document.getElementById("questaoInicio");
    if (primeiraQuestao) {
      primeiraQuestao.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, 80);
}

function selecionarResposta(qIndex, aIndex, el) {
  window.respostasTemp[qIndex] = aIndex;
  const botoes = el.parentElement.querySelectorAll("button");
  botoes.forEach(botao => botao.classList.remove("selecionada"));
  el.classList.add("selecionada");
}

function finalizarQuiz(modulo) {
  const perguntas = window.perguntasTemp || [];
  const faltando = window.respostasTemp.filter(resposta => resposta === null).length;

  if (faltando > 0) {
    alert(`Responda todas as questões antes de finalizar. Faltam ${faltando}.`);
    return;
  }

  abrirModalConfirmacao({
    icone: icone("pergunta"),
    titulo: "Finalizar atividade?",
    texto: "Tem certeza que deseja finalizar a prova? Depois disso, o sistema calculará seu resultado final.",
    confirmarTexto: "Sim, finalizar",
    aoConfirmar: () => calcularResultadoQuiz(modulo)
  });
}

function fecharResultadoFinal() {
  const resultado = document.getElementById("resultado");
  if (resultado) resultado.innerHTML = "";
}

function mostrarRevisaoAtividade() {
  const perguntas = (window.perguntasTemp || []).slice(0, quantidadeQuestoesPorNivel(window.quizNivelTemp || estado.usuarioLogado.nivel));
  const respostas = window.respostasTemp || [];
  const resultado = document.getElementById("resultadoModalGlobal");

  if (!resultado) return;

  resultado.innerHTML = `
    <div class="resultado-overlay revisao-overlay revisao-atividade-overlay">
      <div class="revisao-atividade-modal" id="revisaoAtividadeModal">
        <div class="quiz-topo revisao-atividade-topo">
          <div>
            <span class="badge">${icone("livro")} Revisão da atividade</span>
            <h2>Atividade finalizada</h2>
            <p class="muted">As alternativas marcadas aparecem em verde quando você acertou e em vermelho quando você errou.</p>
          </div>
          <button class="botao botao-secundario" onclick="restaurarResultadoFinal()">Voltar ao resultado</button>
        </div>

        <div class="quiz-container revisao-quiz-container">
          ${perguntas.map((q, qi) => {
            const respostaAluno = respostas[qi];
            const acertou = respostaAluno === q.correta;

            return `
              <div class="questao revisao-questao ${acertou ? "questao-certa" : "questao-errada"}" id="revisaoQuestao${qi + 1}">
                <div class="revisao-status-linha">
                  <strong>${qi + 1}. ${q.enunciado}</strong>
                  <span>${acertou ? "Você acertou" : "Você errou"}</span>
                </div>

                <div class="alternativas revisao-alternativas">
                  ${q.alternativas.map((alternativa, ai) => {
                    const marcada = respostaAluno === ai;
                    const classe = marcada
                      ? (acertou ? "alternativa-certa" : "alternativa-errada")
                      : "alternativa-neutra";

                    return `
                      <button class="${classe}" disabled>
                        ${String.fromCharCode(65 + ai)}. ${alternativa}
                      </button>
                    `;
                  }).join("")}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    </div>
  `;

  setTimeout(() => {
    const overlay = document.querySelector(".revisao-atividade-overlay");
    const modal = document.getElementById("revisaoAtividadeModal");
    const primeiraQuestao = document.getElementById("revisaoQuestao1");

    if (overlay) overlay.scrollTop = 0;
    if (modal) modal.scrollTop = 0;
    if (primeiraQuestao) primeiraQuestao.scrollIntoView({ block: "start", inline: "nearest" });
  }, 80);
}


function restaurarResultadoFinal() {
  if (typeof window.ultimoResultadoTemp === "function") {
    window.ultimoResultadoTemp();
  }
}

function esconderRevisaoAtividade() {
  const container = document.getElementById("revisaoAtividade");
  if (container) container.innerHTML = "";
}


function calcularResultadoQuiz(modulo) {
  atividadeEmAndamento = false;
  const perguntas = window.perguntasTemp || [];
  let acertos = 0;

  perguntas.forEach((q, i) => {
    if (window.respostasTemp[i] === q.correta) {
      acertos++;
    }
  });

  const nivelQuiz = window.quizNivelTemp || estado.usuarioLogado.nivel;
  const minimoAcertos = minimoAcertosPorNivel(nivelQuiz);
  const aprovado = acertos >= minimoAcertos;
  const porcentagem = Math.round((acertos / perguntas.length) * 100);
  const pontosGanhos = aprovado ? acertos * 10 : 0;
  const chave = chaveModuloNivel(window.quizCursoTemp || estado.usuarioLogado.curso, window.quizNivelTemp || estado.usuarioLogado.nivel, modulo);

  if (aprovado) {
    estado.usuarioLogado.pontos = (estado.usuarioLogado.pontos || 0) + pontosGanhos;
    estado.progresso[chave] = porcentagem;

    const cursoAtualQuiz = window.quizCursoTemp || estado.usuarioLogado.curso;
    const nivelAtualQuiz = window.quizNivelTemp || estado.usuarioLogado.nivel;
    const progressoAtualizado = progressoNivel(cursoAtualQuiz, nivelAtualQuiz);

    estado.mostrarProximoNivel = progressoAtualizado.length > 0 && progressoAtualizado.every(valor => valor > 0);

    atualizarUsuario();
    salvar();
  }

  const mensagem = aprovado
    ? "Excelente! Você atingiu a pontuação mínima e liberou o próximo módulo."
    : `Você precisa acertar pelo menos ${minimoAcertos} questões para concluir este módulo. Revise a atividade e tente novamente.`;

  const textoBotaoPrincipal = aprovado ? "Voltar para cursos" : "Repetir módulo";
  const acaoBotaoPrincipal = aprovado ? "mudarTela('cursos')" : `abrirAtividade(${modulo})`;

  window.ultimoResultadoTemp = function() {
    let resultado = document.getElementById("resultadoModalGlobal");
    if (!resultado) {
      resultado = document.createElement("div");
      resultado.id = "resultadoModalGlobal";
      document.body.appendChild(resultado);
    }

    document.body.classList.add("modal-resultado-aberto");

    resultado.innerHTML = `
    <div class="resultado-overlay">
      <div class="resultado-modal">
        <div class="resultado-icone">
          ${aprovado ? icone("trofeu") : icone("alerta")}
        </div>

        <span class="badge">${aprovado ? icone("check") : icone("alerta")} ${aprovado ? "Atividade concluída" : "Módulo não concluído"}</span>
        <h3>Resultado final</h3>

        <div class="resultado-nota">
          <strong>${porcentagem}%</strong>
          <span>${acertos}/${perguntas.length} acertos</span>
        </div>

        <div class="resultado-grid">
          <div>
            <span>Situação</span>
            <strong>${aprovado ? "Aprovado" : "Repetir"}</strong>
          </div>
          <div>
            <span>Pontos ganhos</span>
            <strong>${aprovado ? `+${pontosGanhos}` : "+0"}</strong>
          </div>
        </div>

        <p class="resultado-mensagem">${mensagem}</p>

        <div class="resultado-acoes">
          <button class="botao botao-principal" onclick="${acaoBotaoPrincipal}">${textoBotaoPrincipal}</button>
          <button class="botao botao-secundario" onclick="mostrarRevisaoAtividade()">Ver atividade</button>
        </div>
      </div>
    </div>
  `;
  };

  window.ultimoResultadoTemp();
}


function enviarDuvida() {
  if (estado.usuarioLogado.tipo !== "aluno") {
    abrirModalConfirmacao({
      icone: icone("alerta"),
      titulo: "Função exclusiva para alunos",
      texto: "Apenas alunos podem enviar dúvidas para tutores.",
      confirmarTexto: "Entendi",
      aoConfirmar: () => mudarTela("inicio")
    });
    return;
  }

  const texto = document.getElementById("duvida").value.trim();
  if (!texto) return alert("Digite sua dúvida.");

  estado.duvidas.push({
    aluno: nomeExibicao(estado.usuarioLogado),
    email: estado.usuarioLogado.email,
    curso: estado.usuarioLogado.curso,
    pergunta: texto,
    resposta: "",
    tutorEmail: "",
    tutorNome: "",
    status: "aberta",
    data: new Date().toLocaleString("pt-BR"),
    mensagens: [
      {
        autorTipo: "aluno",
        autorNome: nomeExibicao(estado.usuarioLogado),
        texto,
        data: new Date().toLocaleString("pt-BR")
      }
    ]
  });

  salvar();

  abrirModalConfirmacao({
    icone: icone("check"),
    titulo: "Dúvida enviada",
    texto: "Sua pergunta foi enviada para os tutores. Quando um tutor responder, a conversa aparecerá na sua tela inicial.",
    confirmarTexto: "Entendi",
    aoConfirmar: () => renderInicio()
  });
}

