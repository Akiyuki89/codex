> [!definicao]
>
> O **PHPUnit** é a ferramenta que encontra os seus testes, roda cada um separado dos outros e mostra o resultado. Quase todo projeto PHP usa ele, direto ou por baixo de outra.

> [!analogia] O provador de vinhos
>
> O provador recebe uma fileira de taças. Prova **uma**, enxágua a boca, prova a próxima: o gosto de uma não pode passar para a outra. Em cada ficha há o que o rótulo prometia e um quadradinho para marcar. No fim, ele não diz “acho que está bom”. Diz: “doze certas, a **sétima** não é o que diz o rótulo”.

```animacao
provador-de-vinhos-php
```

## Instalar

```bash
composer require --dev phpunit/phpunit
```

```json composer.json
{
    "name": "nino/floricultura",
    "autoload": { "psr-4": { "Loja\\": "src/" } },
    "autoload-dev": { "psr-4": { "Testes\\": "tests/" } },
    "require-dev": { "phpunit/phpunit": "^13.0" }
}
```

```xml phpunit.xml
<?xml version="1.0" encoding="UTF-8"?>
<phpunit bootstrap="vendor/autoload.php"
         failOnWarning="true"
         failOnDeprecation="true"
         executionOrder="random">
    <testsuites>
        <testsuite name="tudo">
            <directory>tests</directory>
        </testsuite>
    </testsuites>
</phpunit>
```

A ordem **sorteada** é um bom hábito: descobre teste que só passa porque outro rodou antes.

## O código

```php src/Carrinho.php
<?php
declare(strict_types=1);

namespace Loja;

final class Carrinho
{
    /** @var array<string, array{qtd: int, centavos: int}> */
    private array $itens = [];

    public function adicionar(string $flor, int $qtd, int $centavos): void
    {
        $this->itens[$flor] ??= ['qtd' => 0, 'centavos' => $centavos];
        $this->itens[$flor]['qtd'] += $qtd;
    }

    public function total(): int
    {
        return array_sum(array_map(fn(array $i): int => $i['qtd'] * $i['centavos'], $this->itens));
    }

    public function tipos(): int
    {
        return count($this->itens);
    }
}
```

## O teste

```php tests/CarrinhoTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\Carrinho;
use PHPUnit\Framework\TestCase;

final class CarrinhoTest extends TestCase
{
    private Carrinho $carrinho;

    protected function setUp(): void
    {
        $this->carrinho = new Carrinho();
    }

    public function testComecaVazio(): void
    {
        $this->assertSame(0, $this->carrinho->total());
    }

    public function testSomaQuantidadeVezesPreco(): void
    {
        $this->carrinho->adicionar('rosa', 12, 550);
        $this->carrinho->adicionar('lírio', 2, 1200);

        $this->assertSame(9000, $this->carrinho->total());
    }

    public function testMesmaFlorSomaNaMesmaLinha(): void
    {
        $this->carrinho->adicionar('rosa', 3, 550);
        $this->carrinho->adicionar('rosa', 2, 550);

        $this->assertSame(1, $this->carrinho->tipos());
        $this->assertSame(2750, $this->carrinho->total());
    }
}
```

- `setUp` roda antes de **cada** teste. Todos começam com um carrinho novo.
- O nome conta a regra. Leia a lista e você sabe o que o carrinho faz.
- No PHP, em vez do prefixo `test`, dá para usar o atributo `#[Test]`.

## Rodar

```bash
vendor/bin/phpunit
```

```text saída
Random Seed:   1798563731

...                                                                 3 / 3 (100%)

OK (3 tests, 4 assertions)
```

Cada ponto é um teste que passou. Com `--testdox`, os nomes viram frases:

```text saída
...                                                                 3 / 3 (100%)

Carrinho (Testes\Carrinho)
 ✔ Comeca vazio
 ✔ Soma quantidade vezes preco
 ✔ Mesma flor soma na mesma linha

OK (3 tests, 4 assertions)
```

## Quando falha

Troquei `*` por `+` no cálculo, de propósito:

```text saída
.FF                                                                 3 / 3 (100%)

There were 2 failures:

1) Testes\CarrinhoTest::testSomaQuantidadeVezesPreco
Failed asserting that 1764 is identical to 9000.

tests/CarrinhoTest.php:28

2) Testes\CarrinhoTest::testMesmaFlorSomaNaMesmaLinha
Failed asserting that 555 is identical to 2750.

tests/CarrinhoTest.php:37

FAILURES!
Tests: 3, Assertions: 4, Failures: 2.
```

Leia de cima para baixo: **qual** teste, o que se esperava (`-` ou “expected”), o que veio, em que linha. O teste do vazio continuou passando: nada mais zero é zero. Por isso um teste só não basta.

## assertSame ou assertEquals

```php
$this->assertEquals('10', 10);   // passa
$this->assertSame('10', 10);     // falha: texto não é número
```

Use `assertSame`, que compara valor **e tipo**. Deixe `assertEquals` para comparar dois objetos de valor diferentes com o mesmo conteúdo.

Outros úteis: `assertTrue`, `assertNull`, `assertCount`, `assertStringContainsString`.

## Um teste ruim

```php
public function testCarrinho(): void
{
    $c = new Carrinho();
    $c->adicionar('rosa', 12, 550);
    $this->assertSame(12 * 550, $c->total());
}
```

O nome não diz nada. E a conta foi **copiada** do código: se a regra estiver errada, os dois erram juntos. Escreva o resultado que você calculou à mão.

## O que fica

- [ ] Um motivo de falha por teste.
- [ ] Nome que diz a regra.
- [ ] Valor esperado escrito como número, sem repetir a conta.
- [ ] `vendor/bin/phpunit` está no `composer conferir`.

> [!nao] Rodar só um
>
> `vendor/bin/phpunit --filter=MesmaFlor` roda os que têm isso no nome. No editor, há um botão ao lado de cada teste.

> [!atencao] Lembre assim
>
> Uma taça por vez, com a boca limpa. E a ficha diz qual delas não bate.
