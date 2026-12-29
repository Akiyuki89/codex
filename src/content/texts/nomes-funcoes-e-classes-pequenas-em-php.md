> [!definicao]
>
> Código **limpo** é código que outra pessoa entende sem perguntar a você. Não é beleza. É o tempo que se leva para achar onde mexer, e a coragem de mexer.

> [!analogia] A despensa da sogra
>
> Potes todos iguais, sem etiqueta. Ela sabe que o terceiro é açúcar e o quinto é sal. Funciona muito bem, até o dia em que **outra pessoa** faz o bolo. Uma etiqueta em cada pote leva um minuto. E ajuda também a ela, que mês que vem não vai lembrar qual era o polvilho.

```animacao
despensa-da-sogra-php
```

## Antes

```php antes.php
<?php

function calc(array $d, int $t, bool $f): int
{
    $x = 0;
    foreach ($d as $i) {
        if ($i['s'] == 1) {
            if ($t != 3) {
                $x += $i['v'] * $i['q'];
            }
        }
    }
    if ($f) {
        if ($x > 15000) {
            return $x;
        } else {
            return $x + 1200;
        }
    }

    return $x;
}

echo calc([['s' => 1, 'v' => 550, 'q' => 12]], 1, true), "\n";
```

Funciona. O que é `$t != 3`? Por que `15000`? O que aquele `true` liga?

## Depois

```php depois.php
<?php

enum Situacao
{
    case Disponivel;
    case Esgotado;
}

final readonly class Item
{
    public function __construct(
        public int $centavos,
        public int $quantidade,
        public Situacao $situacao = Situacao::Disponivel,
    ) {}

    public function subtotal(): int
    {
        return $this->centavos * $this->quantidade;
    }
}

const FRETE_GRATIS_ACIMA_DE = 150_00;
const FRETE = 12_00;

/** @param list<Item> $itens */
function totalDosItens(array $itens): int
{
    $disponiveis = array_filter($itens, fn (Item $i): bool => $i->situacao === Situacao::Disponivel);

    return array_sum(array_map(fn (Item $i): int => $i->subtotal(), $disponiveis));
}

function totalComEntrega(int $itens): int
{
    if ($itens > FRETE_GRATIS_ACIMA_DE) {
        return $itens;
    }

    return $itens + FRETE;
}

echo totalComEntrega(totalDosItens([new Item(centavos: 550, quantidade: 12)])), "\n";
```

Rodando com `php depois.php`:

```text saída
7800
7800
```

O mesmo número. Mais linhas, e nenhuma precisa de explicação.

## Nomes

| Em vez de | Escreva | Por quê |
| --- | --- | --- |
| `$d`, `$tmp`, `$data` | `$itens`, `$entregaEm` | Diz o que há dentro |
| `processar()` | `emitirNota()` | “Processar” serve para tudo |
| `$ativo`, `$flag` | `$estaPago`, `$temEstoque` | Lê-se como pergunta |
| `PedidoManager`, `Util` | `CalculadoraDeFrete` | “Manager” não conta nada |
| `getDados()` | `pedidosAtrasados()` | O que vem? |

O tamanho do nome acompanha a distância. Em um laço de duas linhas, `$i` basta. Em uma propriedade usada em trinta arquivos, capriche.

Use as palavras **do negócio**. Se o Nino diz “encomenda”, a classe é `Encomenda`, e não `Order`. Português ou inglês, tanto faz. Os dois misturados na mesma frase, `getPedidosAtrasados`, cansa.

## Funções

- **Uma coisa só.** Se para contar o que ela faz você diz “e”, são duas.
- **Saia cedo.** Os casos estranhos primeiro, com `return`. O caminho normal fica sem recuo.
- **Poucos parâmetros.** Até três. Mais que isso, provavelmente existe um objeto escondido ali.
- **Nada de `true` solto.** `enviar($pedido, true)` não diz nada. Use dois métodos, um enum ou ao menos o nome: `enviar($pedido, urgente: true)`.
- **Pergunta não muda nada.** `temEstoque()` que também reserva é uma cilada.

Quantas linhas? Não há número mágico. Se couber na tela sem rolar e tiver um nível de recuo, está ótimo.

## Classes

O mesmo raciocínio: um assunto. Métodos que usam as propriedades da classe pertencem a ela. Um grupo que usa só duas das dez propriedades quer ser outra classe.

`final` por padrão e `readonly` quando der: menos possibilidades, menos para pensar.

## Comentários

```php
// soma 1 ao contador
$contador++;

// A transportadora recusa peso zero, mesmo para envelope. Chamado 8812 deles.
$peso = max(1, $peso);
```

O primeiro repete o código, e um dia vai mentir. O segundo conta algo que o código **não consegue** dizer. Código comentado “por garantia”? Apague. O Git lembra.

## O que fica

- [ ] Li a função em voz alta e fez sentido.
- [ ] Nenhum número solto com significado.
- [ ] O caminho normal não está dentro de três `if`.
- [ ] Um colega novo acharia onde mexer.

> [!nao] Então devo reescrever tudo?
>
> Não. Deixe um pouco melhor cada arquivo em que precisar mexer, e só ele. Reescrever o que ninguém toca é risco sem ganho.

> [!atencao] Lembre assim
>
> Etiqueta nos potes. A próxima pessoa pode ser você, em março.
