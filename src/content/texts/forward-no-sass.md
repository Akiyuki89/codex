> [!analogia] A recepção do prédio
>
> Você não precisa saber em que andar fica cada setor. Fala com a **recepção**, e ela encaminha. O `_index.scss` é a recepção, e o `@forward` é o encaminhamento.

```animacao
sass-forward-recepcao
```

## Na prática

```scss abstracts/_tokens.scss
$marca: #0b7a5b;
$espaco: 16px;
```

```scss abstracts/_mixins.scss
@mixin centralizar {
  display: grid;
  place-items: center;
}
```

```scss abstracts/_index.scss
@forward "tokens";
@forward "mixins";
```

```scss main.scss
@use "abstracts" as a;

.vazio {
  @include a.centralizar;
  padding: a.$espaco;
  color: a.$marca;
}
```
```css
.vazio {
  display: grid;
  place-items: center;
  padding: 16px;
  color: #0b7a5b;
}
```

Um `@use` só, com tudo dentro.

## `@use` ou `@forward`?

| | Posso usar neste arquivo? | Quem me carrega enxerga? |
| --- | --- | --- |
| `@use "tokens"` | Sim | Não |
| `@forward "tokens"` | Não | Sim |

## Controlar o que sai

```scss
@forward "tokens" hide $-interno, $legado;     // tudo, menos estes
@forward "mixins" show centralizar;            // só este
@forward "botao" as botao-*;                   // com prefixo: botao-cor
```

> [!sim] Ótimo para uma biblioteca de estilos
>
> Você muda os arquivos por dentro à vontade. Quem usa só conhece a porta de entrada.
