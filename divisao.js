
let player = JSON.parse(localStorage.getItem("mathkids"));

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
let currentRound = null;
let selectedCells = [];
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
const checkBtn = document.getElementById("checkBtn");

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

function generateDivision(){

    let divisor;
    let result;
    let dividend;

    do{

        divisor = Math.floor(Math.random()*8)+2;

        result = Math.floor(Math.random()*8)+2;

        dividend = divisor * result;

    }while(dividend>81);

    return{
        divisor,
        dividend,
        result
    };

}

function createBoard(values){

    const board=document.createElement("div");

    board.className="board";

    values.forEach(value=>{

        const cell=document.createElement("div");

        cell.className="cell";

        cell.innerText=value;

        cell.title=value;

        cell.dataset.value=value;

        cell.addEventListener("click",()=>{

            if(board.classList.contains("locked"))
                return;

            if(cell.classList.contains("selected")){

                cell.classList.remove("selected");

                selectedCells=
                    selectedCells.filter(c=>c!==cell);

                return;

            }

            const limit =
                phase === 1 ? 1 : 2;

            if(selectedCells.length >= limit)
                return;

            cell.classList.add("selected");

            selectedCells.push(cell);

            // Fase 3 verifica automaticamente

            if(phase===3 && selectedCells.length===2){

                setTimeout(()=>{

                    verify();

            },300);

            }

        });

        board.appendChild(cell);

    });

    return board;

}

function clearSelections(){

    selectedCells=[];

    document
    .querySelectorAll(".cell")
    .forEach(c=>c.classList.remove("selected"));

}

function shuffle(array){

    for(let i=array.length-1;i>0;i--){

        const j=Math.floor(Math.random()*(i+1));

        [array[i],array[j]]=[array[j],array[i]];

    }

    return array;

}


function generateUniqueMatrix(correctNumbers, phaseData){

    while(true){

        let numbers = [...correctNumbers];

        while(numbers.length < 9){

            const n = Math.floor(Math.random()*80)+2;

            if(numbers.includes(n))
                continue;

            numbers.push(n);

        }

        shuffle(numbers);

        if(hasUniqueSolution(numbers, phaseData))
            return numbers;

    }

}

function hasUniqueSolution(matrix, phaseData){

    // ==========================
    // FASE 1
    // ==========================

    if(phaseData.phase === 1){

        let count = 0;

        matrix.forEach(n=>{

            if(n % phaseData.divisor === 0)
                count++;

        });

        return count === 1;

    }

    // ==========================
    // FASE 2
    // ==========================

    if(phaseData.phase === 2){

        let count = 0;

        for(let i=0;i<matrix.length;i++){

            for(let j=0;j<matrix.length;j++){

                if(i===j)
                    continue;

                if(matrix[i] / matrix[j] === phaseData.result){

                    count++;

                }

            }

        }

        return count===1;

    }

    return true;

}

function startRound() {

  boards.innerHTML = "";
  if (phase === 3) {
    checkBtn.style.display = "none";
    } else {
        checkBtn.style.display = "inline-block";
    }
  boards.classList.remove("phase3");

  message.innerText = "";
  message.className = "";

  attempts = 1;
  answers = [];
  selectedCells = [];
  currentRound = null;

  // ===========================
  // FASE 1
  // ===========================

  if (phase === 1) {

    const op = generateDivision();

    currentRound = {
      phase: 1,
      divisor: op.divisor,
      dividend: op.dividend,
      result: op.result
    };

    const matrix = generateUniqueMatrix(
    [op.dividend],
    currentRound
    );

    question.innerHTML =
    `
    Qual destes números pode ser dividido por
    <b>${op.divisor}</b>
    sem sobrar nada?
    `;

    boards.appendChild(createBoard(matrix));

    return;
  }

    // ===========================
    // FASE 2
    // ===========================

    if (phase === 2) {

        let op;

        do{

            op = generateDivision();

        }while(op.result > 8);

        currentRound = {

            phase:2,

            divisor:op.divisor,

            dividend:op.dividend,

            result:op.result

        };

        const matrix = generateUniqueMatrix(

            [

                op.dividend,

                op.divisor

            ],

            currentRound

        );

        question.innerHTML =

            `Encontre dois números cuja divisão resulte em <b>${op.result}</b>`;

        boards.appendChild(

            createBoard(matrix)

        );

        return;

    }

    // ===========================
    // FASE 3
    // ===========================

    if (phase === 3) {

        let op;

        do{

            op = generateDivision();

        }while(op.result < 2 || op.result > 9);

        currentRound = {

            phase:3,

            divisor:op.divisor,

            dividend:op.dividend,

            result:op.result

        };

        const matrix = generateUniqueMatrix(

            [

                op.dividend,

                op.divisor

            ],

            currentRound

        );

        question.innerHTML =

            `<b>? ÷ ? = ${op.result}</b>`;

        boards.appendChild(

            createBoard(matrix)

        );

        return;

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

  let correct = false;

  // ===========================
  // FASE 1
  // ===========================

  if (phase === 1) {

    if (selectedCells.length === 1) {

      const value =
        Number(selectedCells[0].dataset.value);

      correct =
        value === currentRound.dividend;

    }

    }

    // ===========================
    // FASE 2
    // ===========================

    if (phase === 2) {

        if (selectedCells.length === 2) {

            const values = selectedCells.map(c =>
                Number(c.dataset.value)
            );

            const a = values[0];
            const b = values[1];

            const maior = Math.max(a,b);
            const menor = Math.min(a,b);

            correct =

            maior===currentRound.dividend

            &&

            menor===currentRound.divisor;

        }

    }

    // ===========================
    // FASE 3
    // ===========================

    if (phase === 3) {

        if (selectedCells.length === 2) {

            const values = selectedCells.map(c =>
                Number(c.dataset.value)
            );

            const maior = Math.max(...values);

            const menor = Math.min(...values);

            correct =

                maior===currentRound.dividend

                &&

                menor===currentRound.divisor;

        }

    }

    // ===========================
    // RESULTADO
    // ===========================

    if (correct) {

        if (successSound) {
        successSound.currentTime = 0;
        successSound.play();
        }

        player.totalHits++;
        phaseHits++;

        if (attempts === 1) {

            player.coins += (phase === 3 ? 150 : 100);

        } else {

            player.coins += (phase === 3 ? 75 : 50);

        }

        animateCoins();
        animateCounter(player.coins);

        hits++;

        savePlayer();

        updateHeader();

        message.className = "success-msg";
        message.innerText = "🎉 Muito bem!";

        launchConfetti();

        document
        .querySelectorAll(".board")
        .forEach(board => {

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

  }

  else {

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
    
    if(phase===3){

        setTimeout(()=>{

            clearSelections();

        },500);

    }
    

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
    phaseHits = 0;
    phaseErrors = 0;

    document.getElementById("modal").classList.add("hidden");

    updateHeader();
    startRound();

  } else {

    player.unlockedLevel = Math.max(player.unlockedLevel, 2);

    savePlayer();

    alert(
        "🏆 PARABÉNS!\n\n" +
        "Você concluiu todas as operações do MathKids!"
    );

    window.location.href = "index.html";

  }

};

document.getElementById("playAgain").onclick = () => {
  phase = 1;
  hits = 0;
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
      // maintainAspectRatio: false,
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
