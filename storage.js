
export const Storage = {
    // Agora recebe um único objeto 'dados' com tudo dentro
    salvar(dados) {
        localStorage.setItem('finance_app_data', JSON.stringify(dados));
    },

    carregar() {
        const dadosSalvos = localStorage.getItem('finance_app_data');
        
        // Se houver dados, retorna eles. Se não, retorna o molde vazio para o código não quebrar.
        return dadosSalvos ? JSON.parse(dadosSalvos) : {
            dividaList: [],
            moneyList: [],
            divida: 0,
            saldo: 0
        };
    }
};
