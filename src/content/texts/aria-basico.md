> [!definicao]
>
> **ARIA** é um conjunto de atributos que dizem ao leitor de tela o **papel**, o **nome** e o **estado** de um elemento, quando o HTML não consegue dizer sozinho.

> [!atencao] A primeira regra da ARIA é não usar ARIA
>
> Se existe um elemento que faz o que você quer, use-o. ARIA errada é pior que ARIA nenhuma, porque **engana** quem depende dela.

ARIA só muda o que é **anunciado**. Uma `<div role="button">` é lida como botão, mas continua sem foco e sem responder ao Enter.

> [!nao] Recriar o botão
>
> ```html
> <div role="button"
>      tabindex="0">Salvar</div>
> ```

> [!sim] Usar o botão
>
> ```html
> <button>Salvar</button>
> ```

## Os que você vai usar de verdade

### Dar um nome: aria-label

Para botões que só têm um ícone.

```html
<button aria-label="Fechar">
  <svg aria-hidden="true">…</svg>
</button>
```

### Dizer se está aberto: aria-expanded

Para um botão que abre e fecha algo. O JavaScript troca o valor.

```html
<button aria-expanded="false" aria-controls="menu">Menu</button>
<ul id="menu" hidden>…</ul>
```

### Marcar a página atual: aria-current

```html
<nav>
  <a href="/" aria-current="page">Início</a>
  <a href="/contato">Contato</a>
</nav>
```

### Avisar sem mudar o foco: aria-live

O texto que o JavaScript colocar aqui é lido em voz alta.

```html
<p aria-live="polite">3 itens no carrinho</p>
```

### Esconder do leitor de tela: aria-hidden

Para ícones e enfeites. O elemento continua visível na tela.

```html
<span aria-hidden="true">★</span>
```

---

> [!nao] aria-hidden em algo que recebe foco
>
> Um botão com `aria-hidden="true"` ainda entra na ordem do Tab. A pessoa chega nele e não ouve nada.

## De onde vem o nome de um elemento

O leitor de tela procura nesta ordem e para no primeiro que achar:

```fluxo
aria-labelledby
aria-label
Rótulo, alt ou texto do elemento
title
```

Por isso um `aria-label` **substitui** o texto visível. Se o botão mostra “Enviar”, não coloque outro nome nele: quem comanda por voz diz o que está vendo.
