// Ajustes

function nomeAjustesConta(usuario) {
  return (usuario.nickname || usuario.nome || usuario.nomeCompleto || usuario.email || "Usuário").trim();
}

function renderAjustes() {
  const u = estado.usuarioLogado;
  const detalhesConta = u.tipo === "aluno"
    ? `
      <div class="ajuste-item">
        <div class="ajuste-icon">${icone("livro")}</div>
        <div class="ajuste-info">
          <strong>${u.curso}</strong>
          <span>${u.nivel} • ${u.tipo}</span>
        </div>
      </div>
    `
    : `
      <div class="ajuste-item">
        <div class="ajuste-icon">${icone("perfil")}</div>
        <div class="ajuste-info">
          <strong>${nomeAjustesConta(u)}</strong>
          <span>Conta institucional sem curso ou nível.</span>
        </div>
      </div>
    `;

  document.getElementById("conteudo").innerHTML = `
    <div class="ajustes-grid">
      <div class="card">
        <span class="badge">${icone("chave")} Segurança</span>
        <h3 style="margin-top:12px">Configurações de senha</h3>
        <p class="muted">Clique no card abaixo para abrir a alteração de senha.</p>

        <div class="ajuste-item clicavel card-alterar-senha" onclick="abrirCardAlterarSenha()">
          <div class="ajuste-icon">${icone("chave")}</div>
          <div class="ajuste-info">
            <strong>Alterar senha</strong>
            <span>É necessário confirmar a senha antiga para criar uma nova.</span>
          </div>
        </div>

        <div id="cardSenhaFlutuante"></div>
      </div>

      <div class="card conta-card">
        <span class="badge">${icone("usuario")} Conta</span>
        <h3 style="margin-top:12px">Sessão atual</h3>
        <p class="muted">Você está conectado como ${nomeAjustesConta(u)}.</p>

        ${detalhesConta}

        <div class="ajuste-item clicavel" onclick="confirmarSaida()">
          <div class="ajuste-icon">${icone("sair")}</div>
          <div class="ajuste-info">
            <strong>Sair da conta</strong>
            <span>Será necessário fazer login novamente.</span>
          </div>
        </div>

        <div id="confirmarSaidaBox"></div>
      </div>
    </div>`;
}

function abrirCardAlterarSenha() {
  const box = document.getElementById("cardSenhaFlutuante");
  if (!box) return;

  box.innerHTML = `
    <div class="senha-flutuante-card">
      <div class="senha-flutuante-topo">
        <div>
          <span class="badge">${icone("chave")} Alteração segura</span>
          <h3 style="margin-top:10px">Mudar senha</h3>
          <p class="muted">Digite sua senha antiga e depois escolha uma nova senha.</p>
        </div>
        <button class="botao botao-secundario" onclick="fecharCardAlterarSenha()">Fechar</button>
      </div>

      <div class="campo">
        <label>Senha antiga</label>
        <input id="senhaAntiga" type="password" placeholder="Digite sua senha atual">
      </div>

      <div class="campo">
        <label>Nova senha</label>
        <input id="novaSenha" type="password" placeholder="Digite a nova senha">
      </div>

      <div class="campo">
        <label>Confirmar nova senha</label>
        <input id="confirmarNovaSenha" type="password" placeholder="Repita a nova senha">
      </div>

      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <button class="botao botao-principal" style="width:auto" onclick="alterarSenha()">Salvar nova senha</button>
        <button class="botao botao-secundario" onclick="fecharCardAlterarSenha()">Cancelar</button>
      </div>
    </div>
  `;
}

function fecharCardAlterarSenha() {
  const box = document.getElementById("cardSenhaFlutuante");
  if (box) box.innerHTML = "";
}

function confirmarSaida() {
  abrirModalConfirmacao({
    icone: icone("sair"),
    titulo: "Sair da conta?",
    texto: "Tem certeza que deseja sair da sua conta? Será necessário fazer login novamente para continuar.",
    confirmarTexto: "Sim, sair",
    aoConfirmar: () => sair()
  });
}

function alterarSenha() {
  const senhaAntiga = document.getElementById("senhaAntiga")?.value || "";
  const novaSenha = document.getElementById("novaSenha")?.value || "";
  const confirmarNovaSenha = document.getElementById("confirmarNovaSenha")?.value || "";

  if (!senhaAntiga || !novaSenha || !confirmarNovaSenha) {
    alert("Preencha a senha antiga, a nova senha e a confirmação.");
    return;
  }

  if (senhaAntiga !== estado.usuarioLogado.senha) {
    alert("Senha antiga incorreta.");
    return;
  }

  if (novaSenha.length < 4) {
    alert("A nova senha precisa ter pelo menos 4 caracteres.");
    return;
  }

  if (novaSenha !== confirmarNovaSenha) {
    alert("A confirmação da nova senha não confere.");
    return;
  }

  if (novaSenha === senhaAntiga) {
    alert("A nova senha precisa ser diferente da senha antiga.");
    return;
  }

  estado.usuarioLogado.senha = novaSenha;
  atualizarUsuario();
  salvar();

  abrirModalConfirmacao({
    icone: icone("check"),
    titulo: "Senha alterada",
    texto: "Sua senha foi atualizada com sucesso.",
    confirmarTexto: "Entendi",
    aoConfirmar: () => renderAjustes()
  });
}

function sair() {
  estado.usuarioLogado = null;
  salvar();
  tela = "inicio";
  app();
}
