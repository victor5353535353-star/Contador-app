import { Storage } from './storage.js';

const pays = document.querySelector('.payarea');
const finance = document.querySelector('.finance');
const dp = document.querySelector('.dp');
const sp = document.querySelector('.sp');
const rp = document.querySelector('.rp');
const btnExtention = document.querySelector('.btnextention');
const addbtn = document.getElementById('addbtn');
const nome = document.getElementById('namepay');
const value = document.getElementById('valuepay');
const required = document.querySelector('.required');
const saldoMode = document.querySelector('.saldoColor');
const dividaMode = document.querySelector('.dividaColor');

let isAnimation = false;
let extention = false;
let dividaGlobal = 0;
let saldoGlobal = 0;
let restante = 0;
let mode = true;

// Variáveis para controlar os intervalos ativos
let intervalDP, intervalSP, intervalRP;

let listD = [];
let listM = [];
let formMilhar = {
    "7": "M",
    "10": "B",
    "13": "T",
    "16": "Q"
}

const h3M = document.getElementById('h3-modal');
const adicionar = document.getElementById('btn-confirm');
const valuelongR = document.getElementById('valuelongR');
const namelongR = document.getElementById('namelongR');

saldoMode.addEventListener('click', () => {
    dividaMode.id = '';
    saldoMode.id = 'active';
    mode = true;
    nome.placeholder = "Nome da entrada";
    value.placeholder = "Saldo";

    h3M.textContent = "Entrada recorrente:";
    adicionar.textContent = "Adicionar pagamento";
    namelongR.placeholder = "Nome da entrada";
    valuelongR.placeholder = "saldo";
    
    required.style.display = 'none';
    required.textContent = "Insirsa o nome e valor da entrada !";
    document.querySelectorAll('.div').forEach(n => n.style.display = 'none');
    document.querySelectorAll('.pay').forEach(e => e.style.display = 'flex');
});

dividaMode.addEventListener('click', () => {
    dividaMode.id = 'active';
    saldoMode.id = '';
    mode = false;
    nome.placeholder = "Nome da dívida";
    value.placeholder = "Gasto";
    
    h3M.textContent = "Dívida recorrente:";
    adicionar.textContent = "Adicionar dívida";
    namelongR.placeholder = "Nome da Dívida";
    valuelongR.placeholder = "gasto";
    
    required.style.display = 'none';
    required.textContent = "Insirsa o nome e valor do gasto !";
    document.querySelectorAll('.pay').forEach(n => n.style.display = 'none');
    document.querySelectorAll('.div').forEach(e => e.style.display = 'flex');
});

const formatarMoeda = (valor) => {
    const moedaPadrao = valor.toLocaleString('pt-BR', { 
        style: 'currency', 
        currency: 'BRL', 
        minimumFractionDigits: valor % 1 === 0 ? 0 : 2 
    });
    const milhar = (valor === 0) ? 1 : Math.floor(Math.log10(Math.abs(valor))) + 1;
    const chave = Math.floor((milhar - 1) / 3) * 3 + 1;
    
    if (milhar < 7 || extention === true) return moedaPadrao;
    return "R$ " + (valor / (10 ** (milhar - 1))).toFixed(1).replace('.', ',') + formMilhar[chave];
}

btnExtention.addEventListener('click', () => {
    extention = !extention;
    btnExtention.textContent = extention ? ">" : "<";
    dp.textContent = formatarMoeda(dividaGlobal);
    sp.textContent = formatarMoeda(saldoGlobal);
    rp.textContent = formatarMoeda(restante);
});

const animarMoney = (objetivo, valorAtual, text) => {
    // Cancela intervalo anterior do campo específico
    if (text === dp) { clearInterval(intervalDP); dividaGlobal = objetivo; }
    else if (text === sp) { clearInterval(intervalSP); saldoGlobal = objetivo; }
    else if (text === rp) { clearInterval(intervalRP); restante = objetivo; }

    isAnimation = true;
    let addStep = (objetivo - valorAtual) / 10;
    
    let contador = setInterval(() => {
        if (Math.abs(objetivo - valorAtual) > 0.01) {
            valorAtual += addStep;
            text.textContent = formatarMoeda(valorAtual);
        } else {
            valorAtual = objetivo;
            text.textContent = formatarMoeda(valorAtual);
            clearInterval(contador);
            isAnimation = false;

            Storage.salvar({
                dividaList: listD,
                moneyList: listM,
                divida: dividaGlobal,
                saldo: saldoGlobal
            });
        }
    }, 30);

    // Salva o novo intervalo
    if (text === dp) intervalDP = contador;
    else if (text === sp) intervalSP = contador;
    else if (text === rp) intervalRP = contador;
};

function criarElementoGasto(vnome, valorNumerico, tipo) {
    let exib = (tipo === "saldo") ? "pay" : "div";
    const newR = document.createElement('div');
    newR.classList.add(exib, 'resource');
    
    newR.style.display = (mode && tipo === "saldo") || (!mode && tipo === "divida") ? 'flex' : 'none';

    const horaRegistro = new Date().toLocaleString('pt-BR', {
        day: '2-digit', month: '2-digit', year: 'numeric'
    });

    newR.innerHTML = `
      <div class="info">
       <div><p>${vnome}</p><p>${formatarMoeda(valorNumerico)}</p></div>
       <span>${horaRegistro}</span>
     </div>
     <button class="excluirbtn">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M3 6H5H21" stroke="currentColor" stroke-width="2"/><path d="M8 6V4C8 3.4 8.2 3 8.6 2.6 9 2.2 9.5 2 10 2H14C14.5 2 15 2.2 15.4 2.6 15.8 3 16 3.4 16 4V6M19 6V20C19 20.5 18.8 21 18.4 21.4 18 21.8 17.5 22 17 22H7C6.5 22 6 21.8 5.6 21.4 5.2 21 5 20.5 5 20V6H19Z" stroke="currentColor" stroke-width="2"/><path d="M10 11V17M14 11V17" stroke="currentColor" stroke-width="2"/></svg>
     </button>`;
    
    pays.appendChild(newR);

    newR.querySelector('.excluirbtn').addEventListener('click', () => {
        if (isAnimation) return;
        
        const valorAntigoDP = dividaGlobal;
        const valorAntigoSP = saldoGlobal;
        const valorAntigoRP = restante;

        if (tipo === "divida") {
            listD = listD.filter(g => g.nome !== vnome);
            animarMoney(dividaGlobal - valorNumerico, valorAntigoDP, dp);
        } else {
            listM = listM.filter(g => g.nome !== vnome);
            animarMoney(saldoGlobal - valorNumerico, valorAntigoSP, sp); 
        }
        
        // Atualiza restante baseado nos novos valores globais
        animarMoney(saldoGlobal - dividaGlobal, valorAntigoRP, rp);
        
        newR.classList.add('excluir');
        setTimeout(() => newR.remove(), 500);
    });
}

window.addEventListener('load', () => {
    const data = Storage.carregar();
    listD = data.dividaList || [];
    listM = data.moneyList || [];
    dividaGlobal = data.divida || 0;
    saldoGlobal = data.saldo || 0;
    restante = saldoGlobal - dividaGlobal;
    
    dp.textContent = formatarMoeda(dividaGlobal);
    sp.textContent = formatarMoeda(saldoGlobal);
    rp.textContent = formatarMoeda(restante);
    
    listD.forEach(resource => criarElementoGasto(resource.nome, resource.valor, "divida"));
    listM.forEach(resource => criarElementoGasto(resource.nome, resource.valor, "saldo"));
});

addbtn.addEventListener('click', () => {
    if (isAnimation) return;
    
    if (nome.value && value.value) {
        const valorNumerico = Math.round(parseFloat(value.value.replace(',', '.')) * 100) / 100;
        if (isNaN(valorNumerico)) return;
        
        const vnome = nome.value;
        const valorAntigoRP = restante;

        if (mode === false) {
            const countNo = listD.filter(g => g.nome.startsWith(vnome)).length;
            const newNo = (countNo >= 1) ? `${vnome} ${countNo + 1}` : vnome;
            listD.push({ nome: newNo, valor: valorNumerico });
            animarMoney(dividaGlobal + valorNumerico, dividaGlobal, dp);
            criarElementoGasto(newNo, valorNumerico, "divida");
        } else {
            const countNo = listM.filter(g => g.nome.startsWith(vnome)).length;
            const newNo = (countNo >= 1) ? `${vnome} ${countNo + 1}` : vnome;
            listM.push({ nome: newNo, valor: valorNumerico }); 
            animarMoney(saldoGlobal + valorNumerico, saldoGlobal, sp);
            criarElementoGasto(newNo, valorNumerico, "saldo");
        }
        
        animarMoney(saldoGlobal - dividaGlobal, valorAntigoRP, rp);
        nome.value = '';
        value.value = '';
        required.style.display = 'none';
    } else {
        required.style.display = 'inline';
    }
});

value.addEventListener('input', () => { if (nome.value) required.style.display = 'none'; });

finance.addEventListener('dblclick', () => {
    localStorage.clear();
    location.reload();
});
