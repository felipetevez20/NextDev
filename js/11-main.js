// Inicialização

function app() {
  const usuario = estado.usuarioLogado;
  if (!usuario) return renderLogin();
  if (usuario.tipo === "admin") {
    tela = "admin";
    return renderLayout();
  }

  if (usuario.tipo === "coordenador") {
    tela = "coordenador";
    return renderLayout();
  }

  if (usuario.tipo === "tutor") {
    tela = "tutores";
    return renderLayout();
  }
  if (!usuario.curso || !usuario.nivel) return renderPersonalizar();
  renderLayout();
}

normalizarDuvidas();
salvar();
app();
