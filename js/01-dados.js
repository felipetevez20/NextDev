// Dados

const cursos = {
  "Engenharia de Software": {
    "Iniciante": [
      "Fundamentos de engenharia de software, requisitos, documentação e ciclo de vida.",
      "Modelos de processo, papéis da equipe, Scrum, Kanban e organização de tarefas.",
      "Prototipação, validação com usuários e levantamento de necessidades.",
      "Testes básicos, qualidade, versionamento e manutenção inicial.",
      "Projeto integrador: planejamento de um sistema acadêmico simples."
    ],
    "Intermediário": [
      "Análise de requisitos com casos de uso, histórias de usuário e critérios de aceite.",
      "Arquitetura em camadas, separação de responsabilidades e padrões de projeto básicos.",
      "Testes unitários, testes de integração, cobertura e automação de qualidade.",
      "Gestão de configuração, Git Flow, integração contínua e revisão de código.",
      "Projeto intermediário: especificação e arquitetura de um sistema completo."
    ],
    "Avançado": [
      "Arquitetura escalável, microsserviços, APIs, mensageria e observabilidade.",
      "Design orientado a domínio, decisões arquiteturais e documentação técnica avançada.",
      "Qualidade em larga escala, testes automatizados, pipelines e entrega contínua.",
      "Segurança, performance, disponibilidade e manutenção evolutiva.",
      "Projeto avançado: desenho técnico de uma solução corporativa."
    ]
  },
  "Modelagem de Banco de Dados": {
    "Iniciante": [
      "Conceitos de dados, informação, entidades, atributos e relacionamentos.",
      "Modelo entidade-relacionamento, cardinalidade e regras de negócio.",
      "Modelo relacional, tabelas, chaves primárias e chaves estrangeiras.",
      "SQL básico: consultas, filtros, ordenação e comandos iniciais.",
      "Projeto inicial: banco de dados para cadastro acadêmico."
    ],
    "Intermediário": [
      "Normalização, dependências funcionais e redução de redundância.",
      "Relacionamentos complexos, tabelas associativas e integridade referencial.",
      "Consultas SQL com joins, agrupamentos, funções e subconsultas.",
      "Views, índices, transações e noções de desempenho.",
      "Projeto intermediário: modelagem completa com consultas analíticas."
    ],
    "Avançado": [
      "Modelagem física, particionamento, estratégias de indexação e otimização.",
      "Procedures, triggers, controle transacional e concorrência.",
      "Modelagem para BI, data warehouse, fatos, dimensões e ETL conceitual.",
      "NoSQL, bancos documentais, chave-valor e critérios de escolha.",
      "Projeto avançado: arquitetura de dados para sistema escalável."
    ]
  },
  "Desenvolvimento Web": {
    "Iniciante": [
      "HTML semântico, estrutura de páginas e acessibilidade inicial.",
      "CSS, responsividade, flexbox, grid e boas práticas visuais.",
      "JavaScript básico, eventos, DOM e manipulação de elementos.",
      "Formulários, validações simples e armazenamento local.",
      "Projeto inicial: página web responsiva com navegação."
    ],
    "Intermediário": [
      "Componentização visual, organização de arquivos e padrões de interface.",
      "JavaScript intermediário, estado da aplicação e renderização dinâmica.",
      "Consumo de dados simulados, filtros, buscas e persistência local.",
      "Usabilidade, feedback visual, modais e prevenção de erros.",
      "Projeto intermediário: aplicação web acadêmica com múltiplas telas."
    ],
    "Avançado": [
      "Arquitetura front-end, roteamento, performance e carregamento otimizado.",
      "Acessibilidade avançada, design system e consistência visual.",
      "Integração com APIs, autenticação conceitual e tratamento de erros.",
      "Testes de interface, revisão de qualidade e métricas de uso.",
      "Projeto avançado: plataforma web completa e escalável."
    ]
  },
  "Programação C": {
    "Iniciante": [
      "Sintaxe básica, variáveis, operadores, entrada e saída.",
      "Condições, laços de repetição e organização do raciocínio lógico.",
      "Funções, parâmetros, retorno e modularização inicial.",
      "Vetores, strings e manipulação básica de dados.",
      "Projeto inicial: programa em C com menu e operações simples."
    ],
    "Intermediário": [
      "Matrizes, structs e organização de registros.",
      "Manipulação de arquivos, leitura, escrita e persistência em texto.",
      "Ponteiros, passagem por referência e alocação básica.",
      "Modularização com arquivos .h e .c, compilação e organização do projeto.",
      "Projeto intermediário: sistema em C com arquivos e cadastros."
    ],
    "Avançado": [
      "Alocação dinâmica, listas encadeadas, pilhas e filas.",
      "Algoritmos de busca, ordenação e análise de complexidade.",
      "Tratamento robusto de erros, validação e segurança de memória.",
      "Integração com bibliotecas, DLLs e comunicação com outras linguagens.",
      "Projeto avançado: backend em C integrado a uma interface externa."
    ]
  }
};

const niveis = ["Iniciante", "Intermediário", "Avançado"];

const icones = {
  lupa: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  livroLogo: '<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true"><path d="M31.2 19.2c-5.7-3.5-12.8-4.2-19.6-1.9-1.6.5-2.6 2-2.6 3.7v27.2c0 2.6 2.5 4.5 5 3.7 5.7-1.8 11.5-1.2 16.2 1.8 1.1.7 2.5.7 3.6 0 4.7-3 10.5-3.6 16.2-1.8 2.5.8 5-1.1 5-3.7V21c0-1.7-1-3.2-2.6-3.7-6.8-2.3-13.9-1.6-19.6 1.9-.5.3-1.1.3-1.6 0Zm5.2 5.1c3.9-2 8.6-2.5 13.3-1.4v5.6c-4.6-1-9.3-.6-13.3 1.2v-5.4Zm0 10.3c3.9-2 8.6-2.5 13.3-1.4v5.6c-4.6-1-9.3-.6-13.3 1.2v-5.4Zm0 10.3c3.9-2 8.6-2.5 13.3-1.4v4.2c-4.6-1-9.3-.6-13.3 1.2v-4Z"/></svg>',
  estrela: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9L12 3Z"/></svg>',
  casa: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></svg>',
  livro: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M4 5.5A2.5 2.5 0 0 0 6.5 8H20"/></svg>',
  perfil: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/></svg>',
  engrenagem: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1A2 2 0 1 1 4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1A2 2 0 1 1 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 .9-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1A2 2 0 1 1 19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5.9h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
  banco: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><ellipse cx="12" cy="5" rx="7" ry="3"/><path d="M5 5v6c0 1.7 3.1 3 7 3s7-1.3 7-3V5"/><path d="M5 11v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/></svg>',
  web: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.3 2.4 3.5 5.4 3.5 9S14.3 18.6 12 21c-2.3-2.4-3.5-5.4-3.5-9S9.7 5.4 12 3Z"/></svg>',
  codigo: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m8 9-4 3 4 3"/><path d="m16 9 4 3-4 3"/><path d="m14 4-4 16"/></svg>',
  puzzle: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 3h6v5h2a3 3 0 1 1 0 6h-2v7H9v-5H7a3 3 0 1 1 0-6h2V3Z"/></svg>',
  trofeu: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4v2a4 4 0 0 0 4 4"/><path d="M16 6h4v2a4 4 0 0 1-4 4"/><path d="M12 13v5"/><path d="M8 21h8"/><path d="M9 18h6"/></svg>',
  grafico: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 19V5"/><path d="M4 19h16"/><path d="m7 15 4-4 3 3 5-7"/></svg>',
  check: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m5 12 4 4L19 6"/></svg>',
  alvo: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>',
  relogio: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  pergunta: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9.5 9a3 3 0 1 1 5 2.2c-1.5 1-2.5 1.8-2.5 3.3"/><path d="M12 18h.01"/><circle cx="12" cy="12" r="9"/></svg>',
  cadeado: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
  cadeadoAberto: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.5-1.9"/></svg>',
  sair: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10 17 15 12l-5-5"/><path d="M15 12H3"/><path d="M21 3v18h-7"/></svg>',
  chave: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="7.5" cy="14.5" r="3.5"/><path d="M10 12 21 1"/><path d="m16 6 2 2"/><path d="m14 8 2 2"/></svg>',
  camera: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 8h4l2-3h4l2 3h4v12H4V8Z"/><circle cx="12" cy="14" r="4"/></svg>',
  alerta: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5"/><path d="M12 17h.01"/></svg>',
  foguete: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M14 4c3.5.5 5.5 2.5 6 6l-6 6-6-6 6-6Z"/><path d="M9 15 5 19"/><path d="M15 9h.01"/><path d="M7 13 4 14l1-4 3-3"/><path d="M11 17l-1 3 4-1 3-3"/></svg>',
  usuario: '<svg class="icone-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/></svg>'
};

function icone(nome) {
  return icones[nome] || "";
}

const perguntasBase = [
  "Qual conceito está mais relacionado ao conteúdo apresentado neste módulo?",
  "Qual alternativa representa uma boa prática para este tema?",
  "O que deve ser priorizado durante o estudo deste módulo?",
  "Qual situação demonstra aplicação correta do conteúdo?",
  "Qual erro deve ser evitado nesse assunto?",
  "Qual item ajuda a melhorar a qualidade do projeto?",
  "Como o estudante pode validar melhor o aprendizado?",
  "Qual alternativa combina melhor com o nível escolhido?",
  "O que indica evolução no domínio deste conteúdo?",
  "Qual recurso pode apoiar a resolução de problemas?"
];

let estado = JSON.parse(localStorage.getItem("nextdev_estado")) || {
  usuarios: [
    { nome: "Admin", email: "admin@nextdev.com", senha: "123456", tipo: "admin", pontos: 0 },
    { nome: "Tutor", email: "tutor@nextdev.com", senha: "123456", tipo: "tutor", pontos: 0 }
  ],
  usuarioLogado: null,
  duvidas: [],
  progresso: {}
};

let tela = "inicio";
