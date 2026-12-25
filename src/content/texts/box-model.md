> [!definicao]
>
> Todo elemento da página é uma **caixa** com quatro camadas: conteúdo, `padding`, `border` e `margin`.

De dentro para fora:

- **Conteúdo:** o texto, a imagem ou os outros elementos.
- **`padding`:** o espaço entre o conteúdo e a borda. O fundo da caixa aparece nele.
- **`border`:** a linha em volta do `padding`.
- **`margin`:** o espaço do lado de fora, que afasta a caixa das vizinhas. É sempre transparente.

```css-vivo
.caixa {
  padding: 24px;             /* espaço dentro */
  border: 4px solid teal;
  margin: 24px;              /* espaço fora */
  background: #d8f5ee;
}
```

```html-oculto
<div style="background:repeating-linear-gradient(45deg,#fde8c8 0 8px,#fff4e2 8px 16px);display:flow-root">
<div class="caixa"><div style="background:#fff">Conteúdo</div></div></div>
```

O branco é o conteúdo, o verde é o `padding`, e a área listrada é a `margin`.

## Qual é a largura de verdade? — o papel do box-sizing

Por padrão, `width` vale **só para o conteúdo**. O `padding` e a borda são somados por fora, e a caixa fica maior do que você pediu.

> Largura total = `width` + `padding` dos dois lados + borda dos dois lados

```css-vivo
.padrao { width: 200px; padding: 20px; border: 5px solid tomato; }

.ajustada {
  box-sizing: border-box;   /* width passa a incluir padding e borda */
  width: 200px; padding: 20px; border: 5px solid teal;
}
```

```html-vivo
<div class="padrao">250 px no total</div>
<div class="ajustada">200 px no total</div>
```

> [!sim] Comece todo projeto com isto
>
> ```css
> *, *::before, *::after { box-sizing: border-box; }
> ```

A margem fica de fora da conta nos dois casos: ela afasta os vizinhos, mas não faz parte da caixa.

## Padding ou margin?

- **`padding`:** o espaço faz parte da caixa. O fundo cobre, e o clique funciona nele.
- **`margin`:** o espaço é entre uma caixa e outra. Aceita valor negativo e `auto`.

Para um botão mais fácil de tocar, aumente o `padding`. Para centralizar um bloco com largura definida, use `margin-inline: auto`.
