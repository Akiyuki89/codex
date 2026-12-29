> [!definicao]
>
> **TDD** é escrever o teste **antes** do código. O teste falha, você escreve o mínimo para passar e depois melhora o que escreveu. E começa de novo, com a próxima regra.

> [!analogia] O buraco antes do prego
>
> O marceneiro marca o ponto a lápis, faz um furinho e **só então** põe o parafuso. Quem parafusa direto descobre depois que ficou torto, com a madeira já rachada. O risco a lápis leva três segundos. E obriga a decidir **onde** antes de fazer força.

```animacao
furo-antes-do-parafuso-php
```

## O pedido do Nino

“Quero parcelar. Até três vezes. E a soma das parcelas tem de dar o valor certo, até o último centavo.”

## Volta 1: vermelho

Escreva como você **gostaria** de usar, mesmo sem existir nada:

```php tests/ParcelasTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\Parcelas;
use PHPUnit\Framework\TestCase;

final class ParcelasTest extends TestCase
{
    public function testDivideEmPartesIguais(): void
    {
        $this->assertSame([3000, 3000, 3000], Parcelas::de(9000, 3));
    }
}
```

Rodando com `php tests/ParcelasTest.php`:

```text saída
1) Testes\ParcelasTest::testDivideEmPartesIguais
Error: Class "Loja\Parcelas" not found
```

Falhou pelo motivo certo: a classe não existe. **Veja** o teste falhar. Teste que nunca falhou pode não estar conferindo nada.

## Volta 1: verde

O mínimo:

```php src/Parcelas.php
<?php
declare(strict_types=1);

namespace Loja;

final class Parcelas
{
    /** @return list<int> */
    public static function de(int $centavos, int $vezes): array
    {
        return array_fill(0, $vezes, intdiv($centavos, $vezes));
    }
}
```

Rodando com `php src/Parcelas.php`:

```text saída
OK (1 test, 1 assertion)
```

## Volta 2: o centavo que falta

Dez reais em três vezes dá 3,33 cada. E sobra um centavo. O teste primeiro:

```php tests/ParcelasTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\Parcelas;
use PHPUnit\Framework\TestCase;

final class ParcelasTest extends TestCase
{
    public function testDivideEmPartesIguais(): void
    {
        $this->assertSame([3000, 3000, 3000], Parcelas::de(9000, 3));
    }

    public function testASobraVaiNasPrimeiras(): void
    {
        $this->assertSame([334, 333, 333], Parcelas::de(1000, 3));
    }
}
```

Rodando com `php tests/ParcelasTest.php`:

```text saída
1) Testes\ParcelasTest::testASobraVaiNasPrimeiras
Failed asserting that two arrays are identical.
--- Expected
+++ Actual
 Array &0 [
-    0 => 334,
+    0 => 333,
     1 => 333,
     2 => 333,
 ]

tests/ParcelasTest.php:18
```

O teste obrigou a tomar uma **decisão** que ninguém tinha tomado: em qual parcela fica a sobra? Pergunte ao Nino agora, e não quando a contabilidade ligar.

```php src/Parcelas.php
<?php
declare(strict_types=1);

namespace Loja;

final class Parcelas
{
    /** @return list<int> */
    public static function de(int $centavos, int $vezes): array
    {
        $partes = array_fill(0, $vezes, intdiv($centavos, $vezes));

        for ($i = 0; $i < $centavos % $vezes; $i++) {
            $partes[$i]++;
        }

        return $partes;
    }
}
```

Rodando com `php src/Parcelas.php`:

```text saída
OK (2 tests, 2 assertions)
```

## Volta 3: o limite

```php tests/LimiteTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\Parcelas;
use PHPUnit\Framework\Attributes\TestWith;
use PHPUnit\Framework\TestCase;

final class LimiteTest extends TestCase
{
    #[TestWith([0])]
    #[TestWith([4])]
    public function testSoDeUmaATresVezes(int $vezes): void
    {
        $this->expectException(\InvalidArgumentException::class);

        Parcelas::de(9000, $vezes);
    }
}
```

Rodando com `php tests/LimiteTest.php`:

```text saída
Failed asserting that exception of type "DivisionByZeroError" matches expected exception "InvalidArgumentException". Message was: "Division by zero" at
Failed asserting that exception of type "InvalidArgumentException" is thrown.
Tests: 2, Assertions: 2, Failures: 2.
```

Vermelho. E agora o verde, já com a arrumação: a sobra calculada uma vez, sem laço.

```php src/Parcelas.php
<?php
declare(strict_types=1);

namespace Loja;

final class Parcelas
{
    private const int MAXIMO = 3;

    /** @return list<int> */
    public static function de(int $centavos, int $vezes): array
    {
        if ($vezes < 1 || $vezes > self::MAXIMO) {
            throw new \InvalidArgumentException('De 1 a ' . self::MAXIMO . ' vezes');
        }

        $base = intdiv($centavos, $vezes);
        $sobra = $centavos % $vezes;

        return [
            ...array_fill(0, $sobra, $base + 1),
            ...array_fill(0, $vezes - $sobra, $base),
        ];
    }
}
```

Rodando com `php src/Parcelas.php`:

```text saída
Limite (Testes\Limite)
 ✔ So de uma a tres vezes with data set #0
 ✔ So de uma a tres vezes with data set #1

Parcelas (Testes\Parcelas)
 ✔ Divide em partes iguais
 ✔ A sobra vai nas primeiras

OK (4 tests, 4 assertions)
```

Troquei o miolo inteiro, e os testes das voltas 1 e 2 disseram que continua certo. É **essa** a recompensa.

## O ciclo

**Uma volta**

```fluxo
Vermelho | Um teste novo, e ele falha
Verde | O mínimo de código que o faz passar
Arrume | Nomes, repetição, clareza
De novo | A próxima regra
```

Na fase do verde, não invente. Na da arrumação, não acrescente regra.

## Quando ajuda, quando atrapalha

| Ajuda | Atrapalha |
| --- | --- |
| Regra clara: preço, prazo, parcelas | Ainda não sei o que quero: estou experimentando |
| Correção de defeito: o teste o mostra antes | Tela, cor, posição |
| Código que assusta | Um script de usar uma vez |

Experimentou e gostou? Jogue o rascunho fora e escreva de novo, com testes.

## O que fica

- [ ] Vi o teste falhar antes de fazê-lo passar.
- [ ] Um teste por vez.
- [ ] Arrumo **com** os testes verdes, nunca com vermelhos.
- [ ] Gravo no Git a cada volta verde.

> [!nao] É obrigatório?
>
> Não. Muita gente boa escreve os testes logo depois. O que não funciona é “depois eu testo”, porque o depois não chega. Para correção de defeito, vale fazer sempre.

> [!atencao] Lembre assim
>
> Risco a lápis, furinho, parafuso. Nessa ordem a madeira não racha.
