// Base

function salvar() {
  localStorage.setItem("nextdev_estado", JSON.stringify(estado));
}

function normalizarDuvidas() {
  estado.duvidas = (estado.duvidas || []).map((duvida) => {
    if (duvida.mensagens) return duvida;

    return {
      ...duvida,
      tutorEmail: duvida.tutorEmail || "",
      tutorNome: duvida.tutorNome || "",
      status: duvida.resposta ? "respondida" : "aberta",
      mensagens: [
        {
          autorTipo: "aluno",
          autorNome: duvida.aluno || "Aluno",
          texto: duvida.pergunta || "",
          data: duvida.data || new Date().toLocaleString("pt-BR")
        },
        ...(duvida.resposta ? [{
          autorTipo: "tutor",
          autorNome: duvida.tutorNome || "Tutor",
          texto: duvida.resposta,
          data: duvida.dataResposta || new Date().toLocaleString("pt-BR")
        }] : [])
      ]
    };
  });
}

normalizarDuvidas();
salvar();
