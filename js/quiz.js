import { lerJSON, salvarJSON, carregarCodigos } from "./util.js";

/*
  Funcionalidade extra (Atividade 4): o quiz jogável da página inicial.
  - Sorteia 5 códigos do dados.json, mostra 4 opções de linguagem e cronometra a resposta.
  - Pontos pela tabela da página Sobre: até 5 s = 100, até 10 s = 70, até 20 s = 40, depois = 10, erro = 0.
  - Ranking e conquistas ficam no localStorage (JSON.stringify / JSON.parse).
*/

const RODADAS = 5;
const CHAVE_RANKING = "polyglotquiz:ranking";
const CHAVE_CONQUISTAS = "polyglotquiz:conquistas";

// jogadores de exemplo, para o ranking não começar vazio
const EXEMPLOS = [
  { nome: "Ada", pontos: 480, acertos: 5, data: "2026-11-12" },
  { nome: "Linus", pontos: 410, acertos: 5, data: "2026-11-12" },
  { nome: "Grace", pontos: 340, acertos: 4, data: "2026-11-11" },
  { nome: "Dennis", pontos: 270, acertos: 4, data: "2026-11-10" },
  { nome: "Margaret", pontos: 200, acertos: 3, data: "2026-11-09" },
];

const el = {
  status: document.querySelector("#quiz-status"),
  quiz: document.querySelector("#quiz"),
  progresso: document.querySelector("#quiz-progresso"),
  titulo: document.querySelector("#quiz-titulo"),
  codigo: document.querySelector("#quiz-codigo"),
  form: document.querySelector("#quiz-form"),
  opcoes: document.querySelector("#quiz-opcoes"),
  feedback: document.querySelector("#quiz-feedback"),
  proximo: document.querySelector("#quiz-proximo"),
  fim: document.querySelector("#quiz-fim"),
  resultado: document.querySelector("#quiz-resultado"),
  formNome: document.querySelector("#quiz-nome-form"),
  nome: document.querySelector("#quiz-nome"),
  erroNome: document.querySelector("#quiz-nome-erro"),
  reiniciar: document.querySelector("#quiz-reiniciar"),
  tbody: document.querySelector("#ranking-corpo"),
  conquistas: document.querySelector("#lista-conquistas"),
};

let todos = [];
let rodada = [];
let indice = 0;
let pontos = 0;
let acertos = 0;
let inicio = 0;
let respondido = false;
let conquistasDaPartida = [];

const sortear = (lista) => [...lista].sort(() => Math.random() - 0.5);

const pontosPorTempo = (s) => (s < 5 ? 100 : s < 10 ? 70 : s < 20 ? 40 : 10);

// ---------- ranking ----------

function lerRanking() {
  const salvo = lerJSON(CHAVE_RANKING, []);
  return Array.isArray(salvo) ? salvo.filter((j) => j && typeof j.nome === "string" && Number.isFinite(j.pontos)) : [];
}

function desenharRanking() {
  const jogadores = [
    ...EXEMPLOS.map((j) => ({ ...j, exemplo: true })),
    ...lerRanking(),
  ]
    .sort((a, b) => b.pontos - a.pontos)
    .slice(0, 5);

  el.tbody.replaceChildren(
    ...jogadores.map((j, i) => {
      const linha = document.createElement("tr");
      linha.dataset.exemplo = String(Boolean(j.exemplo));

      const posicao = document.createElement("th");
      posicao.scope = "row";
      posicao.textContent = `${i + 1}º`;

      const nome = document.createElement("td");
      nome.textContent = j.exemplo ? j.nome : `${j.nome} (você)`;

      const pts = document.createElement("td");
      pts.textContent = String(j.pontos);

      const ac = document.createElement("td");
      ac.textContent = `${j.acertos} de ${RODADAS}`;

      const quando = document.createElement("td");
      const tempo = document.createElement("time");
      tempo.dateTime = j.data;
      const [ano, mes, dia] = j.data.split("-");
      tempo.textContent = `${dia}/${mes}/${ano}`;
      quando.append(tempo);

      linha.append(posicao, nome, pts, ac, quando);
      return linha;
    })
  );
}

// ---------- conquistas: o estado mora em data-conquistada ----------

function desenharConquistas() {
  const ganhas = new Set(lerJSON(CHAVE_CONQUISTAS, []));
  for (const item of el.conquistas.querySelectorAll("[data-conquista]")) {
    const ganha = ganhas.has(item.dataset.conquista);
    item.dataset.conquistada = String(ganha);
    item.querySelector(".selo").textContent = ganha ? "Desbloqueada" : "Bloqueada";
  }
}

function desbloquear(id) {
  const ganhas = new Set(lerJSON(CHAVE_CONQUISTAS, []));
  if (ganhas.has(id)) return false;
  ganhas.add(id);
  salvarJSON(CHAVE_CONQUISTAS, [...ganhas]);
  conquistasDaPartida.push(id);
  return true;
}

// ---------- partida ----------

function novaPartida(focar = true) {
  rodada = sortear(todos).slice(0, RODADAS);
  indice = 0;
  pontos = 0;
  acertos = 0;
  conquistasDaPartida = [];
  el.fim.hidden = true;
  el.quiz.hidden = false;
  mostrarPergunta(focar);
}

function mostrarPergunta(focar = true) {
  const atual = rodada[indice];
  const linguagens = [...new Set(todos.map((c) => c.linguagem))];
  const erradas = sortear(linguagens.filter((l) => l !== atual.linguagem)).slice(0, 3);
  const opcoes = sortear([atual.linguagem, ...erradas]);

  el.progresso.textContent = `Código ${indice + 1} de ${RODADAS} · ${pontos} pontos`;
  el.titulo.textContent = `Código misterioso · ${atual.categoria}`; // o título do catálogo entregaria a linguagem
  el.codigo.textContent = atual.codigo;
  el.feedback.textContent = "";
  el.feedback.dataset.estado = "";
  el.proximo.hidden = true;
  el.form.querySelector("button[type=submit]").hidden = false;
  respondido = false;

  el.opcoes.replaceChildren(
    ...opcoes.map((linguagem, i) => {
      const bloco = document.createElement("div");
      bloco.className = "option";
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "linguagem";
      radio.id = `quiz-op-${i}`;
      radio.value = linguagem;
      radio.required = true;
      const rotulo = document.createElement("label");
      rotulo.htmlFor = radio.id;
      rotulo.textContent = linguagem;
      bloco.append(radio, rotulo);
      return bloco;
    })
  );
  inicio = performance.now();
  if (focar) el.opcoes.querySelector("input").focus();
}

function responder(evento) {
  evento.preventDefault();
  if (respondido) return;
  const escolhida = new FormData(el.form).get("linguagem");
  if (!escolhida) {
    el.feedback.textContent = "Escolha uma das linguagens antes de responder.";
    el.feedback.dataset.estado = "erro";
    return;
  }
  respondido = true;
  const segundos = (performance.now() - inicio) / 1000;
  const atual = rodada[indice];
  const acertou = escolhida === atual.linguagem;

  if (acertou) {
    const ganhos = pontosPorTempo(segundos);
    pontos += ganhos;
    acertos += 1;
    el.feedback.textContent = `Acertou em ${segundos.toFixed(1).replace(".", ",")} s! +${ganhos} pontos.`;
    el.feedback.dataset.estado = "ok";
    desbloquear("primeiro-passo");
    if (segundos < 5) desbloquear("relampago");
    if (atual.linguagem === "Haskell") desbloquear("funcional");
    if (atual.linguagem === "Brainfuck") desbloquear("mente-aberta");
  } else {
    el.feedback.textContent = `Era ${atual.linguagem}. Dica: ${atual.pistas[0]}.`;
    el.feedback.dataset.estado = "erro";
  }
  desenharConquistas();

  for (const radio of el.opcoes.querySelectorAll("input")) radio.disabled = true;
  el.form.querySelector("button[type=submit]").hidden = true;
  el.proximo.textContent = indice + 1 < RODADAS ? "Próximo código" : "Ver resultado";
  el.proximo.hidden = false;
  el.proximo.focus();
  el.progresso.textContent = `Código ${indice + 1} de ${RODADAS} · ${pontos} pontos`;
}

function avancar() {
  if (indice + 1 < RODADAS) {
    indice += 1;
    mostrarPergunta();
  } else {
    terminar();
  }
}

function terminar() {
  el.quiz.hidden = true;
  el.fim.hidden = false;
  const novas = conquistasDaPartida.length
    ? ` Conquistas novas nesta partida: ${conquistasDaPartida.length}.`
    : "";
  el.resultado.textContent = `Fim da partida: ${acertos} de ${RODADAS} acertos e ${pontos} pontos.${novas}`;
  el.nome.focus();
}

function salvarPontuacao(evento) {
  evento.preventDefault();
  const nome = el.nome.value.trim();
  if (nome.length < 2) {
    el.nome.setAttribute("aria-invalid", "true");
    el.erroNome.textContent = "Digite um nome com pelo menos 2 caracteres.";
    el.erroNome.hidden = false;
    el.nome.focus();
    return;
  }
  el.nome.setAttribute("aria-invalid", "false");
  el.erroNome.hidden = true;
  const ranking = lerRanking();
  ranking.push({ nome, pontos, acertos, data: new Date().toISOString().slice(0, 10) });
  salvarJSON(CHAVE_RANKING, ranking.sort((a, b) => b.pontos - a.pontos).slice(0, 20));
  desenharRanking();
  el.formNome.reset();
  el.resultado.textContent = `Pontuação de ${pontos} pontos salva no ranking deste navegador.`;
  el.reiniciar.focus();
}

// ---------- início ----------

desenharRanking();
desenharConquistas();

el.form.addEventListener("submit", responder);
el.proximo.addEventListener("click", avancar);
el.formNome.addEventListener("submit", salvarPontuacao);
el.reiniciar.addEventListener("click", () => novaPartida());

try {
  todos = await carregarCodigos();
  el.status.hidden = true;
  novaPartida(false); // na abertura da página o foco não é roubado
} catch (erro) {
  console.error(erro);
  el.status.textContent = `Não foi possível carregar os códigos do quiz: ${erro.message}.`;
  el.status.dataset.estado = "erro";
}
