// Classe para criar os chefe. Derivada da classe base Entidade
class Boss extends Entidade {
  #fase;

  constructor(tamanhoNave, fase = 1, tipo = "circular", larguraTela = 800, alturaTela = 600) {
    // Hitbox quadrada 20% maior que a nave
    const tamanho = tamanhoNave * 1.2;
    const vidaMaxima = 60 + fase * 25;
    super(larguraTela / 2, -tamanho, tamanho, "#ff0000", 0, 0, vidaMaxima);

    this.#fase = Math.max(1, Number(fase) || 1);
    this.tipo = tipo;

    // Parâmetros de entrada e órbita circular
    this.entrando = true;
    this.anguloOrbita = -Math.PI / 2;
    this.velocidadeAngular = 0.025 + this.#fase * 0.003;
    this.recalcularOrbita(larguraTela, alturaTela);

    this.cooldownTiro = 55;
    this.intervaloTiro = Math.max(30, 58 - this.#fase * 3);
  }

  get fase() {
    return this.#fase;
  }

  set fase(valor) {
    this.#fase = Math.max(1, Number(valor) || 1);
  }

  // Métodos estáticos para gerar os chefes
  static criarChefe(fase, tamanhoNave, larguraTela = width, alturaTela = height) {
    if (fase === 1) {
      return Boss.criarPrimeiroChefe(tamanhoNave, larguraTela, alturaTela);
    }
    return Boss.criarChefeCircular(tamanhoNave, fase, larguraTela, alturaTela);
  }

  static criarPrimeiroChefe(tamanhoNave, larguraTela = width, alturaTela = height) {
    return new Boss(tamanhoNave, 1, "circular", larguraTela, alturaTela);
  }

  static criarChefeCircular(tamanhoNave, fase = 1, larguraTela = width, alturaTela = height) {
    return new Boss(tamanhoNave, fase, "circular", larguraTela, alturaTela);
  }

  recalcularOrbita(larguraTela = width, alturaTela = height) {
    this.centroX = larguraTela / 2;
    this.centroY = alturaTela * 0.28;
    this.raioX = Math.min(larguraTela * 0.26, 190);
    this.raioY = Math.min(alturaTela * 0.14, 90);
  }

  calcularQuantidadeBalas() {
    const proporcaoPerdida = Math.max(0, Math.min(1, 1 - this.vida / this.vidaMaxima));
    return Math.round(5 + (50 - 5) * proporcaoPerdida);
  }

  atualizar(balas) {
    this.recalcularOrbita(width, height);
    const alvoInicialX = this.centroX + Math.cos(this.anguloOrbita) * this.raioX;
    const alvoInicialY = this.centroY + Math.sin(this.anguloOrbita) * this.raioY;

    // Entrada suave até a órbita
    if (this.entrando) {
      this.x = lerp(this.x, alvoInicialX, 0.06);
      this.y = lerp(this.y, alvoInicialY, 0.06);
      if (dist(this.x, this.y, alvoInicialX, alvoInicialY) < 4) {
        this.entrando = false;
      }
      return;
    }

    // Movimento circular contínuo na tela
    this.anguloOrbita += this.velocidadeAngular;
    this.x = this.centroX + Math.cos(this.anguloOrbita) * this.raioX;
    this.y = this.centroY + Math.sin(this.anguloOrbita) * this.raioY;
    this.limitarAosLimites();

    // Disparo radial: de 5 até 50 balas conforme perde vida
    this.cooldownTiro--;
    if (this.cooldownTiro <= 0) {
      this.atirarPadraoCircular(balas);
      this.cooldownTiro = this.intervaloTiro;
    }
  }

  atirarPadraoCircular(balas) {
    const qtdBalas = this.calcularQuantidadeBalas();
    const velocidadeBala = 5.2;

    for (let i = 0; i < qtdBalas; i++) {
      const ang = this.anguloOrbita + ((Math.PI * 2) / qtdBalas) * i;
      const vx = Math.cos(ang) * velocidadeBala;
      const vy = Math.sin(ang) * velocidadeBala;
      balas.push(new Bala(this.x, this.y, vx, vy, 12, "inimigo", "#ff3b3b", 5));
    }
  }

  desenhar(mostrarHitbox = false, usarBrilho = true) {
    push();
    translate(this.x, this.y);
    const r = this.tamanho / 2;

    if (usarBrilho) {
      drawingContext.shadowBlur = 18;
      drawingContext.shadowColor = this.cor;
    }

    // Corpo do Chefe em vermelho
    fill(this.cor);
    stroke("#ff8080");
    strokeWeight(1.5);
    beginShape();
    vertex(0, r);
    vertex(r, 0);
    vertex(r * 0.75, -r);
    vertex(-r * 0.75, -r);
    vertex(-r, 0);
    endShape(CLOSE);

    // Núcleo
    noStroke();
    fill(255, 220, 220);
    circle(0, 0, r * 0.45);

    // Barra de vida
    drawingContext.shadowBlur = 0;
    const larguraBarra = this.tamanho * 1.4;
    const proporcao = Math.max(0, this.vida / this.vidaMaxima);
    rectMode(CORNER);
    fill(40);
    rect(-larguraBarra / 2, -r - 16, larguraBarra, 7, 3);
    fill("#ff0000");
    rect(-larguraBarra / 2, -r - 16, larguraBarra * proporcao, 7, 3);

    if (mostrarHitbox) {
      this.desenharHitbox("rgba(255, 0, 0, 0.85)");
    }

    pop();
  }
}

// Adicionado para exportação como módulo
if (typeof module !== "undefined" && module.exports) {
  module.exports = Boss;
}
