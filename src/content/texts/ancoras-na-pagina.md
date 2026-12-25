> [!definicao]
>
> Uma **âncora** leva a pessoa a um ponto da própria página. O destino recebe um `id`, e o link aponta para `#` seguido desse `id`.

```html-vivo altura=230
<nav>
  <a href="#historia">História</a> ·
  <a href="#receita">Receita</a> ·
  <a href="#dicas">Dicas</a>
</nav>

<h2 id="historia">História</h2>
<p>O pão de queijo nasceu em Minas Gerais.</p>
<h2 id="receita">Receita</h2>
<p>Polvilho, leite, óleo, ovos e queijo curado.</p>
<h2 id="dicas">Dicas</h2>
<p>Congele as bolinhas ainda cruas.</p>
```

```css-oculto
nav { position: sticky; top: 0; padding: 8px 0; background: #fff; }
h2 { scroll-margin-top: 56px; }
p { min-height: 60px; }
```

Clique nos links: a página rola até a seção.

## Também funciona de fora

Junte a âncora ao endereço para abrir outra página já no ponto certo:

```html
<a href="/receitas/pao-de-queijo#dicas">Dicas do pão de queijo</a>
```

> [!atencao] Regras do id
>
> Ele é **único** na página, não pode ter espaços e diferencia maiúsculas de minúsculas: `#Receita` não acha `id="receita"`.

## Dois ajustes no CSS

```css
h2 {
  scroll-margin-top: 80px;   /* altura do cabeçalho fixo */
}

@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}
```

- **`scroll-margin-top`:** sem ele, um cabeçalho fixo cobre o título da seção.
- **`scroll-behavior`:** deixa a rolagem suave. A condição respeita quem pediu menos animação no sistema, porque o movimento pode causar tontura.

## Pular para o conteúdo

É a âncora mais útil para quem navega com o teclado. O primeiro link da página leva direto ao conteúdo, sem passar por todo o menu.

```html
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<!-- cabeçalho e menu -->
<main id="conteudo">…</main>
```

Costuma ficar escondido e aparecer só ao receber foco.
