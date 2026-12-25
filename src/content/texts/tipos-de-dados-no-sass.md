> [!analogia] Os potes da despensa
>
> Farinha, ovo e leite vão em potes diferentes porque se usam de jeitos diferentes. Com os valores é igual: dá para somar números, mas não dá para somar uma cor com uma lista.

## Os que você mais usa

| Tipo | Exemplo | Detalhe |
| --- | --- | --- |
| Número | `16px`, `1.5`, `50%` | A unidade faz parte do valor |
| Texto | `"Inter"`, `bold` | Com ou sem aspas |
| Cor | `#0b7a5b`, `teal`, `oklch(...)` | Não é texto: dá para clarear e misturar |
| Booleano | `true`, `false` | Usado em `@if` |
| Nulo | `null` | "Sem valor" |
| Lista | `8px 16px`, `(sm, md, lg)` | Separada por espaço, vírgula ou barra |
| Mapa | `(sm: 640px, md: 768px)` | Pares de chave e valor |

```scss
@use "sass:list";
@use "sass:meta";

$tamanhos: sm, md, lg;

.info {
  --primeiro: #{list.nth($tamanhos, 1)};
  --quantos: #{list.length($tamanhos)};
  --tipo: #{meta.type-of($tamanhos)};
}
```
```css
.info {
  --primeiro: sm;
  --quantos: 3;
  --tipo: list;
}
```

> [!atencao] Listas começam em 1
>
> `list.nth($tamanhos, 1)` é o **primeiro** item. Quem vem do JavaScript tropeça nisso.

## O `null` esconde a propriedade

Muito útil para deixar um valor opcional:

```scss
@mixin caixa($borda: null) {
  padding: 16px;
  border: $borda;
}

.simples { @include caixa; }
.marcada { @include caixa(1px solid teal); }
```
```css
.simples {
  padding: 16px;
}

.marcada {
  padding: 16px;
  border: 1px solid teal;
}
```

`.simples` ficou sem a linha `border`, em vez de receber uma vazia.

> [!nao] Uma cor como texto
>
> `$cor: "#0b7a5b"`, com aspas, é **texto**. `color.scale($cor, ...)` dá erro, e `color: $cor` gera um CSS inválido. Cores vão sem aspas.
