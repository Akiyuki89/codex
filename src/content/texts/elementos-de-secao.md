> [!definicao]
>
> São elementos que dizem **o papel de cada parte** da página. Na tela, parecem uma `<div>`. Para o navegador, os buscadores e os leitores de tela, fazem toda a diferença.

```html-vivo
<header>header: logotipo e menu</header>
<nav>nav: links principais</nav>
<main>
  main: o assunto da página
  <article>article: um texto completo
    <section>section: uma parte dele</section>
    <section>section: outra parte</section>
  </article>
</main>
<aside>aside: conteúdo relacionado</aside>
<footer>footer: contato e avisos</footer>
```

```css-oculto
body { display: grid; gap: 8px; grid-template: "h h" "n n" "m a" "f f" / 2fr 1fr; font-size: 14px; }
body > *, article, section { padding: 10px; border: 2px solid #7fb8a8; border-radius: 8px; background: rgb(31 157 127 / 0.08); }
header { grid-area: h; } nav { grid-area: n; } main { grid-area: m; } aside { grid-area: a; } footer { grid-area: f; }
article, section { margin-top: 8px; }
```

O layout em colunas veio do CSS. Os elementos dão só o significado.

## O que vai em cada um

- **`<header>`:** a abertura da página ou de um artigo: logotipo, título, autor.
- **`<nav>`:** um grupo importante de links, como o menu ou o sumário.
- **`<main>`:** o conteúdo principal, que não se repete em outras páginas. Só pode haver **um visível**.
- **`<article>`:** algo que faz sentido **sozinho**: uma notícia, um comentário, um produto.
- **`<section>`:** uma parte de um assunto, com título próprio.
- **`<aside>`:** conteúdo ligado ao assunto, mas que pode sair sem fazer falta.
- **`<footer>`:** o fechamento: contato, direitos autorais, links legais.

## article, section ou div?

```ramos
O que é este bloco?
Faz sentido em outro site, sozinho: article
É um capítulo do assunto e tem título: section
Só preciso agrupar para o CSS: div
```

> [!sim] Uma boa página
>
> ```html
> <main>
>   <h1>Receitas</h1>
>   <article>
>     <h2>Bolo de fubá</h2>
>     <p>…</p>
>   </article>
> </main>
> ```

> [!nao] Sopa de div
>
> ```html
> <div class="main">
>   <div class="titulo">Receitas</div>
>   <div class="post">
>     <div class="sub">Bolo de fubá</div>
>     <div>…</div>
>   </div>
> </div>
> ```

## Quem ganha com isso

```animacao
regioes-da-pagina
```

> [!atencao] Mais de um nav
>
> Se a página tem dois menus, dê nome a eles: `<nav aria-label="Principal">` e `<nav aria-label="Rodapé">`. Sem isso, o leitor de tela diz só “navegação” para os dois.
