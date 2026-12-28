> [!definicao]
>
> Uma **variável do Sass** some na compilação: no CSS fica só o valor. Uma **variável CSS** vai até o navegador e pode mudar com a página aberta. A biblioteca sabe gerar as duas formas.

> [!analogia] O letreiro do cinema
>
> A fachada antiga tinha o nome do filme **pintado** na parede: bonito, leve e fixo. O cinema com três salas usa **letras de encaixe**: há trilhos para sustentar, e o título muda em cinco minutos. Quem passa um filme o ano inteiro não precisa dos trilhos.

```animacao
letreiro-do-cinema-sass
```

## A porta

Todos os componentes pegam valores pela mesma função. É ela que escolhe entre pintar e encaixar:

```scss src/_tema.scss
@use 'sass:list';
@use 'sass:map';
@use 'nucleo';

/// As marcas desta compilação: (nome: mapa da marca, ...).
$marcas: () !default;

@if list.length($marcas) == 0 {
  @error 'Faltou a marca. Use: @use "biblioteca" with ($marcas: ("nome": $mapa)).';
}

$-prontas: ();
@each $nome, $marca in $marcas {
  $-prontas: map.set($-prontas, $nome, nucleo.completar($nome, $marca));
}
$-primeira: map.get($-prontas, list.nth(map.keys($marcas), 1));
$-uma-so: list.length($marcas) == 1;

/// A única porta por onde um componente pega cor, espaço, raio ou letra.
/// Com uma marca, devolve o valor. Com várias, devolve var(--nome).
@function token($nome) {
  @if not map.has-key($-primeira, $nome) {
    @error 'Não existe o token "#{$nome}". Há: #{map.keys($-primeira)}.';
  }
  @return if(sass($-uma-so): map.get($-primeira, $nome); else: var(--#{$nome}));
}

/// Com várias marcas, escreve as decisões de cada uma. Com uma, não escreve nada.
@mixin decisoes {
  @if not $-uma-so {
    @each $nome, $tokens in $-prontas {
      [data-marca='#{$nome}'] {
        @each $token, $valor in $tokens { --#{$token}: #{$valor}; }
      }
    }
  }
}
```

O componente escreve `color: token('cor-texto')` e não sabe o que vai voltar:

| Marcas na compilação | `token('cor-texto')` devolve | No CSS |
| --- | --- | --- |
| Só a Aurora | O valor | `color: #33261a` |
| As três | A variável | `color: var(--cor-texto)` |

Nos dois casos, um nome errado **para a compilação**. Essa é a parte que o CSS sozinho não dá: `var(--cor-txeto)` é aceito, não faz nada e não avisa.

## A folha das três

O mixin `decisoes` escreve um bloco por marca, e os componentes vêm uma vez só:

```css
[data-marca=aurora] {
  --cor-marca: #f2b705;
  --cor-fundo: #fffaf0;
  --cor-marca-letra: rgb(152, 108, 0);
}

[data-marca=mare] {
  --cor-marca: #0f4c81;
  --cor-fundo: #ffffff;
  --cor-marca-letra: #0f4c81;
}

.pagina {
  background: var(--cor-fundo);
}
```

São trechos: cada marca tem 17 linhas. Compare `--cor-marca-letra` nas duas. O azul da Maré já se lia, e ninguém mexeu nele. O amarelo da Aurora virou mostarda.

## Conta cedo, troca tarde

Há uma armadilha neste desenho. Se um componente fizesse a conta, quebraria com variáveis:

```scss
// Funciona com valor. Com var(), o Sass recebe um texto e para.
background: nucleo.vizinha(token('cor-marca'));
```

O Sass trabalha **antes** de a página existir. Ele não sabe quanto vale `var(--cor-marca)`. Por isso toda conta acontece em `completar`, com cores de verdade na mão, e o resultado também vira token. O componente só escolhe.

## Qual das duas publicar

| Situação | Escolha |
| --- | --- |
| Três sites, três endereços | Uma folha por marca |
| Um site em que a pessoa troca de marca ou de tema | A folha com variáveis |
| Um cliente quer mudar a cor num painel, sem compilar | Variáveis, com o contraste conferido no painel |
| Navegador muito antigo, sem variáveis CSS | Uma folha por marca |

> [!nao] Misturar os dois caminhos
>
> Deixar metade dos componentes com valor fixo e metade com `var()` faz a troca de marca pintar **meia página**. Com uma porta só, isso não tem como acontecer.

> [!atencao] O CSS de hoje já faz contas
>
> `color-mix()` e cores relativas como `oklch(from var(--cor) …)` calculam no navegador. Para um tom de `hover`, dispensam o Sass. A busca por um tom **que se lê** e o erro com nome continuam sendo trabalho de compilação.
