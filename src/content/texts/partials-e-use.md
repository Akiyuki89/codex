> [!definicao]
>
> **Partial** é um arquivo Sass que começa com sublinhado, como `_tokens.scss`. O sublinhado avisa: "não gere um CSS só meu, eu faço parte de outro".

> [!analogia] A caixa de ferramentas etiquetada
>
> Com `@import`, você despeja todas as ferramentas no chão, misturadas com as dos outros. Com `@use`, cada caixa fica fechada e etiquetada: você pede "a chave **da caixa azul**".

```animacao
sass-use-ou-import
```

## Como usar

```scss _tokens.scss
$marca: #3498db;
$espaco: 16px;
```

```scss main.scss
@use "tokens";

body { background: tokens.$marca; }
.cartao { padding: tokens.$espaco; }
```
```css
body {
  background: #3498db;
}

.cartao {
  padding: 16px;
}
```

Sem sublinhado e sem extensão no `@use`: só `"tokens"`.

## O prefixo

| Você escreve | Para usar |
| --- | --- |
| `@use "tokens"` | `tokens.$marca` |
| `@use "tokens" as t` | `t.$marca` |
| `@use "tokens" as *` | `$marca`, sem prefixo |
| `@use "sass:math"` | `math.div(10px, 2)`, que já vem no Sass |

> [!atencao] Cuidado com o `as *`
>
> Dois arquivos com `$marca` e sem prefixo dão erro de conflito. Reserve para um arquivo seu, muito usado, como o de tokens.

## Nomes privados

O que começa com hífen ou sublinhado fica só no próprio arquivo:

```scss _botao-base.scss
$-altura: 40px;          // ninguém de fora enxerga

@mixin base { height: $-altura; }
```

## E o @import?

| | `@import` | `@use` |
| --- | --- | --- |
| Nomes | Todos misturados, valem em qualquer lugar | Protegidos por prefixo |
| Arquivo carregado três vezes | CSS repetido três vezes | CSS uma vez só |
| De onde veio `$marca`? | Ninguém sabe | Está escrito: `tokens.$marca` |
| Situação | Obsoleto, sai no Sass 3 | Atual |

> [!nao] Não importe CSS com a extensão
>
> `@import "normalize.css"`, com `.css` no nome, **não** junta o arquivo: vira um `@import` do CSS, que o navegador baixa em separado. Com `@use "normalize"`, o conteúdo entra no resultado.

Já tem um projeto com `@import`? Há uma ferramenta que converte: veja [Migrar para o Sass 2](/conceitos/migrar-para-o-sass-2).
