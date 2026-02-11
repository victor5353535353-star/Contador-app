const duracaoNecessaria = 1000;
let pressmodal;
const modal = document.querySelector('.modal');
const fundo = document.querySelector('.content-blur');
const btnCancel = document.getElementById('btn-cancel');

addbtn.addEventListener('pointerdown', (e) => {
    pressmodal = setTimeout(() => {
        modal.style.display = 'flex';
        fundo.style.filter = 'blur(2px)';
        fundo.style.pointerEvents = 'none';
    }, duracaoNecessaria);
});

addbtn.addEventListener('pointerup', () => {
    clearTimeout(pressmodal);
});

addbtn.addEventListener('pointerleave', () => {
    clearTimeout(pressmodal);
});

btnCancel.addEventListener('click', () => {
       modal.classList.add('desaparecer');
       setTimeout(() => { 
           modal.classList.remove('desaparecer');
           modal.style.display = 'none';
       }, 500);
       fundo.style.filter = 'none';
       fundo.style.pointerEvents = 'auto';
});

const dateInsert = document.getElementById('date');
let hoje = new Date().toISOString().split('T')[0];
dateInsert.value = hoje;