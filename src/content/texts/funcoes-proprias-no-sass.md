> [!analogia] Máquina de moedas ou de lanche
>
> A **função** é a máquina de troco: entra uma nota, saem moedas, e você decide onde usar. O **mixin** é a máquina de lanche: já entrega o pacote pronto.

## Um exemplo útil: px para rem

```scss
@use "sass:math";

@function rem($px, $base: 16px) {
  @return math.div($px, $base) * 1rem;
}

.titulo {
  font-size: rem(24px);
  margin-bottom: rem(12px);
}
```
```css
.titulo {
  font-size: 1.5rem;
  margin-bottom: 0.75rem;
}
```

O designer fala em pixels, e o CSS sai em [rem](/conceitos/unidades-de-linha), que respeita o tamanho de letra escolhido pela pessoa.

## Com decisão dentro

```scss
@use "sass:color";

@function texto-sobre($fundo) {
  @if color.channel($fundo, "lightness", $space: oklch) > 65% {
    @return black;
  }
  @return white;
}

.claro { background: gold; color: texto-sobre(gold); }
.escuro { background: navy; color: texto-sobre(navy); }
```
```css
.claro {
  background: gold;
  color: black;
}

.escuro {
  background: navy;
  color: white;
}
```

> [!atencao] É uma aproximação
>
> Ela escolhe bem na maioria dos casos, mas não calcula o contraste. Cores médias precisam ser conferidas.

## Função ou mixin?

| Você quer | Use |
| --- | --- |
| Um **valor** para pôr em uma propriedade | Função |
| Uma ou mais **propriedades** | Mixin |
| Um seletor ou um `@media` | Mixin |

> [!nao] O erro silencioso
>
> Escreveu `padding: espcao(medio)`, com o nome errado? O Sass acha que é uma função do CSS e manda o texto para o navegador, que ignora a linha. Se um estilo sumiu, procure o nome no CSS gerado.
