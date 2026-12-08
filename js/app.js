import { lerJSON, salvarJSON } from "./util.js";

/*
  Comportamento comum a todas as páginas (Atividade 4).
  Regra do projeto: o ESTADO mora em atributos (aria-expanded, aria-pressed, data-tema, hidden,
  aria-invalid) e o VISUAL mora no CSS. O JavaScript só troca o valor do atributo.
*/

const raiz = document.documentElement;

// ---------- 1) Menu: aria-expanded + hidden ----------
const botaoMenu = document.querySelector("#btn-menu");
const menu = document.querySelector("#menu");
const telaPequena = window.matchMedia("(max-width: 47.99rem)");

function definirMenu(aberto) {
  botaoMenu.setAttribute("aria-expanded", String(aberto));
  menu.toggleAttribute("hidden", !aberto);
}

if (botaoMenu && menu) {
  botaoMenu.hidden = false; // sem JavaScript o menu fica sempre visível e o botão nem aparece
  definirMenu(!telaPequena.matches); // celular: começa fechado

  botaoMenu.addEventListener("click", () => {
    const aberto = botaoMenu.getAttribute("aria-expanded") === "true"; // atributo é texto!
    definirMenu(!aberto);
  });

  // Esc fecha o menu e devolve o foco ao botão
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && telaPequena.matches && !menu.hidden) {
      definirMenu(false);
      botaoMenu.focus();
    }
  });

  // tocar em um link do menu fecha o menu no celular
  menu.addEventListener("click", (evento) => {
    if (telaPequena.matches && evento.target.closest("a")) definirMenu(false);
  });

  // girar o celular ou redimensionar a janela
  telaPequena.addEventListener("change", () => definirMenu(!telaPequena.matches));
}

// ---------- 2) Tema: data-tema no <html> + aria-pressed + localStorage ----------
const botaoTema = document.querySelector("#btn-tema");

function aplicarTema(tema) {
  raiz.dataset.tema = tema;
  botaoTema?.setAttribute("aria-pressed", String(tema === "escuro"));
  try {
    localStorage.setItem("polyglotquiz:tema", tema);
  } catch {
    // sem localStorage o tema vale só até recarregar
  }
}

if (botaoTema) {
  botaoTema.hidden = false;
  botaoTema.setAttribute("aria-pressed", String(raiz.dataset.tema === "escuro"));
  botaoTema.addEventListener("click", () => {
    aplicarTema(raiz.dataset.tema === "escuro" ? "claro" : "escuro");
  });
}

// ---------- 3) Formulários com validação por atributos ----------
/*
  O HTML declara as regras (required, minlength, maxlength, pattern, min, max, type).
  O navegador sabe checá-las (checkValidity), e o novalidate no <form> deixa a mensagem por nossa conta.
*/
function mensagemDeErro(campo) {
  const v = campo.validity;
  if (v.valueMissing) return "Preencha este campo.";
  if (v.tooShort) return `Use pelo menos ${campo.minLength} caracteres (agora são ${campo.value.length}).`;
  if (v.tooLong) return `Use no máximo ${campo.maxLength} caracteres.`;
  if (v.rangeUnderflow) return `O valor mínimo é ${campo.min}.`;
  if (v.rangeOverflow) return `O valor máximo é ${campo.max}.`;
  if (v.typeMismatch) return campo.dataset.erroTipo ?? "O formato não é válido.";
  if (v.patternMismatch) return campo.dataset.erroPadrao ?? "O formato não é válido.";
  return "Valor inválido.";
}

function validarCampo(campo) {
  // só campos de preenchimento entram (botões e <fieldset> não recebem aria-invalid)
  if (!campo.matches("input, select, textarea") || !campo.willValidate) return true;
  const valido = campo.checkValidity();
  campo.setAttribute("aria-invalid", String(!valido));
  const aviso = campo.form.querySelector(`[data-erro-de="${campo.id}"]`);
  if (aviso) {
    aviso.textContent = valido ? "" : mensagemDeErro(campo);
    aviso.hidden = valido;
  }
  return valido;
}

function iniciarFormulario(form) {
  const saida = form.querySelector("output");
  const chave = form.dataset.guardar;

  // Só valida ao enviar e, depois disso, enquanto a pessoa corrige. Validar ao sair de cada campo faria
  // as mensagens aparecerem e empurrarem o botão "Enviar" no meio do toque.
  form.addEventListener("input", (evento) => {
    if (form.dataset.tentou === "true" && evento.target.matches("input, select, textarea")) {
      validarCampo(evento.target);
    }
  });
  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    form.dataset.tentou = "true";
    const invalidos = [...form.elements].filter((campo) => !validarCampo(campo));

    if (invalidos.length > 0) {
      saida.value = `Confira os campos destacados (${invalidos.length}).`;
      saida.dataset.estado = "erro";
      invalidos[0].focus();
      return;
    }

    const dados = Object.fromEntries(new FormData(form)); // FormData -> objeto -> JSON
    if (chave) {
      const guardados = lerJSON(chave, []);
      guardados.push({ ...dados, enviadoEm: new Date().toISOString() });
      salvarJSON(chave, guardados.slice(-20));
    }
    form.reset(); // o reset também limpa o <output>, então a mensagem vem depois
    form.dataset.tentou = "false";
    for (const campo of form.elements) campo.removeAttribute("aria-invalid");
    saida.value = "Mensagem registrada neste navegador. Obrigado pela sugestão!";
    saida.dataset.estado = "ok";
  });

  form.addEventListener("reset", () => {
    for (const aviso of form.querySelectorAll("[data-erro-de]")) {
      aviso.textContent = "";
      aviso.hidden = true;
    }
  });
}

document.querySelectorAll("form[data-validar]").forEach(iniciarFormulario);
