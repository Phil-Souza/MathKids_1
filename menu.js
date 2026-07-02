// Estado inicial do progresso
const progressoPadrao = {
    soma: true,
    subtracao: false,
    multiplicacao: false,
    divisao: false
};

// Carrega ou cria o progresso
let progresso = JSON.parse(localStorage.getItem("mathkids_progress"));

if (!progresso) {
    progresso = progressoPadrao;
    localStorage.setItem("mathkids_progress", JSON.stringify(progresso));
}

// Configuração dos cards
const operacoes = [
    {
        nome: "soma",
        card: ".soma",
        link: "soma.html"
    },
    {
        nome: "subtracao",
        card: ".subtracao",
        link: "sub.html"
    },
    {
        nome: "multiplicacao",
        card: ".multiplicacao",
        link: "mult.html"
    },
    {
        nome: "divisao",
        card: ".divisao",
        link: "divisao.html"
    }
];

operacoes.forEach(op => {

    const card = document.querySelector(op.card);

    const botao = card.querySelector(".btn-jogar");

    if (progresso[op.nome]) {

        botao.href = op.link;

    } else {

        botao.href = "#";

        botao.innerHTML = "🔒 Bloqueado";

        card.classList.add("locked");

        botao.addEventListener("click", e => {

            e.preventDefault();

            alert("Complete a operação anterior para desbloquear esta.");

        });

    }

});