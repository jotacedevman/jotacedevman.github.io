// Variáveis e objetos globais
let nave;
let fases;
let interfaceJogo;
let controle;
let soms;
let balas = [];
let estadoJogo = "MENU"; // "MENU" | "JOGANDO" | "PAUSADO" | "GAMEOVER"

let opcoes = {
  mostrarHitbox: true,
  usarBrilho: true,
  somAtivo: true,
  tiroAutomatico: false,
  volume: 0.6,
  inimigosIniciais: 100
};

function setup() {
  // Canvas ajustado em 80% da tela disponível
  const largura = floor(windowWidth * 0.8);
  const altura = floor(windowHeight * 0.8);
  const canvas = createCanvas(largura, altura);
  canvas.parent("container-jogo");

  controle = new Controle();
  soms = new Soms();
  soms.carregar();

  interfaceJogo = new Interface({
    aoIniciar: () => {
      controle.limparEstado();
      soms.desbloquearAudio();
      inicializarObjetos();
      estadoJogo = "JOGANDO";
      soms.iniciarTrilha();
    },
    aoRetomar: () => {
      controle.limparEstado();
      soms.desbloquearAudio();
      estadoJogo = "JOGANDO";
      soms.iniciarTrilha();
    },
    aoVoltarMenu: () => {
      controle.limparEstado();
      soms.pararTrilha();
      inicializarObjetos();
      estadoJogo = "MENU";
    },
    aoReiniciar: () => {
      controle.limparEstado();
      soms.desbloquearAudio();
      inicializarObjetos();
      estadoJogo = "JOGANDO";
      soms.iniciarTrilha();
    },
    aoAlterarDificuldade: (qtdInimigos) => {
      opcoes.inimigosIniciais = qtdInimigos;
    },
    aoAlterarOpcoes: (novasOpcoes) => {
      opcoes = novasOpcoes;
      soms.setHabilitado(opcoes.somAtivo);
      soms.setVolume(opcoes.volume);
    }
  });

  opcoes = interfaceJogo.obterOpcoes();
  soms.setHabilitado(opcoes.somAtivo);
  soms.setVolume(opcoes.volume);
  inicializarObjetos();
}

function inicializarObjetos() {
  balas = [];
  nave = new Nave(width / 2, height - 70);
  fases = new Fases(nave.tamanho, opcoes.inimigosIniciais);
}

function draw() {
  const animarFundo = estadoJogo !== "PAUSADO";
  // Fundo preto com estrelas brancas ativo em todos os estados
  fases.desenharFundo(animarFundo);

  if (controle.pausaAcionada()) {
    if (estadoJogo === "JOGANDO") {
      estadoJogo = "PAUSADO";
      soms.pausarTrilha();
      interfaceJogo.mostrarPausa();
    } else if (estadoJogo === "PAUSADO") {
      estadoJogo = "JOGANDO";
      interfaceJogo.ocultarTudo();
      soms.iniciarTrilha();
    }
  }

  if (estadoJogo === "PAUSADO") {
    renderizarCena();
    return;
  }

  if (estadoJogo !== "JOGANDO") {
    return;
  }

  // Atualizações de tela e variáveis
  nave.atualizar(balas, controle, soms, opcoes.tiroAutomatico);
  fases.atualizar(nave, balas, soms);

  // Renderização
  renderizarCena();

  // Verificar de derrota
  if (nave.vida <= 0) {
    estadoJogo = "GAMEOVER";
    soms.pararTrilha();
    interfaceJogo.mostrarGameOver(fases.pontuacao, fases.faseAtual, fases.inimigosDestruidos);
  }
}

// Desenho (Render) de tela
function renderizarCena() {
  for (const bala of balas) {
    bala.desenhar(opcoes.usarBrilho, opcoes.mostrarHitbox);
  }
  fases.desenharElementos(opcoes.mostrarHitbox, opcoes.usarBrilho);
  nave.desenhar(opcoes.mostrarHitbox, opcoes.usarBrilho);
  fases.desenharHUD(nave);
}

// Ajuste do canvas e limites da janela
function windowResized() {
  resizeCanvas(floor(windowWidth * 0.8), floor(windowHeight * 0.8));
  if (fases) {
    fases.gerarEstrelas();
  }
  if (nave) {
    nave.limitarAosLimites();
  }
}
