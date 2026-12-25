> [!analogia] As gavetas da oficina
>
> Cada gaveta tem um assunto: a de medir, a de pintar, a de cortar texto. O `@use "sass:math"` abre a gaveta. Só o que você abriu fica à mão.

## As sete gavetas

| Módulo | Para quê |
| --- | --- |
| `sass:math` | [Contas e arredondamento](/conceitos/operacoes-matematicas-no-sass) |
| `sass:color` | [Clarear, escurecer e misturar cores](/conceitos/cores-no-sass) |
| `sass:string` | Medir, cortar e juntar textos |
| `sass:list` | Ler e montar listas |
| `sass:map` | [Trabalhar com mapas](/conceitos/mapas-no-sass) |
| `sass:meta` | Descobrir o tipo de um valor, carregar CSS |
| `sass:selector` | Manipular seletores. Raro no dia a dia |

## Textos

```scss
@use "sass:string";

$nome: "Atlas";

.texto {
  --maiusculas: #{string.to-upper-case($nome)};
  --tamanho: #{string.length($nome)};
  --pedaco: #{string.slice($nome, 1, 3)};
  font-family: string.unquote("system-ui");
}
```
```css
.texto {
  --maiusculas: ATLAS;
  --tamanho: 5;
  --pedaco: Atl;
  font-family: system-ui;
}
```

## Listas e tipos

```scss
@use "sass:list";
@use "sass:meta";

$telas: sm, md, lg;

.lista {
  --segunda: #{list.nth($telas, 2)};
  --posicao: #{list.index($telas, lg)};
  --com-mais-uma: #{list.append($telas, xl)};
  --tipo: #{meta.type-of(16px)};
}
```
```css
.lista {
  --segunda: md;
  --posicao: 3;
  --com-mais-uma: sm, md, lg, xl;
  --tipo: number;
}
```

## Nomes antigos e novos

| Global, obsoleto | Atual |
| --- | --- |
| `to-upper-case($s)` | `string.to-upper-case($s)` |
| `str-length($s)` | `string.length($s)` |
| `unquote($s)` e `quote($s)` | `string.unquote($s)` e `string.quote($s)` |
| `nth($l, 1)` | `list.nth($l, 1)` |
| `map-get($m, k)` | `map.get($m, k)` |
| `type-of($v)` | `meta.type-of($v)` |
| `unit($n)` | `math.unit($n)` |
| `percentage($n)` | `math.percentage($n)` |
| `mix($a, $b)` | `color.mix($a, $b)` |
| `lighten()` e `darken()` | **Removidas.** Veja [Cores no Sass](/conceitos/cores-no-sass) |

> [!dominio] E o `min()`, o `max()` e o `round()`?
>
> Esses também existem no CSS. O Sass resolve a conta se já souber os valores, e deixa para o navegador se houver algo como `100vw`. Pode usar sem prefixo.
