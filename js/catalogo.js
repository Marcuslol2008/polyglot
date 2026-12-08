import { lerJSON, salvarJSON, carregarCodigos, nivelDe, ROTULO_NIVEL } from "./util.js";

const CHAVE_FAVORITOS = "polyglotquiz:favoritos";

const form = document.querySelector("#filtros");
const campos = form.querySelector("fieldset");
const seletorCategoria = document.querySelector("#categoria");
const lista = document.querySelector("#lista");
const modelo = document.querySelector("#tpl-codigo");
const contador = document.querySelector("#contador");
const avisoErro = document.querySelector("#erro");
const avisoVazio = document.querySelector("#vazio");
const filtrosNivel = document.querySelector("#filtro-nivel");
const dialogo = document.querySelector("#detalhe");
const stats = {
  dificuldade: document.querySelector("#stat-dificuldade"),
  tempo: document.querySelector("#stat-tempo"),
  dificil: document.querySelector("#stat-dificil"),
  rapido: document.querySelector("#stat-rapido"),
};

let codigos = [];
let nivelAtivo = "todos";
let favoritos = lerFavoritos();

const porTitulo = (a, b) => a.titulo.localeCompare(b.titulo, "pt-BR");

const COMPARADORES = {
  titulo: porTitulo,
  linguagem: (a, b) => a.linguagem.localeCompare(b.linguagem, "pt-BR") || porTitulo(a, b),
  "dificuldade-asc": (a, b) => a.dificuldade - b.dificuldade || porTitulo(a, b),
  "dificuldade-desc": (a, b) => b.dificuldade - a.dificuldade || porTitulo(a, b),
  tempo: (a, b) => a.tempoMedio - b.tempoMedio || porTitulo(a, b),
  ano: (a, b) => a.origem.ano - b.origem.ano || porTitulo(a, b),
};

function lerFavoritos() {
  const salvo = lerJSON(CHAVE_FAVORITOS, []);
  return new Set(Array.isArray(salvo) ? salvo.filter(Number.isInteger) : []);
}

function salvarFavoritos() {
  salvarJSON(CHAVE_FAVORITOS, [...favoritos]);
}

async function carregar() {
  campos.disabled = true;
  contador.textContent = "Carregando o catálogo…";
  try {
    codigos = await carregarCodigos();
    preencherCategorias();
    campos.disabled = false;
    mostrar();
  } catch (erro) {
    console.error(erro);
    avisoErro.textContent =
      `Não foi possível carregar o catálogo: ${erro.message}. Tente recarregar a página.`;
    avisoErro.hidden = false;
    contador.textContent = "";
  }
}

function preencherCategorias() {
  const categorias = [...new Set(codigos.map((c) => c.categoria))].sort((a, b) =>
    a.localeCompare(b, "pt-BR")
  );
  const opcoes = categorias.map((nome) => {
    const opcao = document.createElement("option");
    opcao.value = nome;
    opcao.textContent = nome;
    return opcao;
  });
  seletorCategoria.append(...opcoes);
}

const normalizar = (texto) =>
  String(texto)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

function mostrar() {
  if (codigos.length === 0) return;

  const dados = new FormData(form);
  const busca = normalizar(dados.get("busca").trim());
  const categoria = dados.get("categoria");
  const ordem = dados.get("ordem");
  const soFavoritos = dados.has("soFavoritos");

  const filtrados = codigos
    .filter((c) =>
      normalizar(`${c.titulo} ${c.linguagem} ${c.categoria} ${c.origem.criador} ${c.pistas.join(" ")}`).includes(busca)
    )
    .filter((c) => !categoria || c.categoria === categoria)
    .filter((c) => nivelAtivo === "todos" || nivelDe(c) === nivelAtivo)
    .filter((c) => !soFavoritos || favoritos.has(c.id));

  const visiveis = [...filtrados].sort(COMPARADORES[ordem] ?? porTitulo);

  lista.replaceChildren(...visiveis.map(criarCartao));
  avisoVazio.hidden = visiveis.length > 0;
  contador.textContent = `Mostrando ${visiveis.length} de ${codigos.length} códigos`;
  resumir(filtrados);
}

const numero = (n) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });

function resumir(itens) {
  if (itens.length === 0) {
    for (const campo of Object.values(stats)) campo.textContent = "—";
    return;
  }
  const somaDificuldade = itens.reduce((soma, c) => soma + c.dificuldade, 0);
  const somaTempo = itens.reduce((soma, c) => soma + c.tempoMedio, 0);
  const maisDificil = itens.reduce((maior, c) => (c.dificuldade > maior.dificuldade ? c : maior));
  const maisRapido = itens.reduce((menor, c) => (c.tempoMedio < menor.tempoMedio ? c : menor));

  stats.dificuldade.textContent = `${numero(somaDificuldade / itens.length)} de 5`;
  stats.tempo.textContent = `${numero(somaTempo / itens.length)} s`;
  stats.dificil.textContent = `${maisDificil.titulo} (${maisDificil.linguagem}), nível ${maisDificil.dificuldade}`;
  stats.rapido.textContent = `${maisRapido.titulo} (${maisRapido.linguagem}), ${maisRapido.tempoMedio} s`;
}

function criarCartao(codigo) {
  const cartao = modelo.content.firstElementChild.cloneNode(true);
  const favorito = favoritos.has(codigo.id);

  cartao.dataset.id = codigo.id;
  cartao.dataset.favorito = String(favorito);
  cartao.dataset.nivel = nivelDe(codigo);
  cartao.dataset.categoria = codigo.categoria;
  cartao.querySelector(".cartao-titulo").textContent = codigo.titulo;
  cartao.querySelector(".linguagem").textContent = codigo.linguagem;
  cartao.querySelector(".categoria").textContent = codigo.categoria;
  cartao.querySelector(".codigo").textContent = codigo.codigo;
  cartao.querySelector(".origem").textContent =
    `Criada em ${codigo.origem.ano} por ${codigo.origem.criador}`;
  cartao.querySelector(".nivel").textContent =
    `Dificuldade ${codigo.dificuldade} de 5 · tempo médio ${codigo.tempoMedio} s · ` +
    (codigo.recursivo ? "usa recursão" : "sem recursão");

  const pistas = cartao.querySelector(".pistas");
  for (const pista of codigo.pistas) {
    const item = document.createElement("li");
    item.textContent = pista;
    pistas.append(item);
  }

  cartao.querySelector(".nivel-selo").textContent = ROTULO_NIVEL[nivelDe(codigo)];
  const detalhes = cartao.querySelector(".detalhes");
  detalhes.setAttribute("aria-label", `Ver detalhes de ${codigo.titulo} (${codigo.linguagem})`);

  const botao = cartao.querySelector(".fav");
  botao.setAttribute("aria-pressed", String(favorito));
  botao.setAttribute("aria-label", `Favoritar ${codigo.titulo} (${codigo.linguagem})`);
  botao.textContent = favorito ? "★ Favorito" : "☆ Favoritar";
  return cartao;
}

lista.addEventListener("click", (evento) => {
  const botaoDetalhes = evento.target.closest(".detalhes");
  if (botaoDetalhes) {
    abrirDetalhes(Number(botaoDetalhes.closest(".cartao").dataset.id));
    return;
  }
  const botao = evento.target.closest(".fav");
  if (!botao) return;
  const id = Number(botao.closest(".cartao").dataset.id);
  if (favoritos.has(id)) {
    favoritos.delete(id);
  } else {
    favoritos.add(id);
  }
  salvarFavoritos();
  mostrar();
  (lista.querySelector(`[data-id="${id}"] .fav`) ?? lista).focus();
});

filtrosNivel.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-nivel]");
  if (!botao) return;
  definirNivel(botao.dataset.nivel);
  mostrar();
});

function definirNivel(nivel) {
  nivelAtivo = nivel;
  for (const botao of filtrosNivel.querySelectorAll("button[data-nivel]")) {
    const ativo = botao.dataset.nivel === nivel;
    botao.classList.toggle("ativo", ativo);
    botao.setAttribute("aria-pressed", String(ativo));
  }
}

// ---------- detalhes em <dialog>: src e alt trocados com setAttribute ----------

function abrirDetalhes(id) {
  const codigo = codigos.find((c) => c.id === id);
  if (!codigo) return;
  const imagem = dialogo.querySelector("img");
  imagem.setAttribute("src", codigo.imagem);
  imagem.setAttribute("alt", `Ilustração da linguagem ${codigo.linguagem}, usada no código "${codigo.titulo}"`);
  dialogo.querySelector("#det-titulo").textContent = `${codigo.titulo} (${codigo.linguagem})`;
  dialogo.querySelector("#det-meta").textContent =
    `${codigo.categoria} · dificuldade ${codigo.dificuldade} de 5 · criada em ${codigo.origem.ano} por ${codigo.origem.criador}`;
  dialogo.querySelector("#det-codigo").textContent = codigo.codigo;
  dialogo.querySelector("#det-pistas").replaceChildren(
    ...codigo.pistas.map((pista) => {
      const item = document.createElement("li");
      item.textContent = pista;
      return item;
    })
  );
  dialogo.showModal();
}

dialogo.addEventListener("click", (evento) => {
  if (evento.target === dialogo) dialogo.close();
});

form.addEventListener("input", mostrar);
form.addEventListener("submit", (evento) => evento.preventDefault());
form.addEventListener("reset", () => {
  definirNivel("todos");
  setTimeout(mostrar);
});

carregar();
