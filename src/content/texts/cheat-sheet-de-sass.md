## Comandos

| Comando | Faz |
| --- | --- |
| `npm install --save-dev sass` | Instala no projeto |
| `npx sass a.scss a.css` | Compila um arquivo |
| `npx sass --watch src:dist` | Recompila a cada mudança |
| `npx sass --style=compressed src:dist` | Minifica |
| `npx sass --no-source-map src:dist` | Sem o arquivo de mapa |
| `npx sass --load-path=src/styles ...` | Outra pasta para o `@use` |
| `npx sass --fatal-deprecation=import ...` | Aviso vira erro |
| `npx sass-migrator module --migrate-deps main.scss` | Troca `@import` por `@use` |

## Sintaxe

```scss
// Variáveis
$marca: #0b7a5b;
$raio: 6px !default;                       // só se ninguém definiu

// Seletor pai
.botao {
  &:hover { opacity: 0.9; }                // .botao:hover
  &--grande { padding: 16px; }             // .botao--grande
  .escuro & { color: white; }              // .escuro .botao
}

// Interpolação
.icone-#{$raio} { --cor: #{$marca}; }

// Mixin
@mixin caixa($espaco: 16px) { padding: $espaco; @content; }
.cartao { @include caixa(24px) { color: teal; } }

// Função
@function dobro($n) { @return $n * 2; }

// Placeholder
%base { border: none; }
.salvar { @extend %base; }

// Condição e laços
@if $raio > 4px { .a { color: teal; } } @else { .a { color: navy; } }
@for $i from 1 through 2 { .m-#{$i} { margin: 4px * $i; } }
@each $nome, $cor in (ok: green, erro: red) { .#{$nome} { color: $cor; } }
```

## Módulos

| Escreva | Para |
| --- | --- |
| `@use "tokens"` | Usar como `tokens.$marca` |
| `@use "tokens" as t` | Usar como `t.$marca` |
| `@use "tokens" as *` | Usar sem prefixo |
| `@use "botao" with ($cor: teal)` | Trocar um valor `!default` |
| `@forward "tokens"` | Repassar para quem carregar este arquivo |
| `@forward "tokens" hide $x` | Repassar, menos `$x` |

## Funções prontas

| Módulo | Principais |
| --- | --- |
| `sass:math` | `div`, `round`, `floor`, `ceil`, `percentage`, `unit` |
| `sass:color` | `adjust`, `scale`, `change`, `mix`, `channel` |
| `sass:map` | `get`, `has-key`, `merge`, `set`, `keys`, `values` |
| `sass:list` | `nth`, `length`, `index`, `append`, `join` |
| `sass:string` | `length`, `slice`, `index`, `quote`, `unquote` |
| `sass:meta` | `type-of`, `load-css`, `inspect` |

## Qual usar?

| Preciso de | Use |
| --- | --- |
| Um valor com nome | Variável |
| Um valor calculado | Função |
| Um bloco que muda por parâmetro | Mixin |
| Embrulhar um trecho em `@media` | Mixin com `@content` |
| Um conjunto fixo de estilos | Classe comum |
| Algo que muda com a página aberta | Variável CSS |

## O que mudou

| Não use mais | Use |
| --- | --- |
| `@import` | `@use` e `@forward` |
| `$a / 2` | `math.div($a, 2)` |
| `darken($c, 10%)` | `color.adjust($c, $lightness: -10%, $space: hsl)` |
| `map-get`, `nth`, `percentage` | `map.get`, `list.nth`, `math.percentage` |
| `if($c, a, b)` | `if(sass($c): a; else: b)` |
| `node-sass` | `sass` |
