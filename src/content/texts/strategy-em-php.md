> [!definicao]
>
> O **strategy**, ou estratégia, é um padrão em que cada jeito de fazer um cálculo fica em sua própria classe, com a mesma forma. Quem precisa do cálculo recebe um deles e usa, sem saber qual é.

> [!analogia] O caminho para o aeroporto
>
> “Me leve ao aeroporto.” Pode ser o mais **rápido**, o mais **barato** ou o **sem pedágio**. O destino é o mesmo, o carro é o mesmo, a conversa é a mesma. Só a regra de escolher as ruas é outra, e dá para trocá-la com um toque, sem trocar de motorista.

```animacao
caminho-para-o-aeroporto-php
```

## Os jeitos

```php desconto.php
<?php

interface Desconto
{
    public function aplicar(int $centavos): int;
}

final class SemDesconto implements Desconto
{
    public function aplicar(int $centavos): int
    {
        return $centavos;
    }
}

final readonly class PorCento implements Desconto
{
    public function __construct(private int $porcento) {}

    public function aplicar(int $centavos): int
    {
        return intdiv($centavos * (100 - $this->porcento), 100);
    }
}

final readonly class LevaTresPagaDois implements Desconto
{
    public function __construct(private int $quantidade) {}

    public function aplicar(int $centavos): int
    {
        $pagos = $this->quantidade - intdiv($this->quantidade, 3);

        return intdiv($centavos * $pagos, $this->quantidade);
    }
}

function fechar(int $centavos, Desconto $desconto): int
{
    return $desconto->aplicar($centavos);
}

foreach ([new SemDesconto(), new PorCento(10), new LevaTresPagaDois(12)] as $d) {
    echo str_pad($d::class, 17), fechar(6600, $d), "\n";
}
```

Rodando com `php desconto.php`:

```text saída
SemDesconto      6600
PorCento         5940
LevaTresPagaDois 4400
```

Cada regra se testa em duas linhas. A promoção do Dia dos Namorados é um arquivo novo.

`SemDesconto` parece bobo e ajuda muito: `fechar` não precisa perguntar “há desconto?”. Um objeto que não faz nada no lugar de `null` se chama **objeto nulo**.

## Com funções

Uma interface de um método só é, no fundo, uma função. Em PHP, para casos pequenos:

```php funcoes.php
<?php

$ordens = [
    'preco' => fn (array $a, array $b): int => $a['centavos'] <=> $b['centavos'],
    'nome' => fn (array $a, array $b): int => strcmp($a['nome'], $b['nome']),
    'mais vendidas' => fn (array $a, array $b): int => $b['vendas'] <=> $a['vendas'],
];

$flores = [
    ['nome' => 'rosa', 'centavos' => 550, 'vendas' => 90],
    ['nome' => 'cravo', 'centavos' => 400, 'vendas' => 31],
    ['nome' => 'lírio', 'centavos' => 1200, 'vendas' => 45],
];

foreach ($ordens as $nome => $ordem) {
    usort($flores, $ordem);
    echo str_pad($nome, 14), implode(', ', array_column($flores, 'nome')), "\n";
}
```

Rodando com `php funcoes.php`:

```text saída
preco         cravo, rosa, lírio
nome          cravo, lírio, rosa
mais vendidas rosa, lírio, cravo
```

Você já usava estratégia sem saber: é o segundo parâmetro do `usort`.

Quando passar a classes? Quando a regra precisa de outras coisas (uma tabela, um serviço), tem mais de umas cinco linhas ou merece um nome para o Nino conferir.

## Quem escolhe

O `if` não some. Ele fica em **um** lugar:

```php
final readonly class EscolherDesconto
{
    public function __invoke(Cliente $cliente, Carrinho $carrinho): Desconto
    {
        return match (true) {
            $cliente->ehVip() => new PorCento(10),
            $carrinho->quantidade() >= 3 => new LevaTresPagaDois($carrinho->quantidade()),
            default => new SemDesconto(),
        };
    }
}
```

Antes, essa decisão estava misturada com as contas, repetida no carrinho, no e-mail e no relatório.

## Enum, quando são poucas

```php
enum Frete: string
{
    case Retirada = 'retirada';
    case Dora = 'dora';

    public function centavos(int $km): int
    {
        return match ($this) {
            self::Retirada => 0,
            self::Dora => 200 * $km,
        };
    }
}
```

Lista fechada, contas curtas, e o valor já pode ser gravado no banco. É a melhor escolha em muitos casos.

## Não confunda

| Padrão | A diferença |
| --- | --- |
| **Strategy** | Escolho **uma** entre várias |
| **Decorator** | Empilho várias, uma sobre a outra |
| **State** | O próprio objeto troca de comportamento conforme anda |

## O que fica

- [ ] Quem usa não pergunta qual recebeu.
- [ ] A escolha está em um lugar só.
- [ ] Comecei com closure ou enum e passei a classes quando precisou.
- [ ] Cada regra tem um teste próprio.

> [!nao] A estratégia precisa de dados diferentes em cada caso
>
> Dados que são **dela** vão no construtor, como o 10 do `PorCento`. Dados da conta vão no método. Se cada uma precisa de parâmetros diferentes no método, talvez não sejam a mesma pergunta.

> [!atencao] Lembre assim
>
> Mesmo destino, mesmo motorista. Muda só a regra das ruas.
