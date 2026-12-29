> [!definicao]
>
> Um **provedor de dados** é um método que entrega uma lista de casos. O PHPUnit roda o teste **uma vez para cada** caso e diz qual deles falhou.

> [!analogia] A régua do sapateiro
>
> O sapateiro não faz um molde novo para cada pessoa. Ele tem **uma** régua e mede pé por pé, anotando: 35, 36, 37. Se um cliente reclamar, ele sabe **qual número** está errado. E os clientes que mais ensinam são os que ficam **entre** dois tamanhos.

```animacao
regua-do-sapateiro-php
```

## A regra

```php src/Desconto.php
<?php
declare(strict_types=1);

namespace Loja;

final class Desconto
{
    public function porcento(int $rosas): int
    {
        if ($rosas < 1) {
            throw new \InvalidArgumentException('Pelo menos uma');
        }

        return match (true) {
            $rosas >= 100 => 20,
            $rosas >= 12 => 10,
            default => 0,
        };
    }
}
```

Testar só com 50 rosas dá 10%. Está certo, e não prova quase nada.

## A tabela de casos

```php tests/DescontoTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\Desconto;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\TestWith;
use PHPUnit\Framework\TestCase;

final class DescontoTest extends TestCase
{
    /** @return iterable<string, array{int, int}> */
    public static function quantidades(): iterable
    {
        yield 'uma só' => [1, 0];
        yield 'quase uma dúzia' => [11, 0];
        yield 'uma dúzia' => [12, 10];
        yield 'quase cem' => [99, 10];
        yield 'cem' => [100, 20];
    }

    #[DataProvider('quantidades')]
    public function testDescontoPorQuantidade(int $rosas, int $esperado): void
    {
        $this->assertSame($esperado, (new Desconto())->porcento($rosas));
    }

    #[TestWith([0])]
    #[TestWith([-5])]
    public function testRecusaQuantidadeInvalida(int $rosas): void
    {
        $this->expectException(\InvalidArgumentException::class);

        (new Desconto())->porcento($rosas);
    }
}
```

Rodando com `php tests/DescontoTest.php`:

```text saída
.......                                                             7 / 7 (100%)

Desconto (Testes\Desconto)
 ✔ Desconto por quantidade with data set "uma só"
 ✔ Desconto por quantidade with data set "quase uma dúzia"
 ✔ Desconto por quantidade with data set "uma dúzia"
 ✔ Desconto por quantidade with data set "quase cem"
 ✔ Desconto por quantidade with data set "cem"
 ✔ Recusa quantidade invalida with data set #0
 ✔ Recusa quantidade invalida with data set #1

OK (7 tests, 7 assertions)
```

Sete testes, dois métodos.

## O nome mostra onde dói

Alguém troca `>= 12` por `> 12`:

```text saída
1) Testes\DescontoTest::testDescontoPorQuantidade@uma dúzia with data (12, 10)
Failed asserting that 0 is identical to 10.
```

“Uma dúzia” falhou. Sem nome, seria “data set #2”, e você iria contar linhas.

## Como escolher os casos

Os defeitos moram nas **beiradas**. Para cada limite, três valores: um antes, o próprio, um depois.

| Assunto | Não esqueça |
| --- | --- |
| Número | 0, 1, negativo, os limites da regra |
| Texto | Vazio, só espaços, com acento, muito longo |
| Lista | Vazia, com um, com repetidos |
| Data | Fim do mês, 29 de fevereiro, virada do ano |
| Dinheiro | Um centavo, divisão que não fecha |

## Quando não usar

Se o teste precisar de um `if` para tratar um dos casos, são **dois testes** misturados. Separe.

E não gere os esperados com o próprio código. A tabela deve ter números que alguém conferiu.

:::nota
O provedor roda **antes** de todos os testes, sem o `setUp`. Por isso ele é `static`, e não deve abrir banco nem arquivo grande.
:::

## O que fica

- [ ] Cada caso tem um nome que se lê.
- [ ] Os limites estão na tabela, com um antes e um depois.
- [ ] O corpo do teste não tem `if`.
- [ ] A tabela cabe na tela.

> [!nao] E valores ao acaso?
>
> Existe um tipo de teste que sorteia centenas de valores e confere uma **propriedade**, como “o total nunca é negativo”. Vale para cálculos. Comece pela tabela.

> [!atencao] Lembre assim
>
> A mesma régua, pé por pé. Quem ensina é o que fica entre dois números.
