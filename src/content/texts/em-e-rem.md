As duas são relativas ao tamanho da fonte. O que muda é **de quem**.

- **`rem`:** o da raiz, o `<html>`. São 16 px por padrão, iguais na página toda.
- **`em`:** o do próprio elemento. Na propriedade `font-size`, o do pai.

```css-vivo
.pai       { font-size: 20px; }
.filho-em  { font-size: 1.5em; }    /* 1,5 × 20 = 30px */
.filho-rem { font-size: 1.5rem; }   /* 1,5 × 16 = 24px */
```

```html-vivo
<div class="pai">
  Pai: 20 px
  <div class="filho-em">em: 30 px</div>
  <div class="filho-rem">rem: 24 px</div>
</div>
```

## O problema do em aninhado

Em `font-size`, o `em` multiplica a cada nível. Uma lista dentro de outra vai crescendo sem você pedir.

```animacao
em-acumula-no-aninhamento
```

## Quando o em é a melhor escolha

Quando um espaço deve **acompanhar o texto** do componente. Aqui, só a fonte muda, e o botão inteiro cresce junto.

```css-vivo
.botao { padding: 0.5em 1em; border-radius: 0.4em; background: teal; color: white; }
.grande { font-size: 1.5rem; }
```

```html-vivo
<span class="botao">Comprar</span>
<span class="botao grande">Comprar</span>
```

Repare que, em `padding`, o `em` usa a fonte **do próprio botão**, e não a do pai.

## Por que rem em textos

Muita gente aumenta a fonte padrão do navegador para ler melhor. Com `rem`, o texto respeita essa escolha. Com `px`, ele a ignora.

> [!nao] Fixar a fonte do html em px
>
> `html { font-size: 14px }` anula a preferência da pessoa. Deixe os 100% do navegador e trabalhe em `rem`.
