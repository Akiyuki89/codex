> [!definicao]
>
> Nesta **prática**, você constrói o carrinho da floricultura com classes: produtos, quantidades, limite de estoque e descontos que mudam conforme a época.

> [!analogia] A cesta do cliente
>
> O cliente anda pela loja com uma cesta. Põe três rosas, depois mais duas: são **cinco**, e não dois montes. Pede vinte lírios e só há oito: o atendente avisa **na hora**, e não no caixa. No Dia das Mães, o caixa tem uma regra de desconto; no dia seguinte, outra. A cesta é a mesma. O que muda é a regra do dia.

```animacao
cesta-do-cliente-php
```

## As frases viram classes

| A loja diz | No código |
| --- | --- |
| “Uma rosa custa 5,50, e temos 40” | `Produto` |
| “Mais duas rosas” soma ao que já há | `Carrinho::por` |
| “Só há 8” | Uma exceção, com nome |
| “Hoje é 10%” | Um `Desconto` trocável |

## As peças

```php loja.php
<?php
declare(strict_types=1);

final readonly class Produto
{
    public function __construct(
        public string $codigo,
        public string $nome,
        public int $centavos,
        public int $estoque,
    ) {}
}

final class EstoqueInsuficiente extends DomainException
{
    public function __construct(Produto $produto)
    {
        parent::__construct("Só há $produto->estoque de $produto->nome.");
    }
}

interface Desconto
{
    public function sobre(int $centavos, int $unidades): int;
}

final class SemDesconto implements Desconto
{
    public function sobre(int $centavos, int $unidades): int
    {
        return 0;
    }
}

final readonly class PorCento implements Desconto
{
    public function __construct(private int $porCento) {}

    public function sobre(int $centavos, int $unidades): int
    {
        return intdiv($centavos * $this->porCento, 100);
    }
}

final readonly class AcimaDe implements Desconto
{
    public function __construct(private int $unidades, private Desconto $desconto) {}

    public function sobre(int $centavos, int $unidades): int
    {
        return $unidades >= $this->unidades ? $this->desconto->sobre($centavos, $unidades) : 0;
    }
}

final class Carrinho implements Countable
{
    /** @var array<string, array{produto: Produto, quantidade: int}> */
    private array $itens = [];

    public int $subtotal {
        get => array_sum(array_map(fn (array $i): int => $i['produto']->centavos * $i['quantidade'], $this->itens));
    }

    public int $total {
        get => $this->subtotal - $this->desconto->sobre($this->subtotal, count($this));
    }

    public function __construct(private readonly Desconto $desconto = new SemDesconto()) {}

    public function por(Produto $produto, int $quantidade = 1): void
    {
        if ($quantidade < 1) {
            throw new InvalidArgumentException('A quantidade começa em 1.');
        }
        $nova = ($this->itens[$produto->codigo]['quantidade'] ?? 0) + $quantidade;
        if ($nova > $produto->estoque) {
            throw new EstoqueInsuficiente($produto);
        }
        $this->itens[$produto->codigo] = ['produto' => $produto, 'quantidade' => $nova];
    }

    public function tirar(Produto $produto): void
    {
        unset($this->itens[$produto->codigo]);
    }

    public function count(): int
    {
        return array_sum(array_column($this->itens, 'quantidade'));
    }
}
```

## Conferindo

```php confere.php
<?php
declare(strict_types=1);

require __DIR__ . '/loja.php';

$rosa = new Produto('ros', 'rosa', 550, 40);
$lirio = new Produto('lir', 'lírio', 800, 8);

$comum = new Carrinho();
$comum->por($rosa, 3);
$comum->por($rosa, 2);
echo count($comum), ' flores, ', $comum->total, "\n";

try {
    $comum->por($lirio, 20);
} catch (EstoqueInsuficiente $erro) {
    echo $erro->getMessage(), ' Continua com ', count($comum), "\n";
}

$festa = new Carrinho(new AcimaDe(12, new PorCento(10)));
$festa->por($rosa, 11);
echo $festa->total, "\n";
$festa->por($rosa);
echo $festa->subtotal, ' vira ', $festa->total, "\n";
```

Rodando com `php confere.php`:

```text saída
5 flores, 2750
Só há 8 de lírio. Continua com 5
6050
6600 vira 5940
```

Com 11 rosas não há desconto, e com 12 há: o limite está certo. E o carrinho que recusou os lírios **não ficou pela metade**.

## O que cada peça resolveu

- `itens` é `private`: ninguém põe vinte lírios pela porta dos fundos
- `total` é calculado na hora, e nunca discorda dos itens
- `AcimaDe` guarda outro desconto dentro: é [composição](/conceitos/composicao-em-vez-de-heranca-em-php)
- `Carrinho` não sabe que há 10%. O Dia dos Namorados entra sem mexer nele

## Agora é com você

1. Crie `CompreLeve`: a cada 12 rosas, uma sai de graça
2. Troque os `int` de centavos pela classe `Dinheiro`
3. Guarde o carrinho na sessão. Dica: guarde só códigos e quantidades
4. Impeça que o desconto passe do subtotal

- [ ] Não há como deixar o carrinho em um estado errado
- [ ] Um desconto novo é uma classe nova, e nenhuma mudança nas outras

> [!nao] O estoque de verdade
>
> Entre pôr na cesta e pagar, outra pessoa pode levar as últimas rosas. A conferência que vale é a do momento do pagamento, no banco.

> [!atencao] Preço que veio do formulário
>
> O campo escondido com o preço foi alterado para `1`, e a loja vendeu rosas a um centavo. Do navegador vem só o **código** do produto. O preço quem sabe é você.
