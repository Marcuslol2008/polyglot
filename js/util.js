/* Funções compartilhadas entre as páginas (módulo ES). */

export const URL_DADOS = "dados.json";

// localStorage guarda só texto: JSON.stringify ao salvar, JSON.parse ao ler.
export function lerJSON(chave, padrao) {
  try {
    const texto = localStorage.getItem(chave);
    return texto === null ? padrao : JSON.parse(texto);
  } catch {
    return padrao; // JSON quebrado ou localStorage bloqueado
  }
}

export function salvarJSON(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch {
    return false; // modo privado ou cota cheia: o site continua funcionando
  }
}

// Carrega dados.json com fetch + async/await e erros em português.
export async function carregarCodigos() {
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

// Nível de um código, guardado em data-nivel nos cartões e nos botões de filtro.
export function nivelDe(codigo) {
  if (codigo.dificuldade <= 2) return "facil";
  if (codigo.dificuldade === 3) return "moderado";
  return "dificil";
}

export const ROTULO_NIVEL = { facil: "Fácil", moderado: "Moderado", dificil: "Difícil" };
