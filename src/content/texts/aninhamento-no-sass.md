> [!analogia] A boneca russa
>
> Uma dentro da outra, tudo guardado junto. Com três bonecas, ótimo. Com oito, você demora para achar a menor, e não consegue tirá-la sem abrir todas.

## Antes e depois

```scss
// Sem aninhar
header { background: #3498db; }
header h1 { color: white; }
header p { font-size: 16px; }
```

```scss
// Aninhando
header {
  background: #3498db;

  h1 { color: white; }
  p { font-size: 16px; }
}
```
```css
header {
  background: #3498db;
}
header h1 {
  color: white;
}
header p {
  font-size: 16px;
}
```

O resultado é o mesmo. O que muda é a organização: tudo do cabeçalho está junto.

## Media query no lugar certo

```scss
.menu {
  display: none;

  @media (width >= 768px) {
    display: flex;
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
  }
}
```

## Quando vira problema

```animacao
sass-aninhamento-profundo
```

```scss
// Evite
nav {
  ul {
    li {
      a {
        color: #333;
        &:hover { text-decoration: underline; }
      }
    }
  }
}
```
```css
nav ul li a {
  color: #333;
}
nav ul li a:hover {
  text-decoration: underline;
}
```

> [!nao] O que dá errado aqui
>
> - **Preso ao HTML:** trocou `ul` por `div`, o estilo sumiu
> - **Difícil de vencer:** cada nível soma [especificidade](/conceitos/especificidade)
> - **Difícil de ler:** você precisa subir a tela para saber de quem é a regra

```scss
// Prefira
.menu-link {
  color: #333;
  &:hover { text-decoration: underline; }
}
```

> [!sim] Regra prática
>
> Aninhe **estados**, **pseudo-elementos** e **media queries** à vontade. Para elementos filhos, prefira uma classe. Passou de três níveis, pare e pense.

O CSS também aninha sem Sass, com diferenças: veja [CSS Nesting](/conceitos/css-nesting).
