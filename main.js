// ===== JOGO DO LABIRINTO =====

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const COLS = 15;    
const LINHAS = 15; 
const TAM = 40;    

canvas.width = COLS * TAM;
canvas.height = LINHAS * TAM;

let labirinto = [];                       
let jogador = { col: 0, lin: 0 };          
const chegada = { col: COLS - 1, lin: LINHAS - 1 };
let venceu = false;
let passos = 0;
let tempo = 0;
let cronometro = null;

function criarCelula(col, lin) {
    return {
        col: col,
        lin: lin,
        paredes: { cima: true, dir: true, baixo: true, esq: true },
        visitado: false
    };
}

// gera o labirinto usando o algoritmo "backtracking" (mesmo do original)
function gerarLabirinto() {
    labirinto = [];
    for (let lin = 0; lin < LINHAS; lin++) {
        let linha = [];
        for (let col = 0; col < COLS; col++) {
            linha.push(criarCelula(col, lin));
        }
        labirinto.push(linha);
    }

    let pilha = [];
    let atual = labirinto[0][0];
    atual.visitado = true;

    while (true) {
        let vizinhos = vizinhosNaoVisitados(atual);

        if (vizinhos.length > 0) {
            let proximo = vizinhos[Math.floor(Math.random() * vizinhos.length)];
            removerParede(atual, proximo);
            pilha.push(atual);
            atual = proximo;
            atual.visitado = true;
        } else if (pilha.length > 0) {
            atual = pilha.pop();
        } else {
            break;
        }
    }
}


function vizinhosNaoVisitados(celula) {
    let lista = [];
    let { col, lin } = celula;

    if (lin > 0        && !labirinto[lin - 1][col].visitado) lista.push(labirinto[lin - 1][col]); // cima
    if (col < COLS - 1 && !labirinto[lin][col + 1].visitado) lista.push(labirinto[lin][col + 1]); // direita
    if (lin < LINHAS-1 && !labirinto[lin + 1][col].visitado) lista.push(labirinto[lin + 1][col]); // baixo
    if (col > 0        && !labirinto[lin][col - 1].visitado) lista.push(labirinto[lin][col - 1]); // esquerda

    return lista;
}

function removerParede(a, b) {
    let difCol = b.col - a.col;
    let difLin = b.lin - a.lin;

    if (difCol === 1)  { a.paredes.dir = false;   b.paredes.esq = false; }
    if (difCol === -1) { a.paredes.esq = false;   b.paredes.dir = false; }
    if (difLin === 1)  { a.paredes.baixo = false; b.paredes.cima = false; }
    if (difLin === -1) { a.paredes.cima = false;  b.paredes.baixo = false; }
}

function calcularSolucao() {
    let fila = [[labirinto[jogador.lin][jogador.col]]];
    let visitados = new Set([jogador.lin * COLS + jogador.col]);

    while (fila.length > 0) {
        let caminho = fila.shift();
        let celula = caminho[caminho.length - 1];

        if (celula.col === chegada.col && celula.lin === chegada.lin) {
            return caminho;
        }

        let vizinhos = [];
        if (!celula.paredes.cima  && celula.lin > 0)        vizinhos.push(labirinto[celula.lin - 1][celula.col]);
        if (!celula.paredes.dir   && celula.col < COLS - 1) vizinhos.push(labirinto[celula.lin][celula.col + 1]);
        if (!celula.paredes.baixo && celula.lin < LINHAS-1) vizinhos.push(labirinto[celula.lin + 1][celula.col]);
        if (!celula.paredes.esq   && celula.col > 0)        vizinhos.push(labirinto[celula.lin][celula.col - 1]);

        for (let vizinho of vizinhos) {
            let id = vizinho.lin * COLS + vizinho.col;
            if (!visitados.has(id)) {
                visitados.add(id);
                fila.push([...caminho, vizinho]);
            }
        }
    }
    return null;
}

function desenhar(caminhoSolucao = null) {
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // caminho da dica (verde, atrás de tudo)
    if (caminhoSolucao) {
        ctx.strokeStyle = "#2ecc71";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        caminhoSolucao.forEach((c, i) => {
            let x = c.col * TAM + TAM / 2;
            let y = c.lin * TAM + TAM / 2;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
    }

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.beginPath();

    for (let lin = 0; lin < LINHAS; lin++) {
        for (let col = 0; col < COLS; col++) {
            let c = labirinto[lin][col];
            let x = col * TAM;
            let y = lin * TAM;

            if (c.paredes.cima)  { ctx.moveTo(x, y);         ctx.lineTo(x + TAM, y); }
            if (c.paredes.dir)   { ctx.moveTo(x + TAM, y);   ctx.lineTo(x + TAM, y + TAM); }
            if (c.paredes.baixo) { ctx.moveTo(x, y + TAM);   ctx.lineTo(x + TAM, y + TAM); }
            if (c.paredes.esq)   { ctx.moveTo(x, y);         ctx.lineTo(x, y + TAM); }
        }
    }
    ctx.stroke();

    ctx.font = "30px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // chegada (casinha)
    ctx.fillText("🏠", chegada.col * TAM + TAM / 2, chegada.lin * TAM + TAM / 2);
    // jogador (emoji)
    ctx.fillText("🗿", jogador.col * TAM + TAM / 2, jogador.lin * TAM + TAM / 2);
}

function mover(direcao) {
    if (venceu) return;

    let celula = labirinto[jogador.lin][jogador.col];
    let moveu = false;

    if (direcao === "cima" && !celula.paredes.cima) {
        jogador.lin--; moveu = true;
    } else if (direcao === "baixo" && !celula.paredes.baixo) {
        jogador.lin++; moveu = true;
    } else if (direcao === "esq" && !celula.paredes.esq) {
        jogador.col--; moveu = true;
    } else if (direcao === "dir" && !celula.paredes.dir) {
        jogador.col++; moveu = true;
    }

    if (moveu) {
        passos++;
        document.getElementById("passos").innerText = passos;
        desenhar();
        verificarVitoria();
    }
}

function verificarVitoria() {
    if (jogador.col === chegada.col && jogador.lin === chegada.lin) {
        venceu = true;
        clearInterval(cronometro);
        document.getElementById("msg").innerText =
            `🎉 Parabéns! Você chegou em ${tempo}s com ${passos} passos!`;

        desenhar();
        ctx.font = "60px Arial";
        ctx.fillText("🥳", canvas.width / 2, canvas.height / 2);
    }
}

function mostrarDica() {
    if (venceu) return;
    let solucao = calcularSolucao();
    if (solucao) desenhar(solucao);
}

function iniciar() {
    jogador = { col: 0, lin: 0 };
    venceu = false;
    passos = 0;
    tempo = 0;
    document.getElementById("passos").innerText = "0";
    document.getElementById("tempo").innerText = "0s";
    document.getElementById("msg").innerText = "";

    clearInterval(cronometro);
    cronometro = setInterval(() => {
        tempo++;
        document.getElementById("tempo").innerText = tempo + "s";
    }, 1000);

    gerarLabirinto();
    desenhar();
}

document.getElementById("cima").addEventListener("click", () => mover("cima"));
document.getElementById("baixo").addEventListener("click", () => mover("baixo"));
document.getElementById("esq").addEventListener("click", () => mover("esq"));
document.getElementById("dir").addEventListener("click", () => mover("dir"));
document.getElementById("reiniciar").addEventListener("click", iniciar);
document.getElementById("dica").addEventListener("click", mostrarDica);

const TECLAS = {
    ArrowUp: "cima",
    ArrowDown: "baixo",
    ArrowLeft: "esq",
    ArrowRight: "dir"
};

document.addEventListener("keydown", (evento) => {
    let direcao = TECLAS[evento.key];
    if (direcao) {
        evento.preventDefault(); // impede a página de rolar junto
        mover(direcao);
    }
});

// começa o jogo
iniciar();