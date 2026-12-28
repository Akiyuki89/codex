> [!definicao]
>
> Um **mixin** é um bloco de estilo com nome, escrito uma vez e colado onde for chamado. Aqui, cada componente inteiro é um mixin. Assim a biblioteca decide **o que** escrever e **quando**.

> [!analogia] A tabela da pizzaria
>
> A massa é uma só. Na parede há uma tabela: “portuguesa: presunto, ovo, cebola”. Sabor novo é **uma linha na tabela**, e o pizzaiolo não aprende uma receita nova. O nosso botão tem a massa, com altura, letra e canto, e uma tabela de tons.

```animacao
tabela-de-sabores-sass
```

## O botão

```scss src/componentes/_botao.scss
@use 'sass:map';
@use '../tema' as *;
@use 'foco' as *;

$-tons: (
  'principal': ('fundo': 'cor-marca', 'letra': 'cor-sobre-marca', 'vivo': 'cor-marca-viva'),
  'perigo': ('fundo': 'cor-perigo', 'letra': 'cor-sobre-perigo', 'vivo': 'cor-perigo-viva'),
);

@mixin botao {
  .botao {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 2.75rem;
    padding: 0 token('espaco');
    border: 2px solid transparent;
    border-radius: token('raio');
    font: inherit;
    font-weight: 700;
    cursor: pointer;
    @include foco;

    &:disabled { cursor: not-allowed; opacity: 0.55; }

    @each $tom, $cores in $-tons {
      &--#{$tom} {
        background: token(map.get($cores, 'fundo'));
        color: token(map.get($cores, 'letra'));

        &:hover:enabled { background: token(map.get($cores, 'vivo')); }
      }
    }

    &--contorno {
      background: transparent;
      border-color: currentcolor;
      color: token('cor-marca-letra');
    }
  }
}
```

A tabela `$-tons` diz que papel cada cor faz em cada tom. O `@each` percorre a tabela e escreve as regras. Para criar um tom “sucesso”, acrescente uma linha e o token correspondente no contrato.

O `&` é o seletor de fora. `&--principal` vira `.botao--principal`. Essa é a convenção [BEM](/conceitos/bem-com-sass): bloco, elemento com `__` e variação com `--`.

O que sai para a Aurora:

```css
.botao--principal {
  background: #f2b705;
  color: #000;
}
.botao--principal:hover:enabled {
  background: rgb(255, 210, 69);
}
```

## O foco, igual em tudo

```scss src/componentes/_foco.scss
@use '../tema' as *;

/// O mesmo anel para tudo que recebe foco. O bloco permite completar.
@mixin foco($cor: 'cor-texto') {
  &:focus-visible {
    outline: 3px solid token($cor);
    outline-offset: 2px;
    @content;
  }
}
```

Quem navega pelo teclado precisa ver onde está. Um mixin garante o **mesmo** anel em toda a biblioteca. O `@content` recebe um bloco extra de quem chama, e o campo o usa para apagar a própria borda:

```scss src/componentes/_campo.scss
@use '../tema' as *;
@use 'foco' as *;

@mixin campo {
  .campo {
    display: grid;
    gap: token('espaco-p');

    &__entrada {
      min-height: 2.75rem;
      padding: 0 token('espaco-p');
      border: 1px solid token('cor-borda');
      border-radius: token('raio');
      background: transparent;
      color: inherit;
      font: inherit;
      @include foco('cor-marca-letra') { border-color: transparent; }

      &[aria-invalid='true'] { border-color: token('cor-perigo-letra'); }
    }

    &__erro { color: token('cor-perigo-letra'); }
  }
}
```

`aria-invalid` já precisa estar no HTML para o leitor de tela anunciar o erro. Usar o mesmo atributo no estilo impede que os dois se desencontrem.

## Os menores

```scss src/componentes/_cartao.scss
@use '../tema' as *;

@mixin cartao {
  .cartao {
    display: grid;
    gap: token('espaco-p');
    align-content: start;
    padding: token('espaco');
    border: 1px solid token('cor-borda');
    border-radius: token('raio');

    &__nome { margin: 0; font-size: 1.125rem; }
    &__preco { color: token('cor-marca-letra'); font-weight: 700; }

    &--destaque {
      border-width: 3px;
      border-color: token('cor-marca');
    }
  }
}
```

```scss src/componentes/_aviso.scss
@use '../tema' as *;

@mixin aviso {
  .aviso {
    padding: token('espaco-p') token('espaco');
    border-inline-start: 0.375rem solid token('cor-marca');
    border-radius: token('raio');
    background: token('cor-suave');

    &--perigo {
      border-color: token('cor-perigo');
      background: token('cor-perigo-suave');
    }
  }
}
```

```scss src/componentes/_etiqueta.scss
@use '../tema' as *;

@mixin etiqueta {
  .etiqueta {
    justify-self: start;
    padding: 0 token('espaco-p');
    border-radius: 99rem;
    background: token('cor-marca');
    color: token('cor-sobre-marca');
    font-size: 0.875rem;
  }
}
```

```scss src/componentes/_navegacao.scss
@use '../tema' as *;
@use 'foco' as *;

@mixin navegacao {
  .navegacao {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: token('espaco');
    padding: token('espaco-p') token('espaco');
    background: token('cor-marca');
    color: token('cor-sobre-marca');

    &__marca { margin-inline-end: auto; font-weight: 700; }

    &__item {
      color: inherit;
      text-underline-offset: 0.25em;
      @include foco('cor-sobre-marca');

      &:not(:hover, [aria-current]) { text-decoration: none; }
    }
  }
}
```

## A base e as medidas

```scss src/componentes/_base.scss
@use '../nucleo';
@use '../tema' as *;

@mixin base {
  *, ::before, ::after { box-sizing: border-box; }

  .pagina {
    margin: 0;
    background: token('cor-fundo');
    color: token('cor-texto');
    font: 1rem/1.5 #{token('letra')};
  }

  .titulo {
    margin: 0;
    font-size: nucleo.fluido(1.5rem, 2.5rem);
    line-height: 1.15;
  }

  .grade {
    display: grid;
    align-items: start;
    gap: token('espaco');
    padding: token('espaco');

    @include nucleo.a-partir-de('medio') { grid-template-columns: repeat(2, 1fr); }
    @include nucleo.a-partir-de('largo') { grid-template-columns: repeat(3, 1fr); }
  }
}
```

```scss src/nucleo/_medida.scss
@use 'sass:map';
@use 'sass:math';

$pontos: ('medio': 40rem, 'largo': 64rem) !default;

/// Tamanho que cresce com a tela, sem passar dos limites.
@function fluido($minimo, $maximo, $de: 20rem, $ate: 80rem) {
  @if not math.compatible($minimo, $de) {
    @error 'fluido() mistura #{math.unit($minimo)} com #{math.unit($de)}. Use rem nos dois.';
  }
  $inclinacao: math.div($maximo - $minimo, $ate - $de);
  @return clamp($minimo, ($minimo - $de * $inclinacao) + $inclinacao * 100vw, $maximo);
}

@mixin a-partir-de($ponto) {
  @if not map.has-key($pontos, $ponto) {
    @error 'Não existe o ponto "#{$ponto}". Há: #{map.keys($pontos)}.';
  }
  @media (width >= #{map.get($pontos, $ponto)}) { @content; }
}
```

`fluido` faz a conta de uma reta: com 20rem de tela, o título tem o tamanho mínimo; com 80rem, o máximo. O CSS que sai é um `clamp()`, e o navegador ajusta sozinho entre um e outro. Misturar `px` com `rem` é erro, porque o Sass não tem como saber quanto vale um `rem` no aparelho da pessoa.

`a-partir-de` guarda os pontos de quebra num mapa. Ninguém escreve `@media (min-width: 641px)` de cabeça.

Falta o índice da pasta:

```scss src/componentes/_index.scss
@forward 'aviso';
@forward 'base';
@forward 'botao';
@forward 'campo';
@forward 'cartao';
@forward 'etiqueta';
@forward 'navegacao';
```

> [!nao] @extend entre componentes
>
> `.etiqueta { @extend .botao; }` parece economizar. Ele gruda a etiqueta em **todos** os seletores do botão, inclusive nos que alguém criar no mês que vem. Para dividir estilo entre peças, use mixin. A repetição no arquivo quase some na compressão, como a [medição](/conceitos/tres-marcas-em-sass-desempenho) mostra.

> [!atencao] Quando a variante vira outra peça
>
> Se um tom novo precisa mudar altura, borda **e** ícone, ele não cabe na tabela de cores. Crie outro componente. Uma tabela com exceções em cada linha é um `@if` disfarçado.
