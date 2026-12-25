> [!analogia] A moldura e a foto
>
> O mixin é a moldura. A foto é você quem coloca. O `@content` é o vão no meio.

## O uso mais comum: telas

```scss
@mixin em-telas-largas {
  @media (width >= 768px) {
    @content;
  }
}

.menu {
  display: none;

  @include em-telas-largas {
    display: flex;
    gap: 24px;
  }
}
```
```css
.menu {
  display: none;
}
@media (width >= 768px) {
  .menu {
    display: flex;
    gap: 24px;
  }
}
```

O número 768 fica em um lugar só. Veja a versão completa em [Breakpoints](/conceitos/breakpoints-no-sass).

## Embrulhar estados

```scss
@mixin ao-interagir {
  &:hover,
  &:focus-visible {
    @content;
  }
}

.link {
  color: teal;
  @include ao-interagir { text-decoration: underline; }
}
```
```css
.link {
  color: teal;
}
.link:hover, .link:focus-visible {
  text-decoration: underline;
}
```

## Receber valores do mixin

```scss
@mixin para-cada-tema {
  @each $nome, $cor in (claro: black, escuro: white) {
    [data-tema="#{$nome}"] & {
      @content($cor);
    }
  }
}

.titulo {
  @include para-cada-tema using ($cor) {
    color: $cor;
  }
}
```
```css
[data-tema=claro] .titulo {
  color: black;
}
[data-tema=escuro] .titulo {
  color: white;
}
```

> [!atencao] Quem enxerga o quê
>
> O bloco não vê as variáveis internas do mixin. Só recebe o que vier em `@content(...)`, com `using`.
