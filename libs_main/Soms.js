class Soms {
  /**
   * Mapeamento dos arquivos de áudio esperados pelo p5.sound.
   * Os arquivos ficam na pasta "sons/" em formato .ogg.
   */
  static get ARQUIVOS() {
    return {
      trilha: "sons/trilha_sonora.ogg",
      tiro: "sons/tiro_nave.ogg",
      superLeque: "sons/tiro_nave.ogg",
      superCanhao: "sons/tiro_nave.ogg",
      explosao: "sons/explosao.ogg",
      dano: "sons/dano_nave.ogg",
      chefe: "sons/alerta_chefe.ogg",
      bossDefeat: "sons/boss_defeat.ogg",
      powerup: "sons/powerup.ogg"
    };
  }

  constructor() {
    this.habilitado = true;
    this.volume = 0.6;
    this.faixas = {};
    this.carregado = false;
    this.trilhaDesejada = false;
    this.usandoAudioNativo = false;
  }

  ehProtocoloFile() {
    return (
      typeof window !== "undefined" &&
      window.location &&
      window.location.protocol === "file:"
    );
  }

  carregar() {
    if (this.carregado) return;
    this.carregado = true;

    // Em file://, loadSound do p5.sound dispara alert() e falha por CORS;
    // usamos HTML5 Audio nativo como fallback para que os .ogg da pasta sons/ toquem normalmente.
    if (this.ehProtocoloFile() || typeof loadSound !== "function") {
      this.carregarAudioNativo();
      return;
    }

    if (typeof soundFormats === "function") {
      soundFormats("ogg", "mp3", "wav");
    }

    const cachePorCaminho = {};

    for (const [chave, caminho] of Object.entries(Soms.ARQUIVOS)) {
      this.faixas[chave] = null;

      if (cachePorCaminho[caminho]) {
        cachePorCaminho[caminho].push(chave);
        continue;
      }

      cachePorCaminho[caminho] = [chave];

      loadSound(
        caminho,
        (som) => {
          const volumeAlvo = chave === "trilha" ? this.volume * 0.5 : this.volume;
          som.setVolume(volumeAlvo);
          if (typeof som.playMode === "function" && chave !== "trilha") {
            som.playMode("sustain");
          }

          for (const chaveDestino of cachePorCaminho[caminho]) {
            this.faixas[chaveDestino] = som;
          }

          if (chave === "trilha" && this.trilhaDesejada && this.habilitado) {
            this.iniciarTrilha();
          }
        },
        () => {
          // Caso o arquivo não exista ou falhe em loadSound, tenta fallback HTML5 apenas se existir
          for (const chaveDestino of cachePorCaminho[caminho]) {
            this.faixas[chaveDestino] = null;
          }
        }
      );
    }
  }

  carregarAudioNativo() {
    if (typeof Audio !== "function") return;
    this.usandoAudioNativo = true;

    const cache = {};
    for (const [chave, caminho] of Object.entries(Soms.ARQUIVOS)) {
      if (cache[caminho]) {
        this.faixas[chave] = cache[caminho];
        continue;
      }

      const audio = new Audio(caminho);
      audio.preload = "auto";
      audio.loop = chave === "trilha";
      audio.volume = chave === "trilha" ? this.volume * 0.5 : this.volume;
      audio.addEventListener("error", () => {
        if (this.faixas[chave] === audio) {
          this.faixas[chave] = null;
        }
      });

      cache[caminho] = audio;
      this.faixas[chave] = audio;
    }
  }

  desbloquearAudio(aoDesbloquear = null) {
    const finalizar = () => {
      if (typeof aoDesbloquear === "function") {
        aoDesbloquear();
      }
    };

    if (typeof getAudioContext === "function") {
      const ctx = getAudioContext();
      if (ctx && ctx.state !== "running") {
        const promessa =
          typeof userStartAudio === "function" ? userStartAudio() : ctx.resume();
        if (promessa && typeof promessa.then === "function") {
          promessa.then(finalizar).catch(finalizar);
          return;
        }
      }
    } else if (typeof userStartAudio === "function") {
      const promessa = userStartAudio();
      if (promessa && typeof promessa.then === "function") {
        promessa.then(finalizar).catch(finalizar);
        return;
      }
    }

    finalizar();
  }

  setHabilitado(ativo) {
    this.habilitado = Boolean(ativo);
    if (!this.habilitado) {
      this.pararTrilha();
    }
  }

  setVolume(valor) {
    this.volume = constrain(Number(valor), 0, 1);
    for (const [chave, som] of Object.entries(this.faixas)) {
      if (!som) continue;
      const vol = chave === "trilha" ? this.volume * 0.5 : this.volume;
      if (typeof som.setVolume === "function") {
        som.setVolume(vol);
      } else if ("volume" in som) {
        som.volume = vol;
      }
    }
  }

  iniciarTrilha() {
    this.trilhaDesejada = true;
    if (!this.habilitado) return;

    this.desbloquearAudio(() => {
      if (!this.habilitado || !this.trilhaDesejada) return;
      const trilha = this.faixas.trilha;
      if (!trilha) return;

      if (typeof trilha.isLoaded === "function") {
        if (!trilha.isLoaded()) return;
        if (!trilha.isPlaying()) {
          trilha.setVolume(this.volume * 0.5);
          trilha.loop();
        }
        return;
      }

      if (typeof trilha.play === "function") {
        trilha.volume = this.volume * 0.5;
        trilha.loop = true;
        if (trilha.paused) {
          trilha.play().catch(() => {});
        }
      }
    });
  }

  pausarTrilha() {
    this.trilhaDesejada = false;
    const trilha = this.faixas.trilha;
    if (!trilha) return;

    if (typeof trilha.isPlaying === "function") {
      if (trilha.isPlaying()) trilha.pause();
    } else if (typeof trilha.pause === "function") {
      trilha.pause();
    }
  }

  pararTrilha() {
    this.trilhaDesejada = false;
    const trilha = this.faixas.trilha;
    if (!trilha) return;

    if (typeof trilha.isPlaying === "function") {
      if (trilha.isPlaying()) trilha.stop();
    } else if (typeof trilha.pause === "function") {
      trilha.pause();
      trilha.currentTime = 0;
    }
  }

  tocarEfeito(chave) {
    if (!this.habilitado) return;

    let som = this.faixas[chave];
    if (!som && chave === "powerup") {
      som = this.faixas.tiro;
    }
    if (!som) return;

    if (typeof som.isLoaded === "function") {
      this.desbloquearAudio(() => {
        if (!this.habilitado || !som.isLoaded()) return;
        som.setVolume(this.volume);
        som.play();
      });
      return;
    }

    if (typeof som.cloneNode === "function") {
      const instancia = som.cloneNode();
      instancia.volume = this.volume;
      instancia.play().catch(() => {});
    }
  }

  tocarTiro() {
    this.tocarEfeito("tiro");
  }

  tocarSuperLeque() {
    this.tocarEfeito("superLeque");
  }

  tocarSuperCanhao() {
    this.tocarEfeito("superCanhao");
  }

  tocarExplosao() {
    this.tocarEfeito("explosao");
  }

  tocarDano() {
    this.tocarEfeito("dano");
  }

  tocarChefe() {
    this.tocarEfeito("chefe");
  }

  tocarBossDefeat() {
    if (this.faixas.bossDefeat) {
      this.tocarEfeito("bossDefeat");
    } else {
      this.tocarExplosao();
    }
  }

  tocarPowerUp() {
    this.tocarEfeito("powerup");
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = Soms;
}
