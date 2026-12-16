// Classe para as armas especiais de atualização da nave (Power-Up upgrades). Derivada da classe base Entidade
class PowerUp extends Entidade {
  #tipo;

  static get TIPOS() {
    return {
      VIDA: "vida",
      PODER_ESPECIAL: "poder_especial"
    };
  }

  constructor(x, y, tipo = PowerUp.TIPOS.VIDA) {
    const ehVida = tipo === PowerUp.TIPOS.VIDA;
    const cor = ehVida ? "#22c55e" : "#facc15";
    super(x, y, 28, cor, 0, 2.2, 1);

    this.#tipo = ehVida ? PowerUp.TIPOS.VIDA : PowerUp.TIPOS.PODER_ESPECIAL;
    this.valor = ehVida ? 25 : 420; // +25 HP ou 420 frames (~7s) de poder especial
    this.amplitudeX = 0.9;
    this.faseOnda = Math.random() * Math.PI * 2;
    this.pulso = 0;
  }

  get tipo() {
    return this.#tipo;
  }

  set tipo(valor) {
    if (valor === PowerUp.TIPOS.VIDA || valor === PowerUp.TIPOS.PODER_ESPECIAL) {
      this.#tipo = valor;
      this.cor = valor === PowerUp.TIPOS.VIDA ? "#22c55e" : "#facc15";
      this.valor = valor === PowerUp.TIPOS.VIDA ? 25 : 420;
    }
  }

  static criarVida(x, y) {
    return new PowerUp(x, y, PowerUp.TIPOS.VIDA);
  }

  static criarPoderEspecial(x, y) {
    return new PowerUp(x, y, PowerUp.TIPOS.PODER_ESPECIAL);
  }

  static criarAleatorio(x, y, preferirVida = false) {
    const chanceVida = preferirVida ? 0.65 : 0.5;
    const tipo = Math.random() < chanceVida
      ? PowerUp.TIPOS.VIDA
      : PowerUp.TIPOS.PODER_ESPECIAL;
    return new PowerUp(x, y, tipo);
  }

  atualizar() {
    this.pulso += 0.1;
    this.vx = Math.sin(this.pulso + this.faseOnda) * this.amplitudeX;
    this.mover();

    const metade = this.tamanho / 2;
    this.x = constrain(this.x, metade, width - metade);

    if (this.y - metade > height) {
      this.ativo = false;
    }
  }

  desenhar(mostrarHitbox = false, usarBrilho = true) {
    push();
    translate(this.x, this.y);
    const escala = 1 + Math.sin(this.pulso * 1.5) * 0.08;
    scale(escala);

    if (usarBrilho) {
      drawingContext.shadowBlur = 16;
      drawingContext.shadowColor = this.cor;
    }

    if (this.#tipo === PowerUp.TIPOS.VIDA) {
      // Power-up de recuperação de vida (orbe verde com cruz branca)
      fill(20, 45, 28, 220);
      stroke(this.cor);
      strokeWeight(2);
      circle(0, 0, this.tamanho);

      noStroke();
      fill("#ffffff");
      rectMode(CENTER);
      rect(0, 0, 14, 4, 1);
      rect(0, 0, 4, 14, 1);
    } else {
      // Power-up de poder especial (diamante dourado/ciano com estrela)
      fill(48, 38, 12, 220);
      stroke(this.cor);
      strokeWeight(2);
      beginShape();
      const r = this.tamanho * 0.54;
      vertex(0, -r);
      vertex(r, 0);
      vertex(0, r);
      vertex(-r, 0);
      endShape(CLOSE);

      noStroke();
      fill("#7df9ff");
      circle(0, 0, 8);
    }

    if (mostrarHitbox) {
      scale(1 / escala);
      this.desenharHitbox(this.cor);
    }

    pop();
  }
}

// Adicionado para exportação como módulo
if (typeof module !== "undefined" && module.exports) {
  module.exports = PowerUp;
}
