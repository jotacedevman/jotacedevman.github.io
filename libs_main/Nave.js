// Classe do personagem principal (a nave). Derivada da classe base Entidade
class Nave extends Entidade {
  #energia;

  constructor(x, y) {
    super(x, y, 40, "#d3d3d3", 0, 0, 100);

    this.velocidade = 6;
    this.suavizacao = 0.22;
    this.invulneravelFrames = 0;
    this.flashDanoFrames = 0;

    // Controle de tiros
    this.cooldownTiro = 0;
    this.intervaloTiro = 9;

    // Super-armas e Poder Especial (Power-Up)
    this.energiaMaxima = 100;
    this.#energia = 100;
    this.cooldownSuper = 0;
    this.poderEspecialFrames = 0;
    this.poderEspecialDuracao = 420;
  }

  get energia() {
    return this.#energia;
  }

  set energia(valor) {
    this.#energia = Math.max(0, Math.min(this.energiaMaxima, Number(valor) || 0));
  }

  atualizar(balas, controle, soms = null, tiroAutomatico = false) {
    const dir = controle.obterDirecao();

    // Movimento suave
    this.vx = lerp(this.vx, dir.x * this.velocidade, this.suavizacao);
    this.vy = lerp(this.vy, dir.y * this.velocidade, this.suavizacao);

    this.mover();
    this.limitarAosLimites();

    // Cooldowns e regeneração de energia
    if (this.cooldownTiro > 0) this.cooldownTiro--;
    if (this.cooldownSuper > 0) this.cooldownSuper--;
    if (this.invulneravelFrames > 0) this.invulneravelFrames--;
    if (this.flashDanoFrames > 0) this.flashDanoFrames--;
    if (this.poderEspecialFrames > 0) this.poderEspecialFrames--;
    this.energia = this.energia + 0.18;

    // Tiro padrão (ou tiro automático opcional)
    if ((controle.estaPressionado("atirar") || tiroAutomatico) && this.cooldownTiro === 0) {
      this.atirarPadrao(balas, soms);
    }

    // Super-arma 1: Rajada em Leque (Q)
    if (controle.estaPressionado("superLeque") && this.cooldownSuper === 0 && this.energia >= 35) {
      this.superArmaLeque(balas, soms);
    }

    // Super-arma 2: Canhão de Plasma Pesado (E)
    if (controle.estaPressionado("superCanhao") && this.cooldownSuper === 0 && this.energia >= 50) {
      this.superArmaCanhao(balas, soms);
    }
  }

  atirarPadrao(balas, soms = null) {
    if (this.poderEspecialFrames > 0) {
      const angulos = [-0.18, 0, 0.18];
      for (const ang of angulos) {
        const vx = Math.sin(ang) * 12;
        const vy = -Math.cos(ang) * 12;
        balas.push(new Bala(this.x, this.y - this.tamanho / 2, vx, vy, 2, "jogador", "#facc15", 5));
      }
      this.cooldownTiro = Math.max(4, Math.floor(this.intervaloTiro * 0.6));
    } else {
      balas.push(new Bala(this.x, this.y - this.tamanho / 2, 0, -11, 1, "jogador", "#d3d3d3", 4));
      this.cooldownTiro = this.intervaloTiro;
    }
    if (soms) soms.tocarTiro();
  }

  recuperarVida(quantidade) {
    const antes = this.vida;
    this.vida = this.vida + quantidade;
    return this.vida - antes;
  }

  ativarPoderEspecial(duracaoFrames = 420) {
    this.poderEspecialFrames = Math.max(this.poderEspecialFrames, duracaoFrames);
    this.poderEspecialDuracao = Math.max(this.poderEspecialDuracao, duracaoFrames);
    this.energia = this.energiaMaxima;
  }

  superArmaLeque(balas, soms = null) {
    const angulos = [-0.4, -0.2, 0, 0.2, 0.4];
    for (const ang of angulos) {
      const vx = Math.sin(ang) * 10;
      const vy = -Math.cos(ang) * 10;
      balas.push(new Bala(this.x, this.y - this.tamanho / 2, vx, vy, 2, "jogador", "#7df9ff", 5));
    }
    this.energia -= 35;
    this.cooldownSuper = 25;
    if (soms) soms.tocarSuperLeque();
  }

  superArmaCanhao(balas, soms = null) {
    balas.push(new Bala(this.x, this.y - this.tamanho / 2, 0, -14, 6, "jogador", "#a855f7", 11));
    this.energia -= 50;
    this.cooldownSuper = 35;
    if (soms) soms.tocarSuperCanhao();
  }

  receberDano(qtd, soms = null) {
    if (this.invulneravelFrames > 0) return false;
    this.invulneravelFrames = 40;
    this.flashDanoFrames = 18;
    if (soms) soms.tocarDano();
    return super.receberDano(qtd);
  }

  desenhar(mostrarHitbox = false, usarBrilho = true) {
    push();
    translate(this.x, this.y);

    if (this.invulneravelFrames > 0 && floor(frameCount / 4) % 2 === 0) {
      pop();
      return;
    }

    const r = this.tamanho / 2;

    if (this.poderEspecialFrames > 0) {
      noFill();
      stroke(250, 204, 21, 170);
      strokeWeight(2);
      circle(0, 0, this.tamanho + 14);
    }

    // Propulsor
    noStroke();
    fill(100, 200, 255, 190);
    const chama = random(8, 16);
    triangle(-6, r - 2, 6, r - 2, 0, r + chama);

    // Corpo da espaço-nave (#d3d3d3)
    if (usarBrilho) {
      drawingContext.shadowBlur = 14;
      drawingContext.shadowColor = this.cor;
    }
    fill(this.cor);
    stroke(255);
    strokeWeight(1.2);
    beginShape();
    vertex(0, -r);
    vertex(r, r);
    vertex(0, r * 0.55);
    vertex(-r, r);
    endShape(CLOSE);

    // Cabine
    noStroke();
    fill(40, 50, 70);
    ellipse(0, -2, 8, 14);

    if (mostrarHitbox) {
      this.desenharHitbox("rgba(211, 211, 211, 0.7)");
    }

    pop();
  }
}

// Adicionado para exportação como módulo
if (typeof module !== "undefined" && module.exports) {
  module.exports = Nave;
}
