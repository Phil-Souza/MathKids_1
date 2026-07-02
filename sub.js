let player = null;

try {
  player = JSON.parse(localStorage.getItem("mathkids_subtracao"));
} catch (error) {
  player = null;
}

let progress = JSON.parse(localStorage.getItem("mathkids_progress"));

if (!progress) {
    progress = {
        soma: true,
        subtracao: false,
        multiplicacao: false,
        divisao: false
    };
}

if (!player) {
  player = {
    coins: 0,
    unlockedLevel: 1,
    totalHits: 0,
    totalErrors: 0
  };
}

player.coins = Number(player.coins) || 0;
player.unlockedLevel = Number(player.unlockedLevel) || 1;
player.totalHits = Number(player.totalHits) || 0;
player.totalErrors = Number(player.totalErrors) || 0;

const MAX_PHASES = 3;
const HITS_TO_FINISH_PHASE = 3;

let phase = 1;
let hits = 0;
let attempts = 1;
let answers = [];
let currentRound = null;
let phaseHits = 0;
let phaseErrors = 0;
let chart = null;
let usedRoundKeys = {
  1: new Set(),
  2: new Set(),
  3: new Set()
};

const coinsEl = document.getElementById("coins");
const phaseEl = document.getElementById("phase");
const hitsEl = document.getElementById("hits");
const question = document.getElementById("question");
const boards = document.getElementById("boards");
const message = document.getElementById("message");
const title = document.getElementById("title");

const successSound = document.getElementById("successSound");
const errorSound = document.getElementById("errorSound");
const coinSound = document.getElementById("coinSound");

if (title) {
  title.innerText = "Subtração com quadrados";
}

updateHeader();
coinsEl.innerText = player.coins;
startRound();

function savePlayer() {
  localStorage.setItem("mathkids_subtracao", JSON.stringify(player));
}

function updateHeader() {
  phaseEl.innerText = phase;
  hitsEl.innerText = hits;
}

function playSound(sound) {
  if (!sound) return;

  sound.currentTime = 0;
  const playPromise = sound.play();

  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {});
  }
}

function animateCounter(newValue) {
  const start = parseInt(coinsEl.innerText, 10) || 0;
  const duration = 500;
  const startTime = performance.now();

  function update(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const current = Math.floor(start + (newValue - start) * progress);
    coinsEl.innerText = current;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getPhaseConfig() {

  if (phase === 1) {
    return {
      mode: "normal",
      boardSize: 3,
      minTotal: 3,
      maxTotal: 6,
      minRemove: 1,
      maxRemove: 3
    };
  }
  if (phase === 2) {
    return {
      mode: "missing",
      boardSize: 3,
      minTotal: 5,
      maxTotal: 9,
      minResult: 2,
      maxResult: 6
    };
  }
  return {
    mode: "normal",
    boardSize: 4,
    minTotal: 10,
    maxTotal: 16,
    minRemove: 4,
    maxRemove: 10
  };
}

function createBoard(size = 3) {
  const board = document.createElement("div");
  board.className = "board";
  board.dataset.size = size;

  if (size === 4) {
    board.classList.add("board-4x4");
  }

  for (let i = 0; i < size * size; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";

    cell.addEventListener("click", () => {
      if (board.classList.contains("locked")) return;
      cell.classList.toggle("selected");
    });

    board.appendChild(cell);
  }

  return board;
}

function fillBoard(board, total) {
  const cells = board.querySelectorAll(".cell");
  const limit = Math.min(total, cells.length);

  for (let i = 0; i < limit; i++) {
    cells[i].classList.add("selected");
  }
}

function getRoundKey(round) {
  if (round.mode === "missing") {
    return `missing-${round.total}-${round.result}`;
  }

  return `${round.total}-${round.remove}`;
}

function resetUsedRounds() {
  usedRoundKeys = {
    1: new Set(),
    2: new Set(),
    3: new Set()
  };
}

function generateNormalRound(config) {
  const total = randomInt(config.minTotal, config.maxTotal);
  const maxRemove = Math.min(config.maxRemove, total - 1);
  const minRemove = Math.min(config.minRemove, maxRemove);
  const remove = randomInt(minRemove, maxRemove);

  return {
    mode: "normal",
    total,
    remove,
    result: total - remove,
    boardSize: config.boardSize
  };
}

function generateMissingRound(config) {
  const total = randomInt(config.minTotal, config.maxTotal);
  const maxResult = Math.min(config.maxResult, total - 1);
  const minResult = Math.min(config.minResult, maxResult);
  const result = randomInt(minResult, maxResult);

  return {
    mode: "missing",
    total,
    remove: total - result,
    result,
    boardSize: config.boardSize
  };
}

function generateSubtraction() {
  const config = getPhaseConfig();

  if (config.mode === "missing") {
    return generateMissingRound(config);
  }

  return generateNormalRound(config);
}

function generateUniqueSubtraction() {
  for (let i = 0; i < 80; i++) {
    const round = generateSubtraction();
    const key = getRoundKey(round);

    if (!usedRoundKeys[phase].has(key)) {
      usedRoundKeys[phase].add(key);
      return round;
    }
  }

  usedRoundKeys[phase].clear();

  const round = generateSubtraction();
  usedRoundKeys[phase].add(getRoundKey(round));
  return round;
}

function startRound() {
  boards.innerHTML = "";
  boards.classList.remove("phase1", "phase2", "phase3", "phase4");
  boards.classList.add(`phase${phase}`);

  message.innerText = "";
  message.className = "";
  attempts = 1;
  answers = [];

  currentRound = generateUniqueSubtraction();
  answers = [currentRound.result];

  if (currentRound.mode === "missing") {
    question.innerHTML = `
      <span>${currentRound.total} - <b>?</b> = ${currentRound.result}</span>
      <small>Descubra quantos quadrados precisa desmarcar.</small>
    `;
  } else {
    question.innerHTML = `
      <span>${currentRound.total} - ${currentRound.remove} = ?</span>
      <small>Clique para desmarcar ${currentRound.remove} quadrado${currentRound.remove > 1 ? "s" : ""}.</small>
    `;
  }

  const board = createBoard(currentRound.boardSize);
  fillBoard(board, currentRound.total);
  boards.appendChild(board);
}

function animateCoins() {
  const target = document.querySelector(".coins");
  if (!target) return;

  const rect = target.getBoundingClientRect();

  for (let i = 0; i < 6; i++) {
    const coin = document.createElement("img");

    coin.src = "photos/moeda.png";
    coin.className = "coin-fly";

    coin.style.left = window.innerWidth / 2 + "px";
    coin.style.top = window.innerHeight / 2 + "px";

    coin.style.setProperty(
      "--dx",
      (rect.left - window.innerWidth / 2 + (Math.random() * 60 - 30)) + "px"
    );

    coin.style.setProperty(
      "--dy",
      (rect.top - window.innerHeight / 2 + (Math.random() * 60 - 30)) + "px"
    );

    document.body.appendChild(coin);
    setTimeout(() => coin.remove(), 1000);
  }

  playSound(coinSound);
}

function isAnswerCorrect() {
  const board = document.querySelector(".board");
  if (!board) return false;

  const remaining = board.querySelectorAll(".selected").length;
  return remaining === answers[0];
}

function showBoardSuccess() {
  document.querySelectorAll(".board").forEach(board => {
    board.classList.add("board-success");

    setTimeout(() => {
      board.classList.remove("board-success");
    }, 900);
  });
}

function verify() {
  const correct = isAnswerCorrect();

  if (correct) {
    playSound(successSound);

    player.totalHits++;
    phaseHits++;

    if (attempts === 1) {
      player.coins += 100;
    } else {
      player.coins += 50;
    }

    animateCoins();
    animateCounter(player.coins);

    hits++;

    savePlayer();
    updateHeader();

    message.className = "success-msg";
    message.innerText = "🎉 Muito bem!";

    launchConfetti();
    showBoardSuccess();

    if (hits >= HITS_TO_FINISH_PHASE) {
      setTimeout(() => finishPhase(), 1000);
      return;
    }

    setTimeout(startRound, 1200);
    return;
  }

  playSound(errorSound);

  attempts++;
  player.totalErrors++;
  phaseErrors++;

  savePlayer();

  message.className = "error-msg";
  message.innerText = "❌ Tente novamente!";
}

document.getElementById("checkBtn").onclick = verify;

function finishPhase() {
  document.getElementById("modal").classList.remove("hidden");

  document.getElementById("modalTitle").innerText =
    `Fase ${phase} concluída! 🎉`;

  document.getElementById("nextPhase").innerText =
    phase === MAX_PHASES ? "Finalizar" : "Próxima fase";

  drawChart();
}

document.getElementById("nextPhase").onclick = () => {

  if (phase < MAX_PHASES) {

    phase++;
    hits = 0;
    phaseHits = 0;
    phaseErrors = 0;

    document.getElementById("modal").classList.add("hidden");

    updateHeader();
    startRound();
    return;
  }

  // Desbloqueia a Multiplicação
  progress.multiplicacao = true;

  localStorage.setItem(
    "mathkids_progress",
    JSON.stringify(progress)
  );

  player.unlockedLevel = Math.max(player.unlockedLevel, 2);
  savePlayer();

  alert("🎉 Parabéns!\n\nVocê desbloqueou a MULTIPLICAÇÃO!");

  window.location.href = "index.html";

};

document.getElementById("playAgain").onclick = () => {
  phase = 1;
  hits = 0;
  phaseHits = 0;
  phaseErrors = 0;
  resetUsedRounds();

  document.getElementById("modal").classList.add("hidden");

  updateHeader();
  startRound();
};

function drawChart() {
  if (chart) chart.destroy();

  const canvas = document.getElementById("chart");
  canvas.width = 300;
  canvas.height = 300;

  if (phaseErrors === 0) {
    document.getElementById("modalTitle").innerText =
      `Fase ${phase} concluída! 🎉\nAcertou tudo de primeira!`;
  }

  chart = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels: ["Acertos", "Erros"],
      datasets: [{
        data: [phaseHits, phaseErrors],
        backgroundColor: ["#35c2ff", "#f44336"],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom"
        }
      }
    }
  });
}

function launchConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const pieces = [];

  for (let i = 0; i < 120; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -20,
      size: Math.random() * 10 + 5,
      speed: Math.random() * 5 + 2,
      color: `hsl(${Math.random() * 360},90%,60%)`
    });
  }

  let frame = 0;

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces.forEach(piece => {
      piece.y += piece.speed;
      ctx.fillStyle = piece.color;
      ctx.fillRect(piece.x, piece.y, piece.size, piece.size);
    });

    frame++;

    if (frame < 180) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  animate();
}
