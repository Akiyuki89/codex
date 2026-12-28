> [!definicao]
>
> O **contrato** é a lista do que uma marca precisa informar: que nomes, de que tipo, com que limites. A biblioteca confere antes de escrever a primeira regra. Marca errada **não vira CSS**.

> [!analogia] A ficha da colônia de férias
>
> A secretária confere a ficha **no balcão**: falta o telefone, falta a vacina, e “alergia” está no campo do endereço. Ela diz tudo de uma vez, e a mãe corrige ali mesmo. Pior seria descobrir a alergia na hora do lanche, a cem quilômetros de casa.

```animacao
ficha-da-colonia-sass
```

## O que a marca escreve

```scss src/marcas/_aurora.scss
// Café. Amarelo de gema, cantos redondos, letra de caderno.
$marca: (
  'cor-marca': #f2b705,
  'cor-fundo': #fffaf0,
  'cor-texto': #33261a,
  'cor-perigo': #b3261e,
  'raio': 1rem,
  'espaco': 1rem,
  'letra': 'Georgia, serif',
);
```

```scss src/marcas/_mare.scss
// Livraria. Azul profundo, cantos retos, respiro largo.
$marca: (
  'cor-marca': #0f4c81,
  'cor-fundo': #ffffff,
  'cor-texto': #14202b,
  'cor-perigo': #c62828,
  'raio': 0.125rem,
  'espaco': 1.25rem,
  'letra': 'system-ui, sans-serif',
);
```

```scss src/marcas/_pipoca.scss
// Pet shop. Rosa forte em fundo escuro, tudo mais junto.
$marca: (
  'cor-marca': #e0457b,
  'cor-fundo': #1d1526,
  'cor-texto': #f6effa,
  'cor-perigo': #ff6b5e,
  'raio': 0.5rem,
  'espaco': 0.875rem,
  'letra': 'Verdana, sans-serif',
);
```

E a lista de todas:

```scss src/marcas/_index.scss
@use 'aurora';
@use 'mare';
@use 'pipoca';

$todas: ('aurora': aurora.$marca, 'mare': mare.$marca, 'pipoca': pipoca.$marca);
```

São sete valores. Repare que o rosa da Pipoca vai num fundo **escuro**. A biblioteca precisa funcionar nos dois casos sem que ninguém avise.

## O contrato

```scss src/nucleo/_contrato.scss
@use 'sass:list';
@use 'sass:map';
@use 'sass:math';
@use 'sass:meta';
@use 'cor';

/// O que toda marca precisa dizer, e de que tipo.
$pedidos: (
  'cor-marca': color,
  'cor-fundo': color,
  'cor-texto': color,
  'cor-perigo': color,
  'raio': number,
  'espaco': number,
  'letra': string,
);

@function -problemas($marca) {
  $lista: ();
  @each $nome, $tipo in $pedidos {
    @if not map.has-key($marca, $nome) {
      $lista: list.append($lista, 'falta "#{$nome}" (#{$tipo})', comma);
    } @else if meta.type-of(map.get($marca, $nome)) != $tipo {
      $lista: list.append($lista, '"#{$nome}" deveria ser #{$tipo}, e veio #{meta.inspect(map.get($marca, $nome))}', comma);
    }
  }
  @each $nome in map.keys($marca) {
    @if not map.has-key($pedidos, $nome) {
      $lista: list.append($lista, '"#{$nome}" não existe no contrato', comma);
    }
  }
  @if list.length($lista) > 0 { @return $lista; }

  // Só faz a conta de contraste depois que as cores são mesmo cores.
  $razao: cor.contraste(map.get($marca, 'cor-texto'), map.get($marca, 'cor-fundo'));
  @if $razao < 7 {
    $lista: list.append($lista, 'texto sobre fundo tem contraste #{math.div(math.round($razao * 10), 10)}, e o mínimo é 7', comma);
  }
  @return $lista;
}

/// Recebe o que a marca disse e devolve todas as decisões, já conferidas.
@function completar($nome, $marca) {
  $problemas: -problemas($marca);
  @if list.length($problemas) > 0 {
    @error 'Marca "#{$nome}" recusada: #{$problemas}.';
  }

  $fundo: map.get($marca, 'cor-fundo');
  $cor: map.get($marca, 'cor-marca');
  $perigo: map.get($marca, 'cor-perigo');
  $espaco: map.get($marca, 'espaco');
  @return map.merge($marca, (
    'cor-marca-letra': cor.legivel($cor, $fundo),
    'cor-sobre-marca': cor.sobre($cor),
    'cor-marca-viva': cor.vizinha($cor),
    'cor-suave': cor.lavada($cor, $fundo),
    'cor-perigo-letra': cor.legivel($perigo, $fundo),
    'cor-sobre-perigo': cor.sobre($perigo),
    'cor-perigo-viva': cor.vizinha($perigo),
    'cor-perigo-suave': cor.lavada($perigo, $fundo),
    'cor-borda': cor.legivel($fundo, $fundo, 3),
    'espaco-p': $espaco * 0.5,
  ));
}
```

Leia em duas partes:

- **`-problemas`** compara a marca com `$pedidos`: o que falta, o que tem o tipo errado, o que sobra. Por último, faz uma conta: o texto comum precisa de contraste 7 sobre o fundo.
- **`completar`** recusa a marca com problema ou devolve o mapa **inteiro**, com dez valores calculados. Nenhuma marca precisa dizer qual é a cor do botão quando o mouse passa.

O `meta.type-of` responde `color`, `number` ou `string`. Ele pega um erro comum: `'cor-marca': azul`, sem ser uma cor de verdade, é só uma palavra para o Sass.

## O erro na tela

Apagamos a cor do texto da Maré e escrevemos `riao` no lugar de `raio`:

```text
juntas.scss
Error: 'Marca "mare" recusada: falta "cor-texto" (color), falta "raio" (number), "riao" não existe no contrato.'
   ╷
14 │   $-prontas: map.set($-prontas, $nome, nucleo.completar($nome, $marca));
   │                                        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
   ╵
```

Os três problemas vieram na mesma mensagem. Sem a checagem do que **sobra**, a pessoa leria “falta raio”, olharia para o arquivo, veria o que parece ser `raio` e perderia dez minutos.

## Por que não deixar passar

Sem contrato, `map.get($marca, 'cor-txeto')` devolve `null`. O Sass **omite** a propriedade cujo valor é `null`, sem reclamar:

```scss
.pagina { color: map.get($marca, 'cor-txeto'); }
```

A regra some do CSS. A página herda preto de algum lugar, e na loja de fundo escuro ninguém lê nada.

| Quando se descobre | Quem descobre | Quanto custa |
| --- | --- | --- |
| Na compilação | Quem digitou | Um minuto |
| Na revisão | Um colega | Uma volta a mais |
| Na loja | O cliente | Uma venda |

> [!nao] Dar um valor padrão a tudo
>
> “Se não vier a cor, uso azul” parece gentil. A Pipoca iria ao ar azul, e o erro só apareceria quando o dono olhasse o próprio site. Padrão serve para o que é **opcional de verdade**.

> [!atencao] @warn, @error ou @debug?
>
> `@error` para tudo. `@warn` avisa e segue, bom para “este nome vai mudar na próxima versão”. `@debug` imprime um valor enquanto você investiga. Num contrato, avisar e seguir é o mesmo que não ter contrato.
