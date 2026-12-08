/*
  Aplica o tema salvo antes de a página ser desenhada (evita o "flash" de tema errado).
  Este arquivo é carregado no <head>, sem defer, e só mexe em um atributo: data-tema no <html>.
  O CSS faz o resto: [data-tema="claro"] troca os valores das variáveis de cor.
*/
(function () {
  var tema = "escuro";
  try {
    var salvo = localStorage.getItem("polyglotquiz:tema");
    if (salvo === "claro" || salvo === "escuro") {
      tema = salvo;
    }
  } catch (erro) {
    // localStorage bloqueado: fica com o tema padrão
  }
  document.documentElement.dataset.tema = tema;
})();
