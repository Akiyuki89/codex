> [!analogia] O balcão de tintas
>
> `adjust` é "ponha **mais 10 gotas** de branco": se a lata já está quase branca, transborda. `scale` é "ande **metade do caminho** até o branco": nunca passa do limite.

## As operações

```scss-vivo
@use "sass:color";

$marca: #0b7a5b;

.original { background: $marca; }
.clara { background: color.scale($marca, $lightness: 40%, $space: oklch); }
.escura { background: color.adjust($marca, $lightness: -10%, $space: hsl); }
.mistura { background: color.mix($marca, gold, 60%); }
.vidro { background: rgba($marca, 0.4); }
```
```css-vivo
.original {
  background: #0b7a5b;
}

.clara {
  background: rgb(34.9513850343%, 71.3213056623%, 57.9382363921%);
}

.escura {
  background: rgb(2.6595901519%, 29.4972725932%, 22.0020639835%);
}

.mistura {
  background: rgb(42.5882352941%, 62.431372549%, 21.4117647059%);
}

.vidro {
  background: rgba(11, 122, 91, 0.4);
}
```
```html-vivo
<div class="original">original</div>
<div class="clara">clara</div>
<div class="escura">escura</div>
<div class="mistura">mistura</div>
<div class="vidro">transparente</div>
```

```css-oculto
body { display: flex; flex-wrap: wrap; gap: 8px; }
div { padding: 20px 14px; border-radius: 8px; color: white; }
.clara, .mistura, .vidro { color: #111; }
```

| Função | Faz |
| --- | --- |
| `color.adjust($c, $lightness: -10%, $space: hsl)` | Soma ou tira um valor fixo |
| `color.scale($c, $lightness: 20%, $space: oklch)` | Anda 20% do caminho até o limite |
| `color.change($c, $alpha: 0.5)` | Troca o canal pelo valor dado |
| `color.mix($a, $b, 30%)` | Mistura: 30% da primeira |
| `color.channel($c, "red", $space: rgb)` | Lê um canal |

## Trocar as antigas

> [!atencao] Elas não dão erro
>
> No Sass 2, `darken($c, 10%)` é tratado como uma função do CSS: vai para o navegador como texto, e a cor some da tela. Procure pelos nomes no projeto antes de atualizar.

| Antes | Agora |
| --- | --- |
| `darken($c, 10%)` | `color.adjust($c, $lightness: -10%, $space: hsl)` |
| `lighten($c, 10%)` | `color.adjust($c, $lightness: 10%, $space: hsl)` |
| `saturate($c, 20%)` | `color.adjust($c, $saturation: 20%, $space: hsl)` |
| `transparentize($c, 0.3)` | `color.adjust($c, $alpha: -0.3)` |

> [!sim] Prefira o espaço `oklch`
>
> Em `hsl`, o mesmo "10% mais claro" parece muito em um amarelo e pouco em um azul. O `oklch` acompanha melhor o olho humano.

> [!atencao] Clarear não garante leitura
>
> A função muda a cor, mas não confere o contraste com o texto. Meça o resultado: veja [Acessibilidade visual](/conceitos/acessibilidade-visual).

> [!nao] Usar com variável CSS
>
> `color.scale(var(--marca), ...)` falha: na compilação, o Sass não sabe quanto vale `--marca`. Aí o caminho é o CSS: `color-mix(in oklch, var(--marca) 80%, black)`.
