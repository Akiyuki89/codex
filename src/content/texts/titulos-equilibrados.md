O navegador enche cada linha até o fim, e muitas vezes sobra **uma palavra sozinha** na última. O `balance` distribui melhor.

```css-vivo
h3 { max-width: 23.5em; font-size: 1.6rem; line-height: 1.2; }
.equilibrado { text-wrap: balance; }
```

```html-vivo
<h3>Como organizar os estilos de um projeto grande</h3>
<h3 class="equilibrado">Como organizar os estilos de um projeto grande</h3>
```

```css-oculto
h3 { background: #e6f7f2; margin: 0 0 12px; }
```

A caixa continua com a mesma largura. Só o ponto da quebra muda.

## Qual valor usar

| Valor | Use em |
| --- | --- |
| `balance` | Títulos e textos curtos |
| `pretty` | Parágrafos: evita a palavra solta no fim |
| `nowrap` | Rótulos que não podem quebrar |

> [!atencao] O balance é para textos curtos
>
> Por desempenho, os navegadores só o aplicam até poucas linhas: seis no Chrome e dez no Firefox. Em um parágrafo longo, ele não faz nada.

## Pode usar?

- **`balance`:** funciona em todos os navegadores principais desde maio de 2024.
- **`pretty`:** funciona no Chrome, no Edge e no Safari. No Firefox, ainda não.

```css
h1, h2, h3 { text-wrap: balance; }
p          { text-wrap: pretty; }
```
