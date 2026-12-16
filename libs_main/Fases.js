// Classe base criada geração de fases e cenários
class Fases {
  #pontuacao;

  constructor(tamanhoNave, inimigosIniciais = 100) {
    this.tamanhoNave = tamanhoNave;
    this.inimigosIniciais = inimigosIniciais;
    this.faseAtual = 1;
    this.inimigosRestantes = inimigosIniciais;
    this.#pontuacao = 0;

    this.estrelas = [];
    this.particulas = [];
    this.inimigos = [];
    this.powerUps = [];
    this.boss = null;

    this.timerSpawn = 0;
    this.intervaloSpawn = 24;
    this.inimigosSpawnados = 0;
    this.inimigosDestruidos = 0;
    this.powerUpsColetados = 0;
    this.timerPowerUpChefe = 0;

    this.gerarEstrelas();
  }

  get pontuacao() {
    return this.#pontuacao;
  }

  set pontuacao(valor) {
    this.#pontuacao = Math.max(0, Number(valor) || 0);
  }

  // Gera pequenas estrelas (círculos brancos) para contrastar com o fundo preto
  gerarEstrelas(quantidade = 130) {
    this.estrelas = [];
    for (let i = 0; i < quantidade; i++) {
      this.estrelas.push({
        x: random(width),
        y: random(height),
        tamanho: random(1.2, 3.2),
        velocidade: random(0.4, 2.2),
        brilho: random(140, 255)
      });
    }
  }

  desenharFundo(animar = true) {
    background(0);

    noStroke();
    for (const e of this.estrelas) {
      fill(255, e.brilho);
      circle(e.x, e.y, e.tamanho);

      if (animar) {
        e.y += e.velocidade;
        if (e.y > height) {
          e.y = 0;
          e.x = random(width);
        }
      }
    }
  }

  criarExplosao(x, y, cor, qtd = 12) {
    for (let i = 0; i < qtd; i++) {
      const ang = random(TWO_PI);
      const vel = random(1.2, 4.5);
      this.particulas.push({
        x,
        y,
        vx: cos(ang) * vel,
        vy: sin(ang) * vel,
        vida: 255,
        cor
      });
    }
  }

  atualizarParticulas() {
    for (let i = this.particulas.length - 1; i >= 0; i--) {
      const p = this.particulas[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vida -= 10;
      if (p.vida <= 0) {
        this.particulas.splice(i, 1);
      }
    }
  }

  desenharParticulas() {
    noStroke();
    for (const p of this.particulas) {
      const c = color(p.cor);
      c.setAlpha(p.vida);
      fill(c);
      circle(p.x, p.y, 4);
    }
  }

  atualizar(nave, balas, soms = null) {
    this.atualizarSpawn(soms);
    this.atualizarInimigos(nave, balas, soms);
    this.atualizarPowerUps(nave, soms);
    this.atualizarBoss(nave, balas, soms);
    this.atualizarBalas(nave, balas, soms);
    this.atualizarParticulas();
  }

  spawnarUnidade(offsetY = 0) {
    const margem = this.tamanhoNave;
    const x = random(margem, Math.max(margem + 1, width - margem));
    const y = -margem - offsetY;
    this.inimigosSpawnados++;

    // A cada 6 inimigos surge um Inimigo Especial com mais vida
    const ehEspecial = this.inimigosSpawnados % 6 === 0;
    const inimigo = ehEspecial
      ? Inimigo.criarEspecial(x, y, this.tamanhoNave, this.faseAtual)
      : new Inimigo(x, y, this.tamanhoNave, this.faseAtual);
    this.inimigos.push(inimigo);
  }

  atualizarSpawn(soms) {
    if (this.inimigosRestantes > 0) {
      const limiteSimultaneo = Math.min(20, this.inimigosRestantes);

      // Onda inicial com vários inimigos na tela de uma vez
      if (this.inimigosSpawnados === 0 && this.inimigos.length === 0) {
        const ondaInicial = Math.min(6, limiteSimultaneo);
        for (let i = 0; i < ondaInicial; i++) {
          this.spawnarUnidade(i * 26);
        }
        this.timerSpawn = 0;
        return;
      }

      this.timerSpawn++;
      if (this.timerSpawn >= this.intervaloSpawn && this.inimigos.length < limiteSimultaneo) {
        const qtdLote = Math.min(3, limiteSimultaneo - this.inimigos.length);
        for (let i = 0; i < qtdLote; i++) {
          this.spawnarUnidade(i * 28);
        }
        this.timerSpawn = 0;
      }
      return;
    }

    // Chefe só aparece quando o contador de inimigos estiver zerado
    if (!this.boss && this.inimigos.length === 0) {
      this.boss = Boss.criarChefe(this.faseAtual, this.tamanhoNave);
      this.timerPowerUpChefe = 0;
      if (soms) soms.tocarChefe();
    }
  }

  atualizarInimigos(nave, balas, soms) {
    for (let i = this.inimigos.length - 1; i >= 0; i--) {
      const inimigo = this.inimigos[i];
      inimigo.atualizar(balas);

      if (nave.colidirCom(inimigo)) {
        nave.receberDano(inimigo.danoColisao, soms);
        inimigo.ativo = false;
        this.criarExplosao(inimigo.x, inimigo.y, inimigo.cor, 14);
        if (soms) soms.tocarExplosao();
      }

      if (!inimigo.ativo) {
        this.inimigos.splice(i, 1);
      }
    }
  }

  atualizarPowerUps(nave, soms) {
    if (this.boss) {
      this.timerPowerUpChefe++;
      if (this.timerPowerUpChefe >= 420) {
        const margem = 30;
        const x = random(margem, Math.max(margem + 1, width - margem));
        this.powerUps.push(PowerUp.criarAleatorio(x, -margem, nave.vida <= nave.vidaMaxima * 0.6));
        this.timerPowerUpChefe = 0;
      }
    }

    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const powerUp = this.powerUps[i];
      powerUp.atualizar();

      if (nave.colidirCom(powerUp)) {
        if (powerUp.tipo === PowerUp.TIPOS.VIDA) {
          nave.recuperarVida(powerUp.valor);
          this.criarExplosao(powerUp.x, powerUp.y, "#22c55e", 14);
        } else {
          nave.ativarPoderEspecial(powerUp.valor);
          this.criarExplosao(powerUp.x, powerUp.y, "#facc15", 16);
        }
        this.powerUpsColetados++;
        if (soms) soms.tocarPowerUp();
        powerUp.ativo = false;
      }

      if (!powerUp.ativo) {
        this.powerUps.splice(i, 1);
      }
    }
  }

  atualizarBoss(nave, balas, soms) {
    if (!this.boss) return;
    this.boss.atualizar(balas);
    if (nave.colidirCom(this.boss)) {
      nave.receberDano(25, soms);
    }
  }

  atualizarBalas(nave, balas, soms) {
    for (let i = balas.length - 1; i >= 0; i--) {
      const bala = balas[i];
      bala.atualizar();

      if (bala.origem === "jogador") {
        this.tratarBalaJogador(bala, nave, soms);
      } else if (bala.origem === "inimigo" && bala.colidirCom(nave)) {
        bala.ativo = false;
        nave.receberDano(bala.dano, soms);
        this.criarExplosao(nave.x, nave.y, "#d3d3d3", 8);
      }

      if (!bala.ativo) {
        balas.splice(i, 1);
      }
    }
  }

  tratarBalaJogador(bala, nave, soms) {
    for (const inimigo of this.inimigos) {
      if (bala.colidirCom(inimigo)) {
        bala.ativo = false;
        const destruido = inimigo.receberDano(bala.dano);
        if (destruido) {
          this.inimigosRestantes = Math.max(0, this.inimigosRestantes - 1);
          this.inimigosDestruidos++;
          this.pontuacao = this.pontuacao + (inimigo.valorPontos || 100);
          this.criarExplosao(inimigo.x, inimigo.y, inimigo.cor, inimigo.especial ? 22 : 14);
          if (soms) soms.tocarExplosao();

          // Inimigo especial quase sempre solta Power-Up; inimigo comum tem 20% de chance
          const chanceDrop = inimigo.especial ? 0.85 : 0.2;
          if (Math.random() < chanceDrop) {
            const preferirVida = nave.vida <= nave.vidaMaxima * 0.6;
            this.powerUps.push(PowerUp.criarAleatorio(inimigo.x, inimigo.y, preferirVida));
          }
        }
        return;
      }
    }

    if (this.boss && bala.colidirCom(this.boss)) {
      bala.ativo = false;
      const derrotado = this.boss.receberDano(bala.dano);
      this.criarExplosao(bala.x, bala.y, "#ff4444", 6);
      if (derrotado) {
        this.criarExplosao(this.boss.x, this.boss.y, "#ff0000", 35);
        if (soms) soms.tocarBossDefeat();
        this.pontuacao = this.pontuacao + 1500;
        this.powerUps.push(PowerUp.criarVida(this.boss.x, this.boss.y));
        this.proximaFase();
      }
    }
  }

  proximaFase() {
    this.boss = null;
    this.faseAtual++;
    this.inimigosRestantes = this.inimigosIniciais;
    this.inimigosSpawnados = 0;
    this.intervaloSpawn = Math.max(12, this.intervaloSpawn - 3);
  }

  desenharElementos(mostrarHitbox, usarBrilho) {
    for (const powerUp of this.powerUps) {
      powerUp.desenhar(mostrarHitbox, usarBrilho);
    }
    for (const inimigo of this.inimigos) {
      inimigo.desenhar(mostrarHitbox, usarBrilho);
    }
    if (this.boss) {
      this.boss.desenhar(mostrarHitbox, usarBrilho);
    }
    this.desenharParticulas();
  }

  desenharHUD(nave) {
    push();
    noStroke();
    fill(230);
    textSize(14);
    textAlign(LEFT, TOP);
    text(`Fase: ${this.faseAtual}`, 16, 16);
    text(`Inimigos Restantes: ${this.inimigosRestantes}`, 16, 36);
    text(`Pontos: ${this.pontuacao}`, 16, 56);

    // Barra de Vida da Nave
    const barW = 190;
    const barX = width - barW - 16;
    const proporcaoVida = Math.max(0, nave.vida / nave.vidaMaxima);
    let corVida = "#22c55e";
    if (proporcaoVida <= 0.3) {
      corVida = "#ef4444";
    } else if (proporcaoVida <= 0.6) {
      corVida = "#eab308";
    }
    if (nave.flashDanoFrames > 0) {
      corVida = "#ff2222";
    }

    rectMode(CORNER);
    fill(30);
    stroke(nave.flashDanoFrames > 0 ? "#ff4444" : "#555568");
    strokeWeight(1.5);
    rect(barX, 16, barW, 18, 4);

    noStroke();
    fill(corVida);
    rect(barX + 1, 17, Math.max(0, (barW - 2) * proporcaoVida), 16, 3);

    fill(255);
    textSize(11);
    textAlign(CENTER, CENTER);
    text(`Vida: ${Math.ceil(nave.vida)} / ${nave.vidaMaxima}`, barX + barW / 2, 25);

    // Barra de Energia (Super-Armas)
    fill(30);
    rect(barX, 40, barW, 12, 4);
    fill("#7df9ff");
    rect(barX, 40, barW * (nave.energia / nave.energiaMaxima), 12, 4);
    fill(15, 23, 42);
    textSize(9);
    text(`Energia: ${Math.floor(nave.energia)}%`, barX + barW / 2, 46);

    // Indicador de Poder Especial ativo
    if (nave.poderEspecialFrames > 0) {
      const propPoder = nave.poderEspecialFrames / nave.poderEspecialDuracao;
      fill(30);
      rect(barX, 58, barW, 10, 4);
      fill("#facc15");
      rect(barX, 58, barW * propPoder, 10, 4);
      fill("#fef08a");
      textSize(11);
      textAlign(RIGHT, TOP);
      text(`PODER ESPECIAL: ${(nave.poderEspecialFrames / 60).toFixed(1)}s`, width - 16, 72);
    }

    if (this.boss) {
      textAlign(CENTER, TOP);
      fill("#ff4444");
      textSize(16);
      text("ALERTA: CHEFE DETECTADO", width / 2, 16);
    }
    pop();
  }
}

// Adicionado para exportação como módulo
if (typeof module !== "undefined" && module.exports) {
  module.exports = Fases;
}
