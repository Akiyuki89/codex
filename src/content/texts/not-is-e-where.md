São pseudo-classes que recebem **outros seletores** entre parênteses.

## not — todos, menos estes

```css-vivo
li:not(.pronto)     { font-weight: bold; }
li:not(:last-child) { border-bottom: 1px solid #cbd5e1; }
```

```html-vivo
<ul>
  <li class="pronto">Estudar HTML</li>
  <li>Estudar CSS</li>
  <li>Fazer um site</li>
</ul>
```

Aceita uma lista: `:not(.a, .b)` exclui os dois.

> [!atencao] A negação é ampla demais sozinha
>
> `:not(.menu) a` pega quase todos os links da página, inclusive os do menu, porque o `body` também é um “não menu”. Prefira `a:not(.menu a)`.

## is — sem repetição

```css
/* antes */
article h2 a:hover, article h3 a:hover, article h4 a:hover { color: teal; }

/* depois */
article :is(h2, h3, h4) a:hover { color: teal; }
```

## where — igual, mas com peso zero

A diferença está na [especificidade](/conceitos/especificidade):

- **`:is()` e `:not()`:** pesam o mesmo que o seletor **mais forte** da lista.
- **`:where()`:** pesa sempre zero.

```css-vivo
:where(#menu) a { color: crimson; }   /* o id não conta: peso de um elemento */
.link           { color: teal; }      /* a classe vence */
```

```html-vivo
<nav id="menu"><a class="link" href="#">Início</a></nav>
```

> [!sim] Use where em estilos de base
>
> Em um reset ou em uma biblioteca, ele deixa todo mundo sobrescrever com uma classe simples.
