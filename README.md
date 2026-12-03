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

- **`dados.json` válido** com 15 itens e 10 campos, incluindo number, boolean, array e objeto aninhado (descritos abaixo). Todos os trechos de código foram executados para conferir que funcionam.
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
  "codigo": "def fatorial(n):\n    return 1 if n <= 1 else n * fatorial(n - 1)"
}
```

### Validação W3C

![Resultado da validação da página 'catalogo' no W3C Nu Html Checker, sem erros](prints/validador-catalogo.png)

