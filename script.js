// Papelaria Âncora — logica da loja (Aula 12)
// Ideia central: os PRODUTOS sao dados (uma lista de objetos).
// A tela e desenhada a partir dos dados: mudar o catalogo =
// editar esta lista. Nas proximas aulas ela vem do banco (Aula 9).
const PRODUTOS = [
  { id:1,  nome:"Caderno universitário 10 matérias", cat:"Escolar",    preco:34.90, antigo:44.90, icone:"📓", desc:"200 folhas, capa dura, espiral reforçado." },
  { id:2,  nome:"Caneta esferográfica azul (cx 50)", cat:"Escritório", preco:42.50, antigo:null,  icone:"🖊️", desc:"Ponta média 1.0mm, escrita macia." },
  { id:3,  nome:"Lápis de cor 24 cores",             cat:"Arte",       preco:39.90, antigo:49.90, icone:"✏️", desc:"Mina macia, cores vivas, estojo de lata." },
  { id:4,  nome:"Mochila escolar reforçada",         cat:"Escolar",    preco:129.90,antigo:169.90,icone:"🎒", desc:"3 compartimentos, bolso para notebook." },
  { id:5,  nome:"Papel sulfite A4 (500 folhas)",     cat:"Escritório", preco:27.90, antigo:null,  icone:"📄", desc:"75g, branco, para impressora e cópia." },
  { id:6,  nome:"Aquarela 12 cores com pincel",      cat:"Arte",       preco:54.90, antigo:69.90, icone:"🎨", desc:"Pastilhas solúveis em água, estojo portátil." },
  { id:7,  nome:"Estojo escolar 2 divisórias",       cat:"Escolar",    preco:24.90, antigo:null,  icone:"👝", desc:"Zíper duplo, tecido resistente." },
  { id:8,  nome:"Grampeador de mesa 26/6",           cat:"Escritório", preco:31.90, antigo:39.90, icone:"📎", desc:"Grampeia até 25 folhas, base antiderrapante." },
  { id:9,  nome:"Kit marcadores permanentes 8 cores",cat:"Arte",       preco:46.90, antigo:null,  icone:"🖍️", desc:"Ponta chanfrada, tinta à base de álcool." },
  { id:10, nome:"Calculadora científica",            cat:"Escolar",    preco:59.90, antigo:79.90, icone:"🧮", desc:"240 funções, capa protetora." },
  { id:11, nome:"Agenda 2027 capa dura",             cat:"Papelaria",  preco:44.90, antigo:null,  icone:"📅", desc:"Um dia por página, fita marcadora." },
  { id:12, nome:"Bloco de notas adesivas (4 un)",    cat:"Papelaria",  preco:16.90, antigo:21.90, icone:"🗒️", desc:"76x76mm, cores neon, 100 folhas cada." },
];
const CATEGORIAS = [
  { nome:"Escolar", icone:"🎒" }, { nome:"Escritório", icone:"🖊️" },
  { nome:"Arte", icone:"🎨" },    { nome:"Papelaria", icone:"📓" },
];

const reais = (v) => v.toLocaleString("pt-BR", { style:"currency", currency:"BRL" });
let categoriaAtiva = "Todas";

// ---------- Tema (Aula 11) ----------
const botaoTema = document.getElementById("tema");
function aplicarTema(t) {
  document.documentElement.dataset.tema = t;
  botaoTema.textContent = t === "escuro" ? "☀️" : "🌙";
}
aplicarTema(localStorage.getItem("tema") || "claro");
botaoTema.addEventListener("click", () => {
  const novo = document.documentElement.dataset.tema === "escuro" ? "claro" : "escuro";
  localStorage.setItem("tema", novo); aplicarTema(novo);
});

// ---------- Menu do celular ----------
const menu = document.getElementById("menu");
document.getElementById("hamburguer").addEventListener("click", () => menu.classList.toggle("aberto"));
menu.addEventListener("click", () => menu.classList.remove("aberto"));

// ---------- Categorias e filtros ----------
const gradeCategorias = document.getElementById("grade-categorias");
gradeCategorias.innerHTML = CATEGORIAS.map((c) => `
  <div class="categoria" data-cat="${c.nome}">
    <span class="icone">${c.icone}</span><strong>${c.nome}</strong>
    <span>${PRODUTOS.filter((p) => p.cat === c.nome).length} produtos</span>
  </div>`).join("");
gradeCategorias.addEventListener("click", (e) => {
  const el = e.target.closest(".categoria"); if (!el) return;
  selecionarCategoria(el.dataset.cat);
  document.getElementById("produtos").scrollIntoView({ behavior:"smooth" });
});

const filtros = document.getElementById("filtros");
function desenharFiltros() {
  filtros.innerHTML = ["Todas", ...CATEGORIAS.map((c) => c.nome)].map((nome) =>
    `<button type="button" class="filtro ${nome === categoriaAtiva ? "ativo" : ""}" data-cat="${nome}">${nome}</button>`).join("");
}
filtros.addEventListener("click", (e) => {
  const el = e.target.closest(".filtro"); if (el) selecionarCategoria(el.dataset.cat);
});
function selecionarCategoria(nome) { categoriaAtiva = nome; desenharFiltros(); desenharProdutos(); }

// ---------- Galeria de produtos ----------
function cartaoProduto(p) {
  const desconto = p.antigo ? Math.round((1 - p.preco / p.antigo) * 100) : 0;
  return `<article class="produto">
    <div class="foto">${desconto ? `<span class="selo">-${desconto}%</span>` : ""}${p.icone}</div>
    <div class="info">
      <span class="cat">${p.cat}</span><h3>${p.nome}</h3><p class="desc">${p.desc}</p>
      <div>${p.antigo ? `<span class="preco-antigo">${reais(p.antigo)}</span>` : ""}<span class="preco">${reais(p.preco)}</span></div>
      <button type="button" class="comprar" data-id="${p.id}">🛒 Adicionar</button>
    </div></article>`;
}
const grade = document.getElementById("grade-produtos");
const busca = document.getElementById("busca");
const ordenar = document.getElementById("ordenar");
function desenharProdutos() {
  const termo = busca.value.trim().toLowerCase();
  let lista = PRODUTOS.filter((p) =>
    (categoriaAtiva === "Todas" || p.cat === categoriaAtiva) &&
    (p.nome + " " + p.cat).toLowerCase().includes(termo));
  if (ordenar.value === "menor") lista.sort((a, b) => a.preco - b.preco);
  if (ordenar.value === "maior") lista.sort((a, b) => b.preco - a.preco);
  if (ordenar.value === "nome") lista.sort((a, b) => a.nome.localeCompare(b.nome));
  grade.innerHTML = lista.map(cartaoProduto).join("");
  document.getElementById("sem-resultado").style.display = lista.length ? "none" : "block";
}
busca.addEventListener("input", desenharProdutos);
ordenar.addEventListener("change", desenharProdutos);
document.getElementById("grade-ofertas").innerHTML =
  PRODUTOS.filter((p) => p.antigo).slice(0, 4).map(cartaoProduto).join("");
desenharFiltros(); desenharProdutos();

// ---------- Carrinho (salvo no navegador — Aula 5) ----------
let carrinho = JSON.parse(localStorage.getItem("carrinho") || "{}"); // { id: quantidade }
const gaveta = document.getElementById("carrinho");
const fundo = document.getElementById("fundo-carrinho");
function abrirCarrinho(abrir) {
  gaveta.classList.toggle("aberto", abrir);
  fundo.classList.toggle("aberto", abrir);
}
document.getElementById("abrir-carrinho").addEventListener("click", () => abrirCarrinho(true));
document.getElementById("fechar-carrinho").addEventListener("click", () => abrirCarrinho(false));
fundo.addEventListener("click", () => abrirCarrinho(false));

function salvarCarrinho() { localStorage.setItem("carrinho", JSON.stringify(carrinho)); }
function desenharCarrinho() {
  const itens = Object.entries(carrinho)
    .map(([id, qtd]) => ({ produto: PRODUTOS.find((p) => p.id === Number(id)), qtd }))
    .filter((i) => i.produto && i.qtd > 0);
  document.getElementById("itens-carrinho").innerHTML = itens.map(({ produto: p, qtd }) => `
    <div class="item-carrinho"><span>${p.icone}</span>
      <span class="nome">${p.nome}<br><strong>${reais(p.preco * qtd)}</strong></span>
      <span class="qtd"><button type="button" data-menos="${p.id}">−</button>${qtd}<button type="button" data-mais="${p.id}">+</button></span>
    </div>`).join("");
  document.getElementById("carrinho-vazio").style.display = itens.length ? "none" : "block";
  document.getElementById("total-carrinho").textContent =
    reais(itens.reduce((s, i) => s + i.produto.preco * i.qtd, 0));
  document.getElementById("qtd-carrinho").textContent = itens.reduce((s, i) => s + i.qtd, 0);
}
document.body.addEventListener("click", (e) => {
  const comprar = e.target.closest(".comprar");
  if (comprar) {
    const id = comprar.dataset.id;
    carrinho[id] = (carrinho[id] || 0) + 1;
    salvarCarrinho(); desenharCarrinho(); abrirCarrinho(true);
    return;
  }
  const mais = e.target.closest("[data-mais]"), menos = e.target.closest("[data-menos]");
  if (mais) carrinho[mais.dataset.mais]++;
  if (menos) { const id = menos.dataset.menos; carrinho[id]--; if (carrinho[id] <= 0) delete carrinho[id]; }
  if (mais || menos) { salvarCarrinho(); desenharCarrinho(); }
});
document.getElementById("finalizar").addEventListener("click", () => {
  const total = document.getElementById("total-carrinho").textContent;
  const vazio = !Object.keys(carrinho).length;
  document.getElementById("pedido-ok").textContent = vazio
    ? "Adicione produtos antes de finalizar."
    : `Pedido de ${total} registrado (demonstração). Nas próximas aulas: enviar pelo WhatsApp e salvar no banco.`;
  if (!vazio) { carrinho = {}; salvarCarrinho(); desenharCarrinho(); }
});
desenharCarrinho();
