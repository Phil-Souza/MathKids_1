
let player = JSON.parse(localStorage.getItem("mathkids"));
let progress = JSON.parse(localStorage.getItem("mathkids_progress"));
let usedPhase2 = [];
let usedPhase3 = [];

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

player.coins = player.coins || 0;
player.unlockedLevel = player.unlockedLevel || 1;
player.totalHits = player.totalHits || 0;
player.totalErrors = player.totalErrors || 0;

let phase = 1;
let hits = 0;
let attempts = 1;
let answers = [];
let usedPhase1 = [];
let phaseHits = 0;
let phaseErrors = 0;
let chart = null;

const coinsEl = document.getElementById("coins");
const phaseEl = document.getElementById("phase");
const hitsEl = document.getElementById("hits");
const question = document.getElementById("question");
const boards = document.getElementById("boards");
const message = document.getElementById("message");

const successSound = document.getElementById("successSound");
const errorSound = document.getElementById("errorSound");
const coinSound = document.getElementById("coinSound");

updateHeader();
coinsEl.innerText = player.coins;
startRound();

function savePlayer() {
  localStorage.setItem("mathkids", JSON.stringify(player));
}

function updateHeader() {
  phaseEl.innerText = phase;
  hitsEl.innerText = hits;
}

function animateCounter(newValue) {
  const start = parseInt(coinsEl.innerText) || 0;
  const duration = 500;
  const startTime = performance.now();

  function update(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const current = Math.floor(start + (newValue - start) * progress);
    coinsEl.innerText = current;

    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

function randomNumber() {
  return Math.floor(Math.random() * 8) + 2;
}

function createBoard() {
  const board = document.createElement("div");
  board.className = "board";

  for (let i = 0; i < 9; i++) {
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

  for (let i = 0; i < total; i++) {
    cells[i].classList.add("selected");
  }
}

function startRound() {
  boards.innerHTML = "";
  boards.classList.remove("phase3");
  message.innerText = "";
  message.className = "";
  attempts = 1;
  answers = [];


    if (phase === 1) {

        let n;

        do {
            n = Math.floor(Math.random() * 4) + 2;
        } while (usedPhase1.includes(n));

        usedPhase1.push(n);

        answers = [n, n];

        question.innerHTML =
            `2 × ${n}<br><small>Marque ${n} quadrados em cada tabuleiro</small>`;

        boards.appendChild(createBoard());
        boards.appendChild(createBoard());
    }


    if (phase === 2) {

    let n;

    do {
        n = Math.floor(Math.random() * 3) + 2;
    } while (usedPhase2.includes(n));

    usedPhase2.push(n);

    answers = [n, n, n * 2];

    question.innerHTML = `2 × ${n} = ?`;

    const b1 = createBoard();
    const b2 = createBoard();
    const b3 = createBoard();

    fillBoard(b1, n);
    fillBoard(b2, n);

    b1.classList.add("locked");
    b2.classList.add("locked");

    boards.appendChild(b1);
    boards.appendChild(b2);
    boards.appendChild(b3);
    }

    if (phase === 3) {

    boards.classList.add("phase3");

    let n1;
    let n2;
    let conta;

    do {

        n1 = Math.floor(Math.random() * 3) + 2;
        n2 = Math.floor(Math.random() * 2) + 2;

        // Trata 2x4 e 4x2 como a mesma conta
        conta = [n1, n2].sort((a, b) => a - b).join("x");

    } while (
        n1 * n2 > 9 ||
        usedPhase3.includes(conta)
    );

    usedPhase3.push(conta);

    answers = [n1, n2, n1 * n2];

    question.innerHTML = `${n1} × ${n2} = ?`;

    const b1 = createBoard();
    const b2 = createBoard();
    const b3 = createBoard();

    fillBoard(b1, n1);
    fillBoard(b2, n2);

    b1.classList.add("locked");
    b2.classList.add("locked");

    boards.appendChild(b1);
    boards.appendChild(b2);
    boards.appendChild(b3);
    }
}

function animateCoins() {
  const target = document.querySelector(".coins");
  const rect = target.getBoundingClientRect();

  for (let i = 0; i < 6; i++) {
    const coin = document.createElement("img");

    coin.src = "photos/moeda.png";
    coin.className = "coin-fly";

    coin.style.left = window.innerWidth / 2 + "px";
    coin.style.top = window.innerHeight / 2 + "px";

    coin.style.setProperty("--dx",
      (rect.left - window.innerWidth / 2 + (Math.random() * 60 - 30)) + "px");

    coin.style.setProperty("--dy",
      (rect.top - window.innerHeight / 2 + (Math.random() * 60 - 30)) + "px");

    document.body.appendChild(coin);

    setTimeout(() => coin.remove(), 1000);
  }

  if (coinSound) {
    coinSound.currentTime = 0;
    coinSound.play();
  }
}

function verify() {
  const allBoards = document.querySelectorAll(".board");

  let correct = true;

  allBoards.forEach((board, index) => {
    // if (phase === 3 && index < 2) return;
    if ((phase === 2 || phase === 3) && index < 2) return;

    const qtd = board.querySelectorAll(".selected").length;

    if (qtd !== answers[index]) correct = false;
  });

  if (correct) {
    if (successSound) {
      successSound.currentTime = 0;
      successSound.play();
    }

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

    document.querySelectorAll(".board").forEach(board => {
      board.classList.add("board-success");

      setTimeout(() => {
        board.classList.remove("board-success");
      }, 900);
    });

    if (hits >= 3) {
      setTimeout(() => finishPhase(), 1000);
      return;
    }

    setTimeout(startRound, 1200);
  } else {
    if (errorSound) {
      errorSound.currentTime = 0;
      errorSound.play();
    }

    attempts++;
    player.totalErrors++;
    phaseErrors++;

    savePlayer();

    message.className = "error-msg";
    message.innerText = "❌ Tente novamente!";
  }
}

document.getElementById("checkBtn").onclick = verify;

function finishPhase() {
  document.getElementById("modal").classList.remove("hidden");

  document.getElementById("modalTitle").innerText =
    `Fase ${phase} concluída! 🎉`;

  document.getElementById("nextPhase").innerText =
    phase === 3 ? "Desbloquear novo nível" : "Próxima fase";

  drawChart();
  
}

document.getElementById("nextPhase").onclick = () => {

  if (phase < 3) {

    phase++;
    hits = 0;
    usedPhase1 = [];
    phaseHits = 0;
    phaseErrors = 0;

    document.getElementById("modal").classList.add("hidden");

    updateHeader();
    startRound();

  } else {

    // Desbloqueia a Divisão
    progress.divisao = true;

    localStorage.setItem(
      "mathkids_progress",
      JSON.stringify(progress)
    );

    player.unlockedLevel = Math.max(player.unlockedLevel, 2);

    savePlayer();

    alert("🎉 Parabéns!\n\nVocê desbloqueou a DIVISÃO!");

    window.location.href = "index.html";

  }

};

document.getElementById("playAgain").onclick = () => {

    phase = 1;
    hits = 0;

    usedPhase1 = [];
    usedPhase2 = [];
    usedPhase3 = [];

    phaseHits = 0;
    phaseErrors = 0;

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

  chart = new Chart(document.getElementById("chart"), {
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

    pieces.forEach(p => {
      p.y += p.speed;

      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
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
