> [!definicao]
>
> No **teste de mutação**, a ferramenta cria cópias do seu código com um pequeno defeito em cada, os **mutantes**, e roda os testes contra cada uma. Mutante que sobrevive é um defeito que os seus testes deixariam passar.

> [!analogia] O alarme testado com um gato
>
> O dono do museu não pergunta se o alarme é bom. Ele **solta um gato** no salão, à noite. Tocou? Ótimo. No dia seguinte, abre uma janela. No outro, tira um quadro da parede. Toda vez que o alarme ficar **quieto**, ele achou um lugar sem sensor, e foi muito melhor descobrir assim.

```animacao
alarme-e-o-gato-php
```

## O código, com 100% de cobertura

```php src/Desconto.php
<?php
declare(strict_types=1);

namespace Loja;

final class Desconto
{
    public function aplicar(int $rosas, int $centavos): int
    {
        if ($rosas >= 12) {
            return $centavos - intdiv($centavos, 10);
        }

        return $centavos;
    }
}
```

```php tests/DescontoTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\Desconto;
use PHPUnit\Framework\TestCase;

final class DescontoTest extends TestCase
{
    public function testMuitasRosasTemDesconto(): void
    {
        $this->assertLessThan(10000, (new Desconto())->aplicar(50, 10000));
    }

    public function testPoucasNaoTem(): void
    {
        $this->assertSame(10000, (new Desconto())->aplicar(3, 10000));
    }
}
```

Todas as linhas rodam. Os testes conferem alguma coisa. Parece bom.

## Soltar os gatos

```bash
composer require --dev infection/infection
```

```json infection.json5
{
    "source": { "directories": ["src"] },
    "mutators": { "@default": true },
    "logs": { "text": "mutantes.txt" }
}
```

O resultado:

```text saída
7 mutations were generated:
4 mutants were killed by Test Framework
3 covered mutants were not detected
Mutation Code Coverage: 100%
Covered Code MSI: 57%
```

Os que sobreviveram:

```text saída
1) src/Desconto.php:10    [M] GreaterThanOrEqualTo
-        if ($rosas >= 12) {
+        if ($rosas > 12) {
2) src/Desconto.php:11    [M] IncrementInteger
-            return $centavos - intdiv($centavos, 10);
+            return $centavos - intdiv($centavos, 11);
3) src/Desconto.php:11    [M] DecrementInteger
-            return $centavos - intdiv($centavos, 10);
+            return $centavos - intdiv($centavos, 9);
```

Cada par mostra a linha original (`-`) e a estragada (`+`). Leia como perguntas:

- “E se fosse **mais de** 12, em vez de 12 ou mais?” Ninguém testou exatamente 12.
- “E se o desconto fosse de outro tamanho?” O teste só diz “menor que 10000”. Qualquer desconto serve.

São dois defeitos reais que passariam. A cobertura não viu nenhum.

## Matar os mutantes

```php tests/DescontoTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\Desconto;
use PHPUnit\Framework\Attributes\TestWith;
use PHPUnit\Framework\TestCase;

final class DescontoTest extends TestCase
{
    #[TestWith([11, 10000])]
    #[TestWith([12, 9000])]
    #[TestWith([50, 9000])]
    public function testDezPorCentoAPartirDeUmaDuzia(int $rosas, int $esperado): void
    {
        $this->assertSame($esperado, (new Desconto())->aplicar($rosas, 10000));
    }
}
```

Rodando com `php tests/DescontoTest.php`:

```text saída
7 mutations were generated:
7 mutants were killed by Test Framework
```

O valor exato e o limite exato. Foi só isso.

## O que o número quer dizer

| Sigla | |
| --- | --- |
| **MSI** | Dos mutantes criados, quantos por cento foram pegos |
| **Covered Code MSI** | O mesmo, só nas linhas que algum teste percorre |

O segundo diz se os testes que existem são **bons**. O primeiro também cobra os que faltam.

## Sem demorar uma hora

São os testes inteiros, repetidos para cada mutante. Em projeto grande, demora. Então:

```bash
vendor/bin/infection --git-diff-lines --git-diff-base=origin/main --threads=max
```

Só as linhas que **você** mudou. Bom para o robô que confere o envio.

## Mutante que não morre

Alguns não mudam o resultado: trocar `$i < 10` por `$i !== 10` em um laço que anda de um em um. São **equivalentes**, e nenhum teste os pega. Por isso 100% não é meta. Olhe os que sobraram, um por um, e decida.

## O que fica

- [ ] Rodei nas regras de preço, estoque e permissão.
- [ ] Cada mutante vivo virou um teste ou uma decisão.
- [ ] Não rodo em telas nem em configuração.
- [ ] Os testes rápidos estão rápidos: é o que permite usar isto.

> [!nao] O Pest também faz
>
> `vendor/bin/pest --mutate`, em testes que declaram `covers(Desconto::class)`. A ideia é a mesma.

> [!atencao] Lembre assim
>
> Solte o gato. Se o alarme ficou quieto, falta um sensor ali.
