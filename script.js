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

// ---- Aula 6: lista de tarefas que salva no navegador ----

// A lista de tarefas é um ARRAY (uma fila de itens). Cada tarefa é um
// OBJETO com duas informações: o texto e se já foi feita.
// Exemplo: [ { texto: "estudar Banestes", feita: false } ]
//
// O localStorage só guarda texto. JSON.stringify transforma a lista
// em texto para guardar; JSON.parse transforma o texto de volta em lista.
let tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];

const campoTarefa = document.getElementById("nova-tarefa");
const botaoAdicionar = document.getElementById("adicionar");
const listaTarefas = document.getElementById("lista-tarefas");
const semTarefas = document.getElementById("sem-tarefas");

function salvarTarefas() {
  localStorage.setItem("tarefas", JSON.stringify(tarefas));
}

// Desenha a lista na tela a partir do array. Toda mudança
// (adicionar, marcar, excluir) chama salvar + desenhar de novo.
function desenharTarefas() {
  listaTarefas.innerHTML = ""; // limpa os itens antigos da tela
  semTarefas.style.display = tarefas.length === 0 ? "block" : "none";

  tarefas.forEach(function (tarefa, indice) {
    const item = document.createElement("li");
    if (tarefa.feita) item.className = "feita";

    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.checked = tarefa.feita;
    caixa.addEventListener("change", function () {
      tarefa.feita = caixa.checked;
      salvarTarefas();
      desenharTarefas();
    });

    const texto = document.createElement("span");
    texto.className = "texto";
    texto.textContent = tarefa.texto;

    const excluir = document.createElement("button");
    excluir.type = "button";
    excluir.className = "excluir";
    excluir.textContent = "Excluir";
    excluir.addEventListener("click", function () {
      tarefas.splice(indice, 1); // tira 1 item da lista, na posição dele
      salvarTarefas();
      desenharTarefas();
    });

    item.append(caixa, texto, excluir);
    listaTarefas.append(item);
  });
}

function adicionarTarefa() {
  const texto = campoTarefa.value.trim(); // trim tira espaços das pontas
  if (texto === "") return;               // campo vazio: não adiciona
  tarefas.push({ texto: texto, feita: false });
  campoTarefa.value = "";
  salvarTarefas();
  desenharTarefas();
}

botaoAdicionar.addEventListener("click", adicionarTarefa);

// Enter dentro do campo também adiciona.
campoTarefa.addEventListener("keydown", function (evento) {
  if (evento.key === "Enter") adicionarTarefa();
});

// Ao abrir a página, desenha o que já estava salvo.
desenharTarefas();
