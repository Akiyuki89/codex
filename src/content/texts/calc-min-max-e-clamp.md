São **funções**: você as escreve no lugar de um valor.

## calc — misturar unidades

```css-vivo
.conteudo { width: calc(100% - 100px); background: #0f766e; color: white; }
```

```html-oculto
<div style="background:#e2e8f0"><div class="conteudo">Toda a largura, menos 100 px</div></div>
```

Aceita `+`, `-`, `*`, `/` e parênteses. Para multiplicar, um dos lados precisa ser um número sem unidade.

```css
.coluna { width: calc((100% - 20px) / 2); }
```

> [!atencao] Os espaços são obrigatórios em + e -
>
> `calc(100%-50px)` é inválido e a declaração inteira é ignorada. Escreva `calc(100% - 50px)`.

## min e max — um limite embutido

- **`min()`:** usa o **menor** valor. Serve de teto.
- **`max()`:** usa o **maior** valor. Serve de piso.

```css-vivo
.caixa { width: min(100%, 420px); background: #ede9fe; }
```

```html-vivo redimensionar
<div class="caixa">Largura total, mas nunca acima de 420 px</div>
```

## clamp — piso, ideal e teto

```css-vivo
h2 { font-size: clamp(1.25rem, 6vw, 2.5rem); margin: 0; }
```

```html-vivo redimensionar
<h2>Este título cresce com a janela</h2>
```

- **`1.25rem`:** nunca menor que isso.
- **`6vw`:** o tamanho desejado, que varia com a janela.
- **`2.5rem`:** nunca maior que isso.

Dentro dessas funções, dá para fazer contas sem `calc`: `clamp(1rem, 1rem + 2vw, 2rem)`.
