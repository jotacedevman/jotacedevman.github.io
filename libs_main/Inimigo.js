// Classe para geração (spawn) de inimigos. Derivada da classe base Entidade
class Inimigo extends Entidade {
  #danoColisao;

  constructor(x, y, tamanhoNave, fase = 1) {
    // Hitbox quadrada 5% menor ou 5% maior que a nave
    const variacao = Math.random() < 0.5 ? 0.95 : 1.05;
    const tamanho = tamanhoNave * variacao;
    const velocidadeY = Inimigo.aleatorio(1.8, 3.2) + fase * 0.2;
    const vida = 1 + Math.floor((fase - 1) / 2);

    super(x, y, tamanho, "#ff8c00", 0, velocidadeY, vida);

    this.amplitudeX = Inimigo.aleatorio(0.8, 2.2);
    this.frequenciaX = Inimigo.aleatorio(0.02, 0.05);
    this.faseOnda = Inimigo.aleatorio(0, Math.PI * 2);
    this.cooldownTiro = Math.floor(Inimigo.aleatorio(60, 150));

    this.#danoColisao = 20;
    this.especial = false;
    this.valorPontos = 100;
  }

  get danoColisao() {
    return this.#danoColisao;
  }

  set danoColisao(valor) {
    this.#danoColisao = Math.max(1, Number(valor) || 20);
  }

  static aleatorio(min, max) {
    return min + Math.random() * (max - min);
  }

  static criarEspecial(x, y, tamanhoNave, fase = 1) {
    return new InimigoEspecial(x, y, tamanhoNave, fase);
  }

  atualizar(balas) {
    this.vx = Math.sin(frameCount * this.frequenciaX + this.faseOnda) * this.amplitudeX;
    this.mover();

    // Mantém dentro das bordas horizontais
    const metade = this.tamanho / 2;
    this.x = constrain(this.x, metade, width - metade);

    // Disparo ocasional
    this.cooldownTiro--;
    if (this.cooldownTiro <= 0 && this.y > 0 && this.y < height * 0.65) {
      balas.push(new Bala(this.x, this.y + metade, 0, 5.5, 10, "inimigo", "#ffae42", 4));
      this.cooldownTiro = Math.floor(Inimigo.aleatorio(90, 180));
    }

    if (this.y - metade > height) {
      this.ativo = false;
    }
  }

  desenhar(mostrarHitbox = false, usarBrilho = true) {
    push();
    translate(this.x, this.y);
    const r = this.tamanho / 2;

    if (usarBrilho) {
      drawingContext.shadowBlur = 12;
      drawingContext.shadowColor = this.cor;
    }

    // Corpo do inimigo em laranja
    fill(this.cor);
    stroke("#ffd27f");
    strokeWeight(1);
    beginShape();
    vertex(0, r);
    vertex(r, -r * 0.7);
    vertex(0, -r * 0.35);
    vertex(-r, -r * 0.7);
    endShape(CLOSE);

    if (mostrarHitbox) {
      this.desenharHitbox("rgba(255, 140, 0, 0.75)");
    }

    pop();
  }
}

class InimigoEspecial extends Inimigo {
  #blindagem;

  constructor(x, y, tamanhoNave, fase = 1) {
    super(x, y, tamanhoNave, fase);

    // Hitbox quadrada 5% maior que a nave, com muito mais vida
    this.tamanho = tamanhoNave * 1.05;
    this.#blindagem = 5 + fase * 2;
    this.vidaMaxima = this.#blindagem;
    this.vida = this.vidaMaxima;
    this.vy = Inimigo.aleatorio(1.1, 1.8) + fase * 0.12;
    this.cor = "#ff6a00";
    this.danoColisao = 30;
    this.especial = true;
    this.valorPontos = 300;
    this.cooldownTiro = Math.floor(Inimigo.aleatorio(45, 95));
  }

  get blindagem() {
    return this.#blindagem;
  }

  set blindagem(valor) {
    this.#blindagem = Math.max(2, Number(valor) || 5);
    this.vidaMaxima = this.#blindagem;
    if (this.vida > this.vidaMaxima) {
      this.vida = this.vidaMaxima;
    }
  }

  atualizar(balas) {
    this.vx = Math.sin(frameCount * this.frequenciaX + this.faseOnda) * (this.amplitudeX * 1.25);
    this.mover();

    const metade = this.tamanho / 2;
    this.x = constrain(this.x, metade, width - metade);

    // Disparo duplo em leque
    this.cooldownTiro--;
    if (this.cooldownTiro <= 0 && this.y > 0 && this.y < height * 0.7) {
      balas.push(new Bala(this.x - 6, this.y + metade, -1.1, 5.8, 12, "inimigo", "#ff8c00", 5));
      balas.push(new Bala(this.x + 6, this.y + metade, 1.1, 5.8, 12, "inimigo", "#ff8c00", 5));
      this.cooldownTiro = Math.floor(Inimigo.aleatorio(70, 125));
    }

    if (this.y - metade > height) {
      this.ativo = false;
    }
  }

  desenhar(mostrarHitbox = false, usarBrilho = true) {
    push();
    translate(this.x, this.y);
    const r = this.tamanho / 2;

    if (usarBrilho) {
      drawingContext.shadowBlur = 16;
      drawingContext.shadowColor = this.cor;
    }

    // Corpo blindado em laranja intenso com contorno dourado
    fill(this.cor);
    stroke("#ffd166");
    strokeWeight(2);
    beginShape();
    vertex(0, r);
    vertex(r, 0);
    vertex(r * 0.75, -r * 0.9);
    vertex(-r * 0.75, -r * 0.9);
    vertex(-r, 0);
    endShape(CLOSE);

    // Núcleo de energia do inimigo especial
    noStroke();
    fill("#fff3b0");
    circle(0, -2, r * 0.45);

    // Barra de vida própria do inimigo especial
    drawingContext.shadowBlur = 0;
    const larguraBarra = this.tamanho * 1.1;
    const proporcao = Math.max(0, this.vida / this.vidaMaxima);
    rectMode(CORNER);
    fill(30);
    rect(-larguraBarra / 2, -r - 11, larguraBarra, 5, 2);
    fill("#ff9f1c");
    rect(-larguraBarra / 2, -r - 11, larguraBarra * proporcao, 5, 2);

    if (mostrarHitbox) {
      this.desenharHitbox("rgba(255, 165, 0, 0.9)");
    }

    pop();
  }
}

// Adicionado para exportação como módulo
if (typeof module !== "undefined" && module.exports) {
  Inimigo.InimigoEspecial = InimigoEspecial;
  module.exports = Inimigo;
}
