> [!definicao]
>
> **Fluxo normal** é a posição que os elementos ocupam sem nenhum layout: blocos um embaixo do outro, e textos lado a lado, quebrando a linha quando falta espaço.

## Bloco e linha

```css-vivo
.bloco { display: block; }
.linha { display: inline; width: 200px; }          /* a largura é ignorada */
.misto { display: inline-block; width: 120px; }    /* a largura vale */
```

```html-oculto
<style>span{background:#0f766e;color:#fff;padding:6px 10px;margin:4px 0}.linha{background:#7c3aed}.misto{background:#ea580c}</style>
<span class="bloco">block</span><span class="bloco">block</span> Texto com <span class="linha">inline</span> no meio e <span class="misto">inline-block</span> depois.
```

| | `block` | `inline` | `inline-block` |
| --- | --- | --- | --- |
| Começa em uma nova linha | Sim | Não | Não |
| Ocupa a largura toda | Sim | Não | Não |
| Aceita `width` e `height` | Sim | Não | Sim |
| Margem vertical | Sim | Não afasta as linhas | Sim |
| Exemplos | `div`, `p`, `h1` | `a`, `span`, `strong` | `button` |

> [!atencao] E a imagem?
>
> `<img>` é `inline`, mas aceita largura e altura, porque o conteúdo dela vem de fora. Isso vale também para `<video>` e `<iframe>`.

## Os outros valores

- **`flex` e `grid`:** o elemento continua um bloco, mas organiza os **filhos** de outro jeito.
- **`flow-root`:** um bloco que segura dentro dele as margens e os flutuantes.
- **`contents`:** a caixa some, e os filhos passam a pertencer ao avô.
- **`none`:** o elemento sai do layout.

## Esconder: qual usar?

| Forma | Guarda o espaço | Leitor de tela lê | Recebe clique |
| --- | --- | --- | --- |
| `display: none` | Não | Não | Não |
| `visibility: hidden` | Sim | Não | Não |
| `opacity: 0` | Sim | Sim | Sim |

## Alinhar na mesma linha — vertical-align

Ela funciona entre itens **de linha**, como um ícone ao lado do texto, e em células de tabela.

```css-vivo
img { width: 60px; height: 40px; }
.meio { vertical-align: middle; }
```

```html-vivo
<p><img src="/exemplos/vale.png" alt=""> Alinhado pela base</p>
<p><img class="meio" src="/exemplos/vale.png" alt=""> Alinhado pelo meio</p>
```

Para alinhar um bloco inteiro, ela não serve. Veja [Centralizar](/conceitos/centralizar-no-css).
