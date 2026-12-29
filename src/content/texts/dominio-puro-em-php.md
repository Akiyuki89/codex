> [!definicao]
>
> **Entidade** é um objeto do negócio com identidade própria. O pedido 42 continua sendo o 42 depois de cancelado. Dizer que ela é **sem framework** significa que a classe só usa PHP: não estende `Model`, não abre conexão, não lê a sessão.

> [!analogia] A carteira de vacinação
>
> O papel tem um dono, e é o mesmo do berço à velhice. O posto não deixa escrever qualquer coisa: a segunda dose exige a primeira, com data. Você não **apaga** uma linha com borracha, pede um registro novo. E a carteira não sabe em que gaveta do posto fica a cópia dela.

```animacao
carteira-de-vacinacao-php
```

## A classe

```php src/Pedido/Dominio/Pedido.php
<?php

namespace Nino\Pedido\Dominio;

use DateTimeImmutable;

final class Pedido
{
    /** @param list<Item> $itens */
    private function __construct(
        public readonly int $numero,
        public readonly string $cliente,
        public readonly DateTimeImmutable $entrega,
        public readonly array $itens,
        public private(set) Situacao $situacao,
    ) {}

    /** @param list<Item> $itens */
    public static function novo(int $numero, string $cliente, DateTimeImmutable $entrega, array $itens, DateTimeImmutable $agora): self
    {
        if ($itens === []) {
            throw new PedidoRecusado('Escolha ao menos uma flor.');
        }

        if ($entrega < $agora->modify('tomorrow')) {
            throw new PedidoRecusado('A entrega é a partir de amanhã.');
        }

        return new self($numero, $cliente, $entrega, $itens, Situacao::Aberto);
    }

    /** @param list<Item> $itens */
    public static function guardado(int $numero, string $cliente, DateTimeImmutable $entrega, array $itens, Situacao $situacao): self
    {
        return new self($numero, $cliente, $entrega, $itens, $situacao);
    }

    public function total(): Dinheiro
    {
        return array_reduce(
            $this->itens,
            fn (Dinheiro $soma, Item $item): Dinheiro => $soma->mais($item->subtotal()),
            Dinheiro::centavos(0),
        );
    }

    public function cancelar(DateTimeImmutable $agora): void
    {
        if ($this->situacao !== Situacao::Aberto) {
            throw new PedidoRecusado("O pedido {$this->numero} já está {$this->situacao->value}.");
        }

        if ($agora >= $this->entrega->modify('midnight')) {
            throw new PedidoRecusado('No dia da entrega não dá mais para cancelar.');
        }

        $this->situacao = Situacao::Cancelado;
    }
}
```

## Lendo devagar

- O construtor é **privado**. Só se cria um pedido por uma das duas portas.
- `novo` é a porta da rua: confere as regras.
- `guardado` é a porta dos fundos, usada por quem lê do banco. Um pedido de 2025 tem entrega no passado, e isso não é um erro.
- `private(set)`: todos leem `situacao`, e só a classe a muda.
- `$agora` chega de fora. A entidade não olha o relógio.

## Tentando estragar

```php estragar.php
<?php

require 'vendor/autoload.php';

use Nino\Pedido\Dominio\{Dinheiro, Item, Pedido, Situacao};

$agora = new DateTimeImmutable('2027-05-05 10:00');
$dia9 = new DateTimeImmutable('2027-05-09');
$rosas = [new Item('rosa', 12, Dinheiro::centavos(550))];

$tentativas = [
    'sem flores' => fn () => Pedido::novo(42, 'marta@example.com', $dia9, [], $agora),
    'para hoje' => fn () => Pedido::novo(42, 'marta@example.com', new DateTimeImmutable('2027-05-05'), $rosas, $agora),
    'cancelar duas vezes' => function () use ($dia9, $rosas, $agora) {
        $p = Pedido::novo(42, 'marta@example.com', $dia9, $rosas, $agora);
        $p->cancelar($agora);
        $p->cancelar($agora);
    },
    'mudar por fora' => function () use ($dia9, $rosas, $agora) {
        $p = Pedido::novo(42, 'marta@example.com', $dia9, $rosas, $agora);
        $p->situacao = Situacao::Entregue;
    },
];

foreach ($tentativas as $qual => $tentar) {
    try {
        $tentar();
    } catch (Throwable $e) {
        echo "$qual: {$e->getMessage()}\n";
    }
}
```

Rodando com `php estragar.php`:

```text saída
sem flores: Escolha ao menos uma flor.
para hoje: A entrega é a partir de amanhã.
cancelar duas vezes: O pedido 42 já está cancelado.
mudar por fora: Cannot modify private(set) property Nino\Pedido\Dominio\Pedido::$situacao from global scope
```

As três primeiras são a loja dizendo não. A última é o PHP protegendo a classe.

## O modelo anêmico

O contrário disto é uma classe só com `getStatus()` e `setStatus()`. Qualquer um põe `setStatus('entregue')` em um pedido cancelado. As regras ficam espalhadas por quem a usa. O nome dado a isso é **modelo anêmico**: tem corpo, e não tem sangue.

Troque o verbo do computador pelo da loja: `setStatus('cancelado')` vira `cancelar()`.

## O que a entidade não faz

| Não faz | Quem faz |
| --- | --- |
| Salvar-se | O repositório |
| Mandar e-mail | O caso de uso, por uma interface |
| Virar JSON ou HTML | A borda web |
| Saber quem está logado | A borda, que passa o dado |

## E o número, quem dá?

Aqui, o repositório informa o próximo número **antes** de criar. Assim o pedido já nasce com identidade. Outra saída é um UUID, gerado na hora sem perguntar ao banco. O caminho do `id` automático, que só existe depois de salvar, deixa a entidade incompleta por um tempo, e o `?int $id` se espalha.

## O que fica

- [ ] É impossível criar um pedido inválido.
- [ ] Nenhum `set` público.
- [ ] A classe funciona em um arquivo solto, sem projeto em volta.
- [ ] Ler do banco não passa pelas regras de criação.

> [!nao] Dois pedidos iguais são o mesmo?
>
> Se têm o mesmo **número**, sim, mesmo que um esteja aberto e o outro cancelado. É isso que distingue a entidade do objeto de valor, no qual o que conta é o conteúdo.

> [!atencao] Lembre assim
>
> A carteira de vacinação tem dono, tem regras e não tem borracha.
