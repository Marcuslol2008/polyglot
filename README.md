# PolyglotQuiz — O Jogo do Adivinhe a Linguagem

Projeto desenvolvido para a disciplina **Linguagem de Script para Web** (IFTM - Campus Uberaba Parque Tecnológico, 2026).

- **Tema escolhido:** Linguagens de Programação - quiz gamificado em que o jogador vê um trecho de código misterioso e adivinha a linguagem de programação entre 4 opções
- **Site publicado (GitHub Pages):** [https://marcuslol2008.github.io/polyglot/](https://marcuslol2008.github.io/polyglot/)

## Atividade 1 — Página Semântica

Nesta etapa foi desenvolvida a página inicial do projeto utilizando exclusivamente HTML5 semântico e CSS3 externo responsivo:

- Estrutura com landmarks (`header`, `nav`, `main`, `aside`, `footer`) e link de acessibilidade "Pular para o conteúdo".
- `lang="pt-BR"`, `meta viewport` e `title` próprio.
- Hierarquia estrita de títulos (`h1` único até `h3` sem saltos de nível).
- Três artigos em destaque (Brainfuck, Haskell e Python) utilizando `figure`, `figcaption`, atributos `alt` descritivos e dimensões (`width` e `height`).
- Tabela de ranking estruturada com `caption`, `thead`, `tbody` e `th` com `scope`.
- Formulário de contato acessível, agrupado com `fieldset`/`legend` e todos os campos associados a `label`, com tipos corretos (`text`, `email`, `url`, `select`, `textarea` e `checkbox`).
- Uso de `time`, `address`, `strong` e `em` onde fazem sentido.
- CSS externo (`css/style.css`) em abordagem mobile-first: uma coluna no celular, duas colunas em telas médias e barra lateral (`aside`) em telas grandes.

### Validação W3C

![Resultado da validação da página 'index' no W3C Nu Html Checker, sem erros](prints/validador-index.png)

## Atividade 2 — SEO

Nesta etapa o site foi otimizado para buscadores e ganhou duas páginas novas, que também permitem testar a navegação entre páginas. Os detalhes e as medições com Lighthouse estão em [SEO.md](SEO.md).

- **Novas páginas:** [Linguagens](linguagens.html) (o mesmo código em Python, Haskell, JavaScript e Brainfuck, com as pistas de cada sintaxe) e [Sobre](sobre.html) (pontuação, conquistas e próximas etapas). O menu é o mesmo nas três páginas, e as páginas internas têm trilha de navegação.
- **`title`, `description` e `canonical`** únicos em cada página.
- **Open Graph** completo, com imagem de 1200×630 px (`images/og-cover.png`), e **favicon** em `favicon.svg`.
- **Dados estruturados (JSON-LD)** em cada página: `WebSite` no início, `CollectionPage` no guia de linguagens e `AboutPage` na página Sobre.
- **`robots.txt` e `sitemap.xml`** na raiz do projeto, com URLs absolutas.
- **Imagens, URLs e links internos:** imagens com `alt`, `width`, `height` e `loading="lazy"`, links com texto descritivo e arquivos com nomes curtos e sem parâmetros.
- **Lighthouse antes e depois:** comparação das notas da versão da Atividade 1 com a versão otimizada, em [SEO.md](SEO.md).

### Validação W3C

![Resultado da validação das páginas 'index', 'linguagens' e 'sobre' no W3C Nu Html Checker, sem erros](prints/validador-index.png)
![](prints/validador-linguagens.png)
![](prints/validador-sobre.png)

### Lighthouse Antes/Depois
![Medições do site com Lighthouse na versão anterior](prints/lighthouse-antes.png)
![Medições do site com Lighthouse na versão atual](prints/lighthouse-depois.png)

## Atividade 3 — Catálogo Dinâmico em JSON

Nesta etapa foi criada a página [Catálogo de códigos](catalogo.html), com link no menu de todas as páginas. Ela transforma o tema do projeto em dados: um arquivo JSON próprio, carregado e exibido com JavaScript, com os trechos de código que alimentam o quiz.

- **`dados.json` válido** com 15 itens e 11 campos, incluindo number, boolean, array e objeto aninhado (descritos abaixo). Todos os trechos de código foram executados para conferir que funcionam.
- **Carregamento com `fetch` + `async/await`**, verificando `resposta.ok` e mostrando uma mensagem amigável na tela quando algo falha (arquivo não encontrado, erro do servidor, JSON inválido ou sem acesso ao arquivo).
- **Renderização segura** com `<template>` + `textContent`. Nenhum dado do JSON entra na página como HTML, e o código não usa `innerHTML`.
- **Busca por texto** (título, linguagem, categoria, criador e pistas, ignorando acentos), **filtro por categoria** (o `select` é gerado a partir dos dados) e **ordenação** por título, linguagem, dificuldade, tempo médio ou ano da linguagem.
- **Resumo calculado com `reduce`** (dificuldade média, tempo médio, código mais difícil e mais rápido), que muda junto com os filtros.
- **Favoritos** salvos com `JSON.stringify` no `localStorage` (chave `polyglotquiz:favoritos`) e restaurados ao abrir a página. Também é possível mostrar só os favoritos.
- **Acessibilidade:** o contador de resultados é uma região `aria-live`, há mensagem quando o filtro não encontra nada, os botões de favorito usam `aria-pressed` e o foco volta ao botão depois que a lista é redesenhada.
- **Arquivos novos:** `catalogo.html`, `js/catalogo.js` e `dados.json`.

### Campos do `dados.json`

O arquivo é uma lista (array) de objetos. Cada objeto descreve um trecho de código:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | number | Identificador único do código. Também é o valor guardado nos favoritos. |
| `titulo` | string | Nome do desafio, por exemplo "Fatorial recursivo". |
| `linguagem` | string | Linguagem em que o trecho está escrito. |
| `categoria` | string | Grupo do problema: `Matemática`, `Texto`, `Listas e laços` ou `Esotéricas`. Alimenta o filtro. |
| `dificuldade` | number | Nível de 1 (fácil) a 5 (difícil) para reconhecer a linguagem. |
| `tempoMedio` | number | Tempo médio estimado, em segundos, para acertar o desafio. |
| `recursivo` | boolean | `true` se o trecho usa recursão. |
| `pistas` | array de strings | Detalhes da sintaxe que ajudam a identificar a linguagem. |
| `origem` | objeto | Dados da linguagem: `ano` (number) e `criador` (string). |
| `imagem` | string | Caminho da ilustração da linguagem (`images/lang-*.svg`), usada no `<dialog>` de detalhes (Atividade 4). |
| `codigo` | string | O trecho de código, com `\n` nas quebras de linha. |

Exemplo de um item:

```json
{
  "id": 1,
  "titulo": "Fatorial recursivo",
  "linguagem": "Python",
  "categoria": "Matemática",
  "dificuldade": 1,
  "tempoMedio": 8,
  "recursivo": true,
  "pistas": ["Dois-pontos no fim da linha e recuo marcando o bloco", "Palavras-chave em inglês: def, return, if e else"],
  "origem": { "ano": 1991, "criador": "Guido van Rossum" },
  "imagem": "images/lang-python.svg",
  "codigo": "def fatorial(n):\n    return 1 if n <= 1 else n * fatorial(n - 1)"
}
```

### Validação W3C

![Resultado da validação da página 'catalogo' no W3C Nu Html Checker, sem erros](prints/validador-catalogo.png)

## Atividade 4 — Site Integrado e Interativo

Nesta etapa as três atividades anteriores foram unidas em um só site: o mesmo cabeçalho, menu, tema e rodapé em todas as páginas, e o `dados.json` da Atividade 3 passou a alimentar o catálogo, o `<dialog>` de detalhes e o quiz jogável da página inicial. A regra do projeto é **o estado mora no atributo e o visual mora no CSS**: o JavaScript só troca o valor de `aria-expanded`, `aria-pressed`, `data-tema`, `data-nivel`, `hidden` e `aria-invalid`.

### Estrutura do projeto

| Arquivo | Papel |
|---|---|
| `index.html`, `linguagens.html`, `sobre.html`, `catalogo.html` | Estrutura e conteúdo (4 páginas com o mesmo menu e `aria-current`) |
| `css/style.css` | Variáveis, tema claro/escuro, grid responsivo e estados por atributo |
| `js/tema.js` | Aplica o tema salvo antes de a página aparecer (evita piscar) |
| `js/app.js` | Menu, botão de tema e validação de formulários (todas as páginas) |
| `js/catalogo.js` | Catálogo: busca, filtros, favoritos e `<dialog>` |
| `js/quiz.js` | Funcionalidade extra: quiz, ranking e conquistas |
| `js/util.js` | Funções compartilhadas: `fetch` do JSON, `localStorage` e nível de dificuldade |
| `dados.json`, `images/` | Dados e ilustrações |

Todo o HTML, CSS e JavaScript ficam em arquivos separados, sem `onclick` nem `style` inline. Os scripts entram no `<head>` com `type="module"` (que já é adiado).

### Requisitos da atividade

- **Site com 3 ou mais páginas e menu com `aria-current`:** 4 páginas (Início, Linguagens, Catálogo e Sobre) com o mesmo menu. A página atual tem `aria-current="page"`.
- **Menu responsivo com `aria-expanded` e `hidden`:** no celular o botão **Menu** liga e desliga o atributo `hidden` do `<nav>` e troca `aria-expanded`. O botão é ligado ao menu por `aria-controls`, a tecla Esc fecha o menu e tocar em um link também. No computador o menu fica sempre aberto. Sem JavaScript o menu fica visível e o botão nem aparece. Sem bibliotecas.
- **Tema claro/escuro com variáveis CSS e `data-tema`:** todas as cores são variáveis em `:root`. O atributo `data-tema` no `<html>` troca os valores (`[data-tema="claro"]`), e o botão de tema atualiza `aria-pressed`. A escolha fica salva no `localStorage` (`polyglotquiz:tema`) e vale para todas as páginas.
- **Cards do JSON com `data-*` e filtros por `dataset`:** cada cartão do catálogo tem `data-id`, `data-nivel` (`facil`, `moderado` ou `dificil`, calculado a partir da dificuldade), `data-categoria` e `data-favorito`. Os botões **Todos / Fácil / Moderado / Difícil** têm `data-nivel`, usam um único ouvinte (delegação com `closest`) e marcam o ativo com a classe `ativo` e `aria-pressed`. O CSS destaca `.cartao[data-nivel="dificil"]` com contorno vermelho. Os filtros se combinam com a busca, a categoria e os favoritos da Atividade 3.
- **Detalhe em `<dialog>` com `src` e `alt` por `setAttribute`:** o botão **Ver detalhes** abre o `<dialog>` com `showModal()`. O JavaScript troca `src` e `alt` da imagem com `setAttribute`, além do título, do código e das pistas (sempre com `textContent`). Fecha com Esc, com o botão **Fechar** (`method="dialog"`) ou clicando no fundo.
- **Formulário com `required`, `pattern`, `min`/`minlength`, `aria-invalid` e mensagens na tela:** o formulário de contato tem `novalidate`, e a validação é feita pelos próprios atributos com `checkValidity()` e `validity`. Regras: nome com `required`, `minlength="3"`, `maxlength="60"` e `pattern` (só letras e espaços); e-mail com `type="email"`; perfil do GitHub com `type="url"` e `pattern`; linguagem em `select required`; quantidade de linguagens com `type="number"`, `min="1"` e `max="50"`; mensagem com `minlength="10"` e `maxlength="500"`. Cada campo inválido recebe `aria-invalid="true"` e uma mensagem logo abaixo, ligada por `aria-describedby`. O resumo aparece em um `<output aria-live="polite">`, e o foco vai para o primeiro campo com erro. Com os dados válidos, `FormData` vira um objeto e é salvo como JSON no `localStorage`. Como o site é estático, essa validação ajuda quem usa o site, mas **não substitui a validação no servidor**.
- **Acessibilidade:** link "Pular para o conteúdo", `lang`, foco visível, controles nativos (botões, `<dialog>`, `<form>`) que funcionam com o teclado, `aria-live` nas mensagens, `aria-pressed` e `aria-expanded` para o estado e contraste conferido nos dois temas.
- **Publicação:** GitHub Pages, em [https://marcuslol2008.github.io/polyglot/](https://marcuslol2008.github.io/polyglot/).

### Funcionalidade extra: quiz jogável com ranking e conquistas

O quiz que era só uma ideia na Atividade 1 agora funciona na seção **Desafio da rodada** da página inicial (`js/quiz.js`):

- Cada partida sorteia **5 códigos** do `dados.json` e mostra **4 opções** de linguagem (a certa e 3 sorteadas).
- O tempo de cada resposta é medido e vira pontos pela tabela da página [Sobre](sobre.html#pontuacao): até 5 s vale 100, até 10 s vale 70, até 20 s vale 40, depois disso 10, e erro vale 0.
- Ao acertar ou errar, o jogo mostra o resultado (com uma dica da sintaxe quando erra) e libera o próximo código.
- No fim, o jogador salva o nome e a pontuação no **ranking**, guardado no `localStorage` (`polyglotquiz:ranking`) e mostrado na tabela do **Top 5**. Os nomes de exemplo ficam até serem superados.
- As **4 conquistas** (Primeiro passo, Relâmpago, Funcional e Mente aberta) são desbloqueadas de verdade e ficam salvas (`polyglotquiz:conquistas`). O estado aparece em `data-conquistada` e o CSS reage a ele.

### Imagens

**Tema escuro e tema claro** (mesma página, só muda `data-tema`)

![Catálogo no tema escuro](prints/a4-tema-escuro.png)
![Catálogo no tema claro](prints/a4-tema-claro.png)

**Filtro por nível com `data-nivel` (Difícil)**

![Catálogo filtrado pelo nível difícil](prints/a4-filtro-dificil.png)

**`<dialog>` com `src` e `alt` dinâmicos**

![Janela de detalhes aberta com a ilustração da linguagem](prints/a4-dialog.png)

**Menu no celular (`aria-expanded` e `hidden`)**

![Menu aberto no celular](prints/a4-menu-celular.png)

**Formulário com validação por atributos**

![Formulário com mensagens de erro e campos destacados com aria-invalid](prints/a4-formulario.png)

**Quiz jogável**

![Quiz com um código misterioso e quatro opções](prints/a4-quiz.png)

### Validação Lighthouse

As notas do Lighthouse (as 4 categorias) desta versão estão em [SEO.md](SEO.md).

![Lighthouse da versão final](prints/lighthouse-atividade4.png)
