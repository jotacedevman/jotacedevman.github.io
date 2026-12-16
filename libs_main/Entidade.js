// Classe base criada para movimentação de personagens, projéteis, chefes e outros
// Esta classe também defini funções para colisão e limites da tela
class Entidade {
  #vida;

  constructor(x, y, tamanho = 20, cor = "#ffffff", vx = 0, vy = 0, vidaMaxima = 1) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.tamanho = tamanho;
    this.cor = cor;
    this.vidaMaxima = Math.max(1, vidaMaxima);
    this.#vida = this.vidaMaxima;
    this.ativo = true;
  }

  get vida() {
    return this.#vida;
  }

  set vida(valor) {
    this.#vida = Math.max(0, Math.min(this.vidaMaxima, Number(valor) || 0));
  }

  mover() {
    this.x += this.vx;
    this.y += this.vy;
  }

  atualizar() {
    this.mover();
  }

  desenhar(mostrarHitbox = false) {
    if (mostrarHitbox) {
      this.desenharHitbox("rgba(255, 255, 255, 0.7)", false);
    }
  }

  limitarAosLimites() {
    const metade = this.tamanho / 2;
    this.x = constrain(this.x, metade, width - metade);
    this.y = constrain(this.y, metade, height - metade);
  }

  estaForaDaTela(margem = 30) {
    return (
      this.x < -margem ||
      this.x > width + margem ||
      this.y < -margem ||
      this.y > height + margem
    );
  }

  receberDano(dano) {
    if (!this.ativo) return false;
    this.vida = this.#vida - dano;
    if (this.#vida <= 0) {
      this.ativo = false;
      return true;
    }
    return false;
  }

  getHitbox() {
    return {
      x: this.x,
      y: this.y,
      tamanho: this.tamanho
    };
  }

  colidirCom(outra) {
    if (!this.ativo || !outra || !outra.ativo) return false;
    const a = this.getHitbox();
    const b = outra.getHitbox();
    return (
      Math.abs(a.x - b.x) < (a.tamanho + b.tamanho) / 2 &&
      Math.abs(a.y - b.y) < (a.tamanho + b.tamanho) / 2
    );
  }

  desenharHitbox(corStroke = "rgba(255, 255, 255, 0.7)", emOrigemLocal = true) {
    push();
    drawingContext.shadowBlur = 0;
    noFill();
    stroke(corStroke);
    strokeWeight(1.2);
    rectMode(CENTER);
    const px = emOrigemLocal ? 0 : this.x;
    const py = emOrigemLocal ? 0 : this.y;
    square(px, py, this.tamanho);
    pop();
  }
}

// Adicionado para exportação como módulo
if (typeof module !== "undefined" && module.exports) {
  module.exports = Entidade;
}
