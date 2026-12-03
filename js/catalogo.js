"use strict";

/*
  Catálogo de códigos do PolyglotQuiz (Atividade 3).
  - Carrega dados.json com fetch + async/await, verificando r.ok.
  - Desenha os cartões com <template> + textContent: os dados entram sempre como texto puro.
  - Busca por texto, filtro por categoria (gerado a partir dos dados) e ordenação.
  - Resumo calculado com reduce, que muda junto com o filtro.
  - Favoritos salvos com JSON.stringify no localStorage e restaurados ao abrir.
*/

const URL_DADOS = "dados.json";
const CHAVE_FAVORITOS = "polyglotquiz:favoritos";

const form = document.querySelector("#filtros");
const campos = form.querySelector("fieldset");
const seletorCategoria = document.querySelector("#categoria");
const lista = document.querySelector("#lista");
const modelo = document.querySelector("#tpl-codigo");
const contador = document.querySelector("#contador");
const avisoErro = document.querySelector("#erro");
const avisoVazio = document.querySelector("#vazio");
const stats = {
  dificuldade: document.querySelector("#stat-dificuldade"),
  tempo: document.querySelector("#stat-tempo"),
  dificil: document.querySelector("#stat-dificil"),
  rapido: document.querySelector("#stat-rapido"),
};

let codigos = [];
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

// ---------- favoritos (localStorage guarda só texto: JSON.stringify / JSON.parse) ----------

function lerFavoritos() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS) ?? "[]");
    return new Set(Array.isArray(salvo) ? salvo.filter(Number.isInteger) : []);
  } catch {
    return new Set(); // JSON quebrado ou localStorage bloqueado: começa sem favoritos
  }
}

function salvarFavoritos() {
  try {
    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify([...favoritos]));
  } catch {
    // localStorage indisponível (modo privado, por exemplo): o site continua funcionando
  }
}

// ---------- carregamento ----------

async function buscarDados() {
  let resposta;
  try {
    resposta = await fetch(URL_DADOS);
  } catch {
    throw new Error("sem acesso ao arquivo de dados (verifique a conexão ou abra o site pelo Live Server)");
  }
  if (!resposta.ok) {
    throw new Error(`o servidor respondeu HTTP ${resposta.status}`);
  }
  let dados;
  try {
    dados = await resposta.json(); // texto JSON -> array de objetos
  } catch {
    throw new Error("o arquivo dados.json está com formato inválido");
  }
  if (!Array.isArray(dados) || dados.length === 0) {
    throw new Error("o arquivo dados.json não trouxe uma lista de códigos");
  }
  return dados;
}

async function carregar() {
  campos.disabled = true;
  contador.textContent = "Carregando o catálogo…";
  try {
    codigos = await buscarDados();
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

// ---------- busca, filtro e ordenação ----------

const normalizar = (texto) =>
  String(texto)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // tira acentos: "recursão" também acha "recursao"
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
    .filter((c) => !soFavoritos || favoritos.has(c.id));

  // filter devolve um array novo, então o sort não altera a lista original
  const visiveis = [...filtrados].sort(COMPARADORES[ordem] ?? porTitulo);

  lista.replaceChildren(...visiveis.map(criarCartao));
  avisoVazio.hidden = visiveis.length > 0;
  contador.textContent = `Mostrando ${visiveis.length} de ${codigos.length} códigos`;
  resumir(filtrados);
}

// ---------- resumo com reduce (muda com o filtro) ----------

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

// ---------- renderização segura: <template> + textContent ----------

function criarCartao(codigo) {
  const cartao = modelo.content.firstElementChild.cloneNode(true);
  const favorito = favoritos.has(codigo.id);

  cartao.dataset.id = codigo.id;
  cartao.dataset.favorito = String(favorito);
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

  const botao = cartao.querySelector(".fav");
  botao.setAttribute("aria-pressed", String(favorito));
  botao.setAttribute("aria-label", `Favoritar ${codigo.titulo} (${codigo.linguagem})`);
  botao.textContent = favorito ? "★ Favorito" : "☆ Favoritar";
  return cartao;
}

// ---------- eventos ----------

// um único ouvinte para todos os botões (delegação de eventos)
lista.addEventListener("click", (evento) => {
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
  // a lista foi redesenhada: devolve o foco ao botão (ou à lista, se o cartão sumiu)
  (lista.querySelector(`[data-id="${id}"] .fav`) ?? lista).focus();
});

form.addEventListener("input", mostrar);
form.addEventListener("submit", (evento) => evento.preventDefault());
form.addEventListener("reset", () => setTimeout(mostrar)); // espera o formulário voltar ao padrão

carregar();
