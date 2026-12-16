// Classe para definir controles. Não configurável em tela, por enquanto.
class Controle {
  constructor() {
    this.teclas = {
      esquerda: [LEFT_ARROW, 65], // Seta Esq / A
      direita: [RIGHT_ARROW, 68], // Seta Dir / D
      cima: [UP_ARROW, 87],       // Seta Cima / W
      baixo: [DOWN_ARROW, 83],    // Seta Baixo / S
      atirar: [32, 90],           // Espaço / Z
      superLeque: [81],           // Q
      superCanhao: [69],          // E
      pausar: [ESCAPE, 80]        // Esc / P
    };

    this.codigos = {
      esquerda: ["ArrowLeft", "KeyA"],
      direita: ["ArrowRight", "KeyD"],
      cima: ["ArrowUp", "KeyW"],
      baixo: ["ArrowDown", "KeyS"],
      atirar: ["Space", "KeyZ"],
      superLeque: ["KeyQ"],
      superCanhao: ["KeyE"],
      pausar: ["Escape", "KeyP"]
    };

    this._codigosPressionados = new Set();
    this._keyCodesPressionados = new Set();
    this._mouseAtirando = false;
    this._pausaEstavaPressionada = false;

    this.configurarOuvintesNativos();
  }

  configurarOuvintesNativos() {
    if (typeof window === "undefined" || typeof window.addEventListener !== "function") {
      return;
    }

    const teclasBloqueadas = new Set([
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Space"
    ]);

    window.addEventListener("keydown", (e) => {
      if (e.code) this._codigosPressionados.add(e.code);
      if (e.keyCode) this._keyCodesPressionados.add(e.keyCode);

      const alvo = e.target;
      const emInput = alvo && (alvo.tagName === "INPUT" || alvo.tagName === "TEXTAREA");
      if (!emInput && teclasBloqueadas.has(e.code)) {
        e.preventDefault();
      }
    }, { passive: false });

    window.addEventListener("keyup", (e) => {
      if (e.code) this._codigosPressionados.delete(e.code);
      if (e.keyCode) this._keyCodesPressionados.delete(e.keyCode);
    });

    window.addEventListener("mousedown", (e) => {
      if (e.button === 0 && e.target && e.target.tagName === "CANVAS") {
        this._mouseAtirando = true;
      }
    });

    window.addEventListener("mouseup", (e) => {
      if (e.button === 0) {
        this._mouseAtirando = false;
      }
    });

    window.addEventListener("blur", () => {
      this.limparEstado();
    });
  }

  limparEstado() {
    this._codigosPressionados.clear();
    this._keyCodesPressionados.clear();
    this._mouseAtirando = false;
  }

  estaPressionado(acao) {
    if (acao === "atirar" && this._mouseAtirando) {
      return true;
    }

    const codigosFisicos = this.codigos[acao] || [];
    if (codigosFisicos.some((code) => this._codigosPressionados.has(code))) {
      return true;
    }

    const lista = this.teclas[acao] || [];
    return lista.some(
      (codigo) =>
        this._keyCodesPressionados.has(codigo) ||
        (typeof keyIsDown === "function" && keyIsDown(codigo))
    );
  }

  pausaAcionada() {
    const pressionadaAgora = this.estaPressionado("pausar");
    const disparou = pressionadaAgora && !this._pausaEstavaPressionada;
    this._pausaEstavaPressionada = pressionadaAgora;
    return disparou;
  }

  obterDirecao() {
    let x = 0;
    let y = 0;
    if (this.estaPressionado("esquerda")) x -= 1;
    if (this.estaPressionado("direita")) x += 1;
    if (this.estaPressionado("cima")) y -= 1;
    if (this.estaPressionado("baixo")) y += 1;

    // Normaliza vetor diagonal para velocidade uniforme
    if (x !== 0 && y !== 0) {
      const fator = Math.SQRT1_2;
      x *= fator;
      y *= fator;
    }

    return { x, y };
  }
}

// Adicionado para exportação como módulo
if (typeof module !== "undefined" && module.exports) {
  module.exports = Controle;
}
