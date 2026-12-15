
let editoras = JSON.parse(localStorage.getItem("editoras")) || [];
let remessas = JSON.parse(localStorage.getItem("remessas")) || [];

let editandoRemessa = null;

// ELEMENTOS
const formEditora = document.getElementById("form-editora");
const inputNome = document.getElementById("nome-editora");
const tabelaEditoras = document.getElementById("tabela-editoras");

const formRemessa = document.getElementById("form-remessa");
const tabelaRemessas = document.getElementById("tabela-remessas");

const mensagem = document.getElementById("mensagem");
const mensagemRemessa = document.getElementById("mensagem-remessa");

// SALVAR DADOS
function salvarEditoras() {
    localStorage.setItem("editoras", JSON.stringify(editoras));
}

function salvarRemessas() {
    localStorage.setItem("remessas", JSON.stringify(remessas));
}

// NAVEGAÇÃO
const links = document.querySelectorAll("[data-page]");

links.forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();

        const pagina = link.dataset.page;

        document.querySelectorAll(".page").forEach(section => {
            section.classList.add("hidden");
        });

        document.getElementById(pagina).classList.remove("hidden");

        links.forEach(item => item.classList.remove("active"));
        link.classList.add("active");

        const titulos = {
            dashboard: "Dashboard",
            editoras: "Editoras",
            remessas: "Remessas",
            estoque: "Estoque",
            relatorios: "Relatórios"
        };

        document.getElementById("page-title").textContent =
            titulos[pagina];

        if (pagina === "remessas") {
            carregarEditorasSelect();
            listarRemessas();
        }
        if (pagina === "estoque") {
            carregarFiltroEstoque();
            listarEstoque();
        }

        if (pagina === "editoras") {
            listarEditoras();
        }

        atualizarDashboard();
    });
});

// EDITORAS
function listarEditoras() {

    tabelaEditoras.innerHTML = "";

    editoras.forEach(editora => {

        const linha = document.createElement("tr");

        const nome = document.createElement("td");
        nome.textContent = editora.nome;

        const acoes = document.createElement("td");

        const botao = document.createElement("button");
        botao.textContent = "Excluir";
        botao.className = "btn-excluir";

        botao.addEventListener("click", () => {
            excluirEditora(editora.id);
        });

        acoes.appendChild(botao);

        linha.appendChild(nome);
        linha.appendChild(acoes);

        tabelaEditoras.appendChild(linha);
    });

    atualizarDashboard();
}

formEditora.addEventListener("submit", event => {

    event.preventDefault();

    const nome = inputNome.value.trim();

    if (!nome) return;

    const existe = editoras.some(editora =>
        editora.nome.toLowerCase() === nome.toLowerCase()
    );

    if (existe) {
        mensagem.textContent = "Esta editora já está cadastrada.";
        return;
    }

    editoras.push({
        id: Date.now(),
        nome: nome
    });

    salvarEditoras();
    listarEditoras();

    formEditora.reset();
    formEditora.classList.add("hidden");

    mensagem.textContent = "Editora cadastrada com sucesso!";
});

function excluirEditora(id) {

    const temRemessa = remessas.some(
        remessa => remessa.editoraId === id
    );

    if (temRemessa) {
        mensagem.textContent =
            "Não é possível excluir uma editora que possui remessas.";
        return;
    }

    if (!confirm("Deseja excluir esta editora?")) return;

    editoras = editoras.filter(editora => editora.id !== id);

    salvarEditoras();
    listarEditoras();

    mensagem.textContent = "Editora excluída!";
}

document.getElementById("btn-nova-editora")
    .addEventListener("click", () => {
        mensagem.textContent = "";
        formEditora.classList.remove("hidden");
        inputNome.focus();
    });

document.getElementById("btn-cancelar")
    .addEventListener("click", () => {
        formEditora.reset();
        formEditora.classList.add("hidden");
    });

document.getElementById("pesquisa-editora")
    .addEventListener("input", () => {

        const pesquisa = document
            .getElementById("pesquisa-editora")
            .value.toLowerCase();

        tabelaEditoras.innerHTML = "";

        editoras
            .filter(e => e.nome.toLowerCase().includes(pesquisa))
            .forEach(editora => {

                const linha = document.createElement("tr");
                const nome = document.createElement("td");
                nome.textContent = editora.nome;

                const acoes = document.createElement("td");
                const botao = document.createElement("button");

                botao.textContent = "Excluir";
                botao.className = "btn-excluir";
                botao.addEventListener("click", () => {
                    excluirEditora(editora.id);
                });

                acoes.appendChild(botao);
                linha.appendChild(nome);
                linha.appendChild(acoes);

                tabelaEditoras.appendChild(linha);
            });
    });

// CARREGAR EDITORAS NOS SELECTS
function carregarEditorasSelect() {

    const selectCadastro = document.getElementById("editora-remessa");
    const selectFiltro = document.getElementById("filtro-editora");

    selectCadastro.innerHTML = '<option value="">Selecione uma editora</option>';
    selectFiltro.innerHTML = '<option value="">Todas as editoras</option>';

    editoras.forEach(editora => {

        const opcao = document.createElement("option");
        opcao.value = editora.id;
        opcao.textContent = editora.nome;

        selectCadastro.appendChild(opcao);

        const opcaoFiltro = document.createElement("option");
        opcaoFiltro.value = editora.id;
        opcaoFiltro.textContent = editora.nome;

        selectFiltro.appendChild(opcaoFiltro);
    });
}

// ABRIR CADASTRO DE REMESSA
document.getElementById("btn-nova-remessa")
    .addEventListener("click", () => {

        if (editoras.length === 0) {
            mensagemRemessa.textContent =
                "Cadastre uma editora antes de cadastrar uma remessa.";
            return;
        }

        editandoRemessa = null;

        formRemessa.reset();

        document.getElementById("editora-remessa").disabled = false;

        document.querySelector("#form-remessa h3").textContent =
            "Cadastrar remessa";

        formRemessa.classList.remove("hidden");

        carregarEditorasSelect();
    });

// CANCELAR
document.getElementById("btn-cancelar-remessa")
    .addEventListener("click", () => {

        formRemessa.reset();
        formRemessa.classList.add("hidden");
        editandoRemessa = null;
    });

// CADASTRAR OU EDITAR REMESSA
formRemessa.addEventListener("submit", event => {

    event.preventDefault();

    const editoraId = Number(
        document.getElementById("editora-remessa").value
    );

    const codigo = document.getElementById("codigo-remessa").value.trim();

    const total = Number(document.getElementById("total-remessa").value);
    const reservado = Number(document.getElementById("reservado-remessa").value);
    const disponivel = Number(document.getElementById("disponivel-remessa").value);

    if (!editoras.some(e => e.id === editoraId)) {
        mensagemRemessa.textContent = "Selecione uma editora válida.";
        return;
    }

    if (!codigo || ![total, reservado, disponivel].every(Number.isSafeInteger) ||
        [total, reservado, disponivel].some(n => n < 0)) {

        mensagemRemessa.textContent = "Preencha corretamente todos os campos.";
        return;
    }

    const duplicada = remessas.some(r =>
        r.id !== editandoRemessa &&
        r.editoraId === editoraId &&
        r.codigo.toLowerCase() === codigo.toLowerCase()
    );

    if (duplicada) {
        mensagemRemessa.textContent =
            "Esta remessa já existe para essa editora.";
        return;
    }

    const dados = {
        id: editandoRemessa ?? Date.now(),
        editoraId,
        codigo,
        total,
        reservado,
        disponivel
    };

    if (editandoRemessa !== null) {
        remessas = remessas.map(r =>
            r.id === editandoRemessa ? dados : r
        );
    } else {
        remessas.push(dados);
    }

    salvarRemessas();

    formRemessa.reset();
    formRemessa.classList.add("hidden");
    editandoRemessa = null;

    listarRemessas();
    atualizarDashboard();

    mensagemRemessa.textContent = "Remessa salva com sucesso!";
});

// LISTAR REMESSAS
function listarRemessas() {

    const filtro = document.getElementById("filtro-editora").value;

    tabelaRemessas.innerHTML = "";

    const resultado = remessas.filter(r =>
        !filtro || r.editoraId === Number(filtro)
    );

    if (resultado.length === 0) {
        tabelaRemessas.innerHTML = `
            <tr>
                <td colspan="6">Nenhuma remessa cadastrada.</td>
            </tr>
        `;
        return;
    }

    resultado.forEach(remessa => {

        const editora = editoras.find(e => e.id === remessa.editoraId);

        const linha = document.createElement("tr");

        const valores = [
            editora ? editora.nome : "Editora não encontrada",
            remessa.codigo,
            remessa.total,
            remessa.reservado,
            remessa.disponivel
        ];

        valores.forEach(valor => {
            const celula = document.createElement("td");
            celula.textContent = valor;
            linha.appendChild(celula);
        });

        const acoes = document.createElement("td");

        const editar = document.createElement("button");
        editar.textContent = "Editar";
        editar.className = "btn-editar";
        editar.addEventListener("click", () => editarRemessa(remessa.id));

        const excluir = document.createElement("button");
        excluir.textContent = "Excluir";
        excluir.className = "btn-excluir";
        excluir.addEventListener("click", () => excluirRemessa(remessa.id));

        acoes.appendChild(editar);
        acoes.appendChild(excluir);

        linha.appendChild(acoes);
        tabelaRemessas.appendChild(linha);
    });
}

// EDITAR REMESSA
function editarRemessa(id) {

    const remessa = remessas.find(r => r.id === id);

    if (!remessa) return;

    editandoRemessa = id;

    carregarEditorasSelect();

    document.getElementById("editora-remessa").value = remessa.editoraId;
    document.getElementById("editora-remessa").disabled = true;

    document.getElementById("codigo-remessa").value = remessa.codigo;
    document.getElementById("total-remessa").value = remessa.total;
    document.getElementById("reservado-remessa").value = remessa.reservado;
    document.getElementById("disponivel-remessa").value = remessa.disponivel;

    document.querySelector("#form-remessa h3").textContent =
        "Editar remessa";

    formRemessa.classList.remove("hidden");
}

// EXCLUIR REMESSA
function excluirRemessa(id) {

    if (!confirm("Deseja excluir esta remessa?")) return;

    remessas = remessas.filter(r => r.id !== id);

    salvarRemessas();
    listarRemessas();
    atualizarDashboard();

    mensagemRemessa.textContent = "Remessa excluída com sucesso!";
}

// FILTRAR REMESSAS
document.getElementById("filtro-editora")
    .addEventListener("change", listarRemessas);

// DASHBOARD
// DASHBOARD
function atualizarDashboard() {
    atualizarResumoEditoras();
}
// RESUMO POR EDITORA
// RESUMO POR EDITORA (CARDS)
function atualizarResumoEditoras() {

    const container = document.getElementById("resumo-editoras");
    container.innerHTML = "";

    if (editoras.length === 0) {
        const aviso = document.createElement("p");
        aviso.textContent = "Nenhuma editora cadastrada.";
        container.appendChild(aviso);
        return;
    }

    editoras.forEach(editora => {

        const daEditora = remessas.filter(r => r.editoraId === editora.id);

        const itens = [
            ["Remessas cadastradas", daEditora.length, false],
            ["Quantidade total", daEditora.reduce((s, r) => s + r.total, 0), false],
            ["Quantidade reservada", daEditora.reduce((s, r) => s + r.reservado, 0), false],
            ["Quantidade disponível", daEditora.reduce((s, r) => s + r.disponivel, 0), true]
        ];

        const bloco = document.createElement("div");
        bloco.className = "resumo-editora";

        const titulo = document.createElement("h2");
        titulo.textContent = editora.nome;
        bloco.appendChild(titulo);

        const cards = document.createElement("section");
        cards.className = "cards";

        itens.forEach(([rotulo, valor, destaque]) => {
            const card = document.createElement("div");
            card.className = destaque ? "card highlight" : "card";

            const h3 = document.createElement("h3");
            h3.textContent = rotulo;

            const p = document.createElement("p");
            p.textContent = valor;

            card.appendChild(h3);
            card.appendChild(p);
            cards.appendChild(card);
        });

        bloco.appendChild(cards);
        container.appendChild(bloco);
    });
}
// CONTROLE DE ESTOQUE

function carregarFiltroEstoque() {
    const filtro = document.getElementById("filtro-estoque-editora");

    filtro.innerHTML = '<option value="">Todas as editoras</option>';

    editoras.forEach(editora => {
        const opcao = document.createElement("option");

        opcao.value = editora.id;
        opcao.textContent = editora.nome;

        filtro.appendChild(opcao);
    });
}

function listarEstoque() {
    const tabela = document.getElementById("tabela-estoque");

    const filtroEditora = document.getElementById(
        "filtro-estoque-editora"
    ).value;

    const pesquisa = document.getElementById(
        "pesquisa-estoque"
    ).value.toLowerCase();

    tabela.innerHTML = "";

    const resultado = remessas.filter(remessa => {
        const correspondeEditora =
            !filtroEditora ||
            remessa.editoraId === Number(filtroEditora);

        const correspondePesquisa =
            remessa.codigo.toLowerCase().includes(pesquisa);

        return correspondeEditora && correspondePesquisa;
    });

    if (resultado.length === 0) {
        tabela.innerHTML = `
            <tr>
                <td colspan="5">Nenhum registro encontrado.</td>
            </tr>
        `;
        return;
    }

    resultado.forEach(remessa => {
        const editora = editoras.find(
            e => e.id === remessa.editoraId
        );

        const linha = document.createElement("tr");

        const valores = [
            editora ? editora.nome : "Editora não encontrada",
            remessa.codigo,
            remessa.total,
            remessa.reservado,
            remessa.disponivel
        ];

        valores.forEach(valor => {
            const celula = document.createElement("td");
            celula.textContent = valor;
            linha.appendChild(celula);
        });

        tabela.appendChild(linha);
    });
}

// FILTROS DO ESTOQUE

document.getElementById("filtro-estoque-editora")
    .addEventListener("change", listarEstoque);

document.getElementById("pesquisa-estoque")
    .addEventListener("input", listarEstoque);

// INICIAR
listarEditoras();
carregarEditorasSelect();
listarRemessas();
atualizarDashboard();
carregarFiltroEstoque();
listarEstoque();
