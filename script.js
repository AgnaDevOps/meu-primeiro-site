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
    tarefas = await r.json();
  } catch (e) {
    tarefas = [];
    semTarefas.textContent = "Nao consegui falar com o servidor.";
  }
  desenharTarefas();
}

function desenharTarefas() {
  listaTarefas.innerHTML = "";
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

// Ao abrir a pagina, busca as tarefas no servidor.
carregarTarefas();
