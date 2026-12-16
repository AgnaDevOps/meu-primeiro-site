// ---- Aula 11: modo escuro ----
// A escolha fica no localStorage (Aula 5): ao voltar, o site lembra.
// O CSS usa variaveis (--fundo, --cartao...); trocar o tema e so
// trocar os valores das variaveis, sem mexer em cada regra.
const botaoTema = document.getElementById("tema");
function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
  botaoTema.textContent = tema === "escuro" ? "☀️ Modo claro" : "🌙 Modo escuro";
}
aplicarTema(localStorage.getItem("tema") || "claro");
botaoTema.addEventListener("click", function () {
  const novo = document.documentElement.dataset.tema === "escuro" ? "claro" : "escuro";
  localStorage.setItem("tema", novo);
  aplicarTema(novo);
});

// JavaScript = comportamento. Este arquivo faz o contador funcionar
// e salva o número no navegador (Aula 5).

// 1. Lê o valor salvo no navegador. Na primeira visita não há nada
//    salvo, getItem devolve null e o "|| 0" faz começar do zero.
//    O que volta do localStorage é texto, por isso o Number(...).
let cliques = Number(localStorage.getItem("cliques")) || 0;

// 2. Acha na página os botões e o número, pelos ids do HTML.
const botao = document.getElementById("botao");
const botaoZerar = document.getElementById("zerar");
const contador = document.getElementById("contador");

// 3. Mostra na tela o valor que já estava salvo (antes era sempre 0).
contador.textContent = cliques;

// 4. A cada clique: soma 1, mostra na tela E salva no navegador.
//    setItem guarda um par "nome" -> valor, neste aparelho/navegador.
botao.addEventListener("click", function () {
  cliques = cliques + 1;
  contador.textContent = cliques;
  localStorage.setItem("cliques", cliques);
});

// 5. Zerar: volta a caixinha para 0, mostra na tela e apaga o salvo.
//    removeItem apaga a chave guardada.
botaoZerar.addEventListener("click", function () {
  cliques = 0;
  contador.textContent = cliques;
  localStorage.removeItem("cliques");
});

// ---- Aula 9: tarefas no banco de dados na nuvem ----
// Antes (Aula 6) a lista morava no localStorage deste navegador.
// Agora ela mora num banco de dados no servidor: qualquer aparelho
// que abrir o site ve a MESMA lista. O site conversa com o back-end
// (functions/api/tarefas.js) usando fetch: pedir e esperar a resposta
// e uma operacao assincrona, por isso async/await.

let tarefas = [];

const campoTarefa = document.getElementById("nova-tarefa");
const botaoAdicionar = document.getElementById("adicionar");
const listaTarefas = document.getElementById("lista-tarefas");
const semTarefas = document.getElementById("sem-tarefas");

// Busca a lista no servidor e redesenha a tela.
async function carregarTarefas() {
  try {
    const r = await fetch("/api/tarefas");
    tarefas = r.ok ? await r.json() : [];
  } catch (e) {
    tarefas = [];
    semTarefas.textContent = "Nao consegui falar com o servidor.";
  }
  desenharTarefas();
}

function desenharTarefas() {
  listaTarefas.innerHTML = "";
  semTarefas.textContent = "Nenhuma tarefa ainda.";
  semTarefas.style.display = tarefas.length === 0 ? "block" : "none";

  tarefas.forEach(function (tarefa) {
    const item = document.createElement("li");
    if (tarefa.feita) item.className = "feita";

    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.checked = tarefa.feita;
    caixa.addEventListener("change", async function () {
      await fetch("/api/tarefas", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: tarefa.id, feita: caixa.checked }),
      });
      carregarTarefas();
    });

    const texto = document.createElement("span");
    texto.className = "texto";
    texto.textContent = tarefa.texto;

    const excluir = document.createElement("button");
    excluir.type = "button";
    excluir.className = "excluir";
    excluir.textContent = "Excluir";
    excluir.addEventListener("click", async function () {
      await fetch("/api/tarefas?id=" + tarefa.id, { method: "DELETE" });
      carregarTarefas();
    });

    item.append(caixa, texto, excluir);
    listaTarefas.append(item);
  });
}

async function adicionarTarefa() {
  const texto = campoTarefa.value.trim();
  if (texto === "") return;
  await fetch("/api/tarefas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ texto: texto }),
  });
  campoTarefa.value = "";
  carregarTarefas();
}

botaoAdicionar.addEventListener("click", adicionarTarefa);
campoTarefa.addEventListener("keydown", function (evento) {
  if (evento.key === "Enter") adicionarTarefa();
});

// ---- Aula 10: login ----
// O site pergunta ao servidor "quem esta logado?" (o cookie de sessao
// vai junto automaticamente). Sem login, a API de tarefas responde
// 401 e a lista fica escondida atras do formulario.
const contaStatus = document.getElementById("conta-status");
const contaForm = document.getElementById("conta-form");
const botaoSair = document.getElementById("sair");

async function verificarLogin() {
  const r = await fetch("/api/auth");
  if (r.ok) {
    const { email } = await r.json();
    contaStatus.textContent = "Logado como " + email;
    contaForm.style.display = "none";
    botaoSair.style.display = "inline-block";
    carregarTarefas();
  } else {
    contaStatus.textContent = "Faca login para ver suas tarefas.";
    contaForm.style.display = "block";
    botaoSair.style.display = "none";
    tarefas = [];
    desenharTarefas();
    semTarefas.textContent = "Entre na sua conta para ver a lista.";
    semTarefas.style.display = "block";
  }
}

async function acaoConta(acao) {
  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;
  const r = await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ acao: acao, email: email, senha: senha }),
  });
  if (r.ok) {
    document.getElementById("senha").value = "";
    verificarLogin();
  } else {
    const { erro } = await r.json();
    contaStatus.textContent = erro;
  }
}

document.getElementById("entrar").addEventListener("click", function () { acaoConta("entrar"); });
document.getElementById("cadastrar").addEventListener("click", function () { acaoConta("cadastrar"); });
botaoSair.addEventListener("click", async function () {
  await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ acao: "sair" }),
  });
  verificarLogin();
});

// Ao abrir a pagina, verifica o login (e carrega as tarefas se logado).
verificarLogin();
