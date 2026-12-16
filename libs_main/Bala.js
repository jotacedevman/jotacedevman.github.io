// Classe de projéteis para balas derivada da classe base Entidade
class Bala extends Entidade {
  constructor(x, y, vx, vy, dano = 1, origem = "jogador", cor = "#ffffff", raio = 5) {
    super(x, y, raio * 2, cor, vx, vy, 1);
    this.dano = dano;
    this.origem = origem; // "jogador" | "inimigo"
    this.raio = raio;
  }

  atualizar() {
    this.mover();
    if (this.estaForaDaTela(30)) {
      this.ativo = false;
    }
  }

  // Render
  desenhar(usarBrilho = true, mostrarHitbox = false) {
    push();
    noStroke();
    if (usarBrilho) {
      drawingContext.shadowBlur = 12;
      drawingContext.shadowColor = this.cor;
    }
    fill(this.cor);
    circle(this.x, this.y, this.raio * 2);

    // Núcleo brilhante
    fill(255);
    circle(this.x, this.y, this.raio * 0.9);

    if (mostrarHitbox) {
      this.desenharHitbox("rgba(255, 255, 255, 0.45)", false);
    }
    pop();
  }
}

// Adicionado para exportação como módulo
if (typeof module !== "undefined" && module.exports) {
  module.exports = Bala;
}
