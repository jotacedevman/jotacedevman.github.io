// Classe agregadora para botão da tela, cliques, chamadas de função, entre outros
class Interface {
  constructor(callbacks) {
    this.telaInicial = document.getElementById("tela-inicial");
    this.painelDificuldade = document.getElementById("painel-dificuldade");
    this.painelOpcoes = document.getElementById("painel-opcoes");
    this.telaPausa = document.getElementById("tela-pausa");
    this.telaGameOver = document.getElementById("tela-gameover");
    this.resumoGameOver = document.getElementById("resumo-gameover");

    this.btnIniciar = document.getElementById("btn-iniciar");
    this.btnDificuldade = document.getElementById("btn-dificuldade");
    this.btnVoltarDificuldade = document.getElementById("btn-voltar-dificuldade");
    this.btnOpcoes = document.getElementById("btn-opcoes");
    this.btnVoltarOpcoes = document.getElementById("btn-voltar-opcoes");
    this.btnRetomar = document.getElementById("btn-retomar");
    this.btnMenuPausa = document.getElementById("btn-menu-pausa");
    this.btnReiniciar = document.getElementById("btn-reiniciar");
    this.btnMenuGameOver = document.getElementById("btn-menu-gameover");

    this.inputInimigos = document.getElementById("input-inimigos");
    this.valorInimigos = document.getElementById("valor-inimigos");
    this.chkHitbox = document.getElementById("chk-hitbox");
    this.chkBrilho = document.getElementById("chk-brilho");
    this.chkSom = document.getElementById("chk-som");
    this.chkTiroAuto = document.getElementById("chk-tiro-auto");
    this.inputVolume = document.getElementById("input-volume");
    this.valorVolume = document.getElementById("valor-volume");

    this.callbacks = callbacks;
    this.configurarEventos();
  }

  configurarEventos() {
    // Botão 1: Iniciar Jogo
    this.btnIniciar.addEventListener("click", () => {
      this.ocultarTudo();
      this.callbacks.aoIniciar();
    });

    // Botão 2: Dificuldade
    this.btnDificuldade.addEventListener("click", () => {
      this.mostrarPainel(this.painelDificuldade);
    });

    this.btnVoltarDificuldade.addEventListener("click", () => {
      this.mostrarPainel(this.telaInicial);
    });

    this.inputInimigos.addEventListener("input", () => {
      const qtd = Number(this.inputInimigos.value);
      this.valorInimigos.textContent = qtd;
      this.callbacks.aoAlterarDificuldade(qtd);
    });

    // Botão 3: Opções
    this.btnOpcoes.addEventListener("click", () => {
      this.mostrarPainel(this.painelOpcoes);
    });

    this.btnVoltarOpcoes.addEventListener("click", () => {
      this.mostrarPainel(this.telaInicial);
    });

    this.btnRetomar.addEventListener("click", () => {
      this.ocultarTudo();
      this.callbacks.aoRetomar();
    });

    this.btnMenuPausa.addEventListener("click", () => {
      this.mostrarPainel(this.telaInicial);
      this.callbacks.aoVoltarMenu();
    });

    this.btnReiniciar.addEventListener("click", () => {
      this.ocultarTudo();
      this.callbacks.aoReiniciar();
    });

    this.btnMenuGameOver.addEventListener("click", () => {
      this.mostrarPainel(this.telaInicial);
      this.callbacks.aoVoltarMenu();
    });

    const notificarOpcoes = () => {
      this.valorVolume.textContent = `${this.inputVolume.value}%`;
      this.callbacks.aoAlterarOpcoes(this.obterOpcoes());
    };

    this.chkHitbox.addEventListener("change", notificarOpcoes);
    this.chkBrilho.addEventListener("change", notificarOpcoes);
    this.chkSom.addEventListener("change", notificarOpcoes);
    if (this.chkTiroAuto) {
      this.chkTiroAuto.addEventListener("change", notificarOpcoes);
    }
    this.inputVolume.addEventListener("input", notificarOpcoes);
  }

  obterOpcoes() {
    return {
      mostrarHitbox: this.chkHitbox.checked,
      usarBrilho: this.chkBrilho.checked,
      somAtivo: this.chkSom.checked,
      tiroAutomatico: this.chkTiroAuto ? this.chkTiroAuto.checked : false,
      volume: Number(this.inputVolume.value) / 100,
      inimigosIniciais: Number(this.inputInimigos.value)
    };
  }

  mostrarPainel(painelAlvo) {
    this.ocultarTudo();
    painelAlvo.classList.remove("oculto");
  }

  ocultarTudo() {
    this.telaInicial.classList.add("oculto");
    this.painelDificuldade.classList.add("oculto");
    this.painelOpcoes.classList.add("oculto");
    this.telaPausa.classList.add("oculto");
    this.telaGameOver.classList.add("oculto");
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
  }

  mostrarPausa() {
    this.mostrarPainel(this.telaPausa);
  }

  mostrarGameOver(pontuacao, fase, inimigosDestruidos = 0) {
    this.resumoGameOver.textContent = `Você chegou à Fase ${fase}, destruiu ${inimigosDestruidos} inimigos e fez ${pontuacao} pontos.`;
    this.mostrarPainel(this.telaGameOver);
  }
}
