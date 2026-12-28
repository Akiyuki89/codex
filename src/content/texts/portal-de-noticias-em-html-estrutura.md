> [!definicao]
>
> **HTML semântico** é escolher a etiqueta pelo **significado**, e não pela aparência. `<nav>` diz “aqui se navega”. `<div>` não diz nada.

> [!analogia] As placas do hospital
>
> Você entra num hospital que não conhece. Procura as **placas**: Emergência, Exames, Saída. Ninguém lê todas as portas em ordem até achar a sua. Quem usa leitor de tela também não: ele pede “próximo título” ou “conteúdo principal”. Sem placas, só resta tentar porta por porta.

```animacao
placas-do-hospital-html
```

## A capa

```html moldes/paginas/capa.html
<!doctype html>
<html lang="pt-BR">
<head>
{{>cabeca}}
</head>
<body>
{{>topo}}
<main id="conteudo" tabindex="-1">
  <h1>Notícias de hoje</h1>
  {{#urgente}}
  <p class="urgente"><strong>Urgente:</strong> <a href="/noticia/{{slug}}">{{titulo}}</a></p>
  {{/urgente}}
  <div class="grade">
    {{#noticias}}{{>cartao}}{{/noticias}}
  </div>
</main>
{{>rodape}}
</body>
</html>
```

São poucas linhas porque o resto está nas partes. Repare na ordem: `<h1>` diz do que trata a página, o aviso urgente **já vem no HTML**, e os cartões seguem a ordem de importância.

## O topo

```html moldes/partes/topo.html
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <a class="marca" href="/" {{#naCapa}}aria-current="page"{{/naCapa}}>Portal do Bairro</a>
  <nav aria-label="Editorias">
    <ul>
      {{#editorias}}
      <li><a href="/busca?q={{.}}">{{.}}</a></li>
      {{/editorias}}
    </ul>
  </nav>
  <search>
    <form action="/busca">
      <label for="q">Buscar notícias</label>
      <input id="q" name="q" type="search" value="{{busca}}" enterkeyhint="search" required>
      <button type="submit">Buscar</button>
    </form>
  </search>
</header>
```

| Etiqueta | O que o leitor de tela anuncia |
| --- | --- |
| `<header>` no topo da página | Cabeçalho |
| `<nav aria-label="Editorias">` | Navegação, Editorias |
| `<search>` | Busca |
| `<main>` | Conteúdo principal |
| `<footer>` no fim da página | Rodapé |

O `aria-label` do `<nav>` só é preciso porque um site costuma ter mais de uma navegação, e “navegação, navegação” não ajuda.

## Pular o menu

O primeiro link da página é invisível até receber foco. Quem usa teclado aperta Tab, vê “Pular para o conteúdo”, aperta Enter e escapa de oito paradas.

Dois detalhes fazem funcionar:

- O destino tem `tabindex="-1"`, para poder **receber** o foco sem entrar na fila do Tab.
- O CSS **empurra** o link para fora da tela. Com `display: none`, ele também sumiria para o teclado.

## O cartão

```html moldes/partes/cartao.html
<article class="cartao {{#principal}}principal{{/principal}}">
  {{#foto}}{{>foto}}{{/foto}}
  <p class="editoria">{{editoria}}</p>
  <h2><a href="/noticia/{{slug}}">{{titulo}}</a></h2>
  <p>{{resumo}}</p>
  <p class="quando"><time datetime="{{publicadaEm}}">{{quando}}</time></p>
</article>
```

- **`<article>`** marca algo que faz sentido sozinho, mesmo fora da página.
- **O título é `<h2>`**, porque está um nível abaixo do `<h1>`. Tamanho de letra é assunto do CSS.
- **`<time datetime>`** guarda a data que a máquina entende, e mostra a que a pessoa entende.
- **O link é só o título.** Se envolvesse o cartão, o leitor de tela leria foto, editoria, título e resumo como um nome de link enorme.

## A página de busca

```html moldes/paginas/busca.html
<!doctype html>
<html lang="pt-BR">
<head>
{{>cabeca}}
<meta name="robots" content="noindex">
</head>
<body>
{{>topo}}
<main id="conteudo" tabindex="-1">
  <h1>Busca por “{{busca}}”</h1>
  <p>{{contagem}}</p>
  <div class="grade">
    {{#noticias}}{{>cartao}}{{/noticias}}
  </div>
</main>
{{>rodape}}
</body>
</html>
```

Ela reaproveita o topo, o cartão e o rodapé. O endereço carrega a pergunta: `/busca?q=onibus` pode ser guardado e enviado. Como é uma lista que muda sempre, `noindex` pede aos buscadores que não a guardem.

```html moldes/partes/rodape.html
<footer class="rodape">
  <p>Portal do Bairro, feito por quem mora aqui.</p>
  <address>Fale com a redação: <a href="mailto:redacao@portal.exemplo">redacao@portal.exemplo</a></address>
</footer>
```

> [!nao] `<div onclick>`
>
> A mão clica, e parece um link. Só que o Tab não para ali, o Enter não faz nada, o leitor de tela não anuncia, e “abrir em nova aba” não existe. Para ir a outro lugar, use `<a href>`. Para fazer algo na página, `<button>`.

> [!atencao] Mais ARIA não é melhor
>
> `role="navigation"` num `<nav>` repete o que a etiqueta já disse. O atributo ARIA errado é pior do que nenhum, porque **mente** para quem não pode conferir. Use a etiqueta certa e deixe o ARIA para o que o HTML não consegue dizer, como o nome de cada navegação.
