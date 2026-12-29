> [!definicao]
>
> Testar uma **exceção** é conferir que o código recusou. Testar o **tempo** é controlar que horas o código **pensa** que são, para o resultado ser o mesmo hoje e daqui a um ano.

> [!analogia] O relógio da novela
>
> Na novela é meia-noite, e o relógio da parede marca doze. No estúdio são três da tarde. Alguém **ajustou os ponteiros** para a cena. Se usassem o relógio de verdade, a cena só poderia ser gravada de madrugada, e uma vez por dia. O ator olha o relógio da parede sem saber quem o acertou.

```animacao
relogio-da-novela-php
```

## O que não dá para testar

```php
public function aberta(): bool
{
    $hora = (int) (new DateTimeImmutable())->format('G');

    return $hora >= 8 && $hora < 18;
}
```

O teste passa de dia e falha à noite. A regra está certa. O problema é que ela **foi buscar a hora sozinha**.

## O tempo como uma peça

A PSR-20 é uma interface com um método só: `now()`. Quem a implementa diz que horas são.

```bash
composer require symfony/clock
```

```php src/Entregas.php
<?php
declare(strict_types=1);

namespace Loja;

use DateTimeImmutable;
use Psr\Clock\ClockInterface;

final class ForaDoHorario extends \DomainException
{
    public function __construct(public readonly DateTimeImmutable $abreEm)
    {
        parent::__construct('Fechada. Abre em ' . $abreEm->format('d/m H:i'));
    }
}

final readonly class Entregas
{
    public function __construct(private ClockInterface $relogio) {}

    public function agendar(string $cliente): DateTimeImmutable
    {
        $agora = $this->relogio->now();

        if ((int) $agora->format('G') >= 18) {
            throw new ForaDoHorario($agora->modify('tomorrow 08:00'));
        }

        return $agora->modify('+2 hours');
    }
}
```

Na loja, `new Entregas(new NativeClock('America/Sao_Paulo'))`. No teste, um relógio que obedece.

## Testar os dois

```php tests/EntregasTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\Entregas;
use Loja\ForaDoHorario;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Clock\MockClock;

require_once __DIR__ . '/../src/Entregas.php';

final class EntregasTest extends TestCase
{
    public function testEntregaDuasHorasDepois(): void
    {
        $entregas = new Entregas(new MockClock('2027-05-07 10:00'));

        $this->assertSame('12:00', $entregas->agendar('Marta')->format('H:i'));
    }

    public function testRecusaDepoisDasDezoito(): void
    {
        $entregas = new Entregas(new MockClock('2027-05-07 18:00'));

        $this->expectException(ForaDoHorario::class);

        $entregas->agendar('Marta');
    }

    public function testDizQuandoAbre(): void
    {
        $relogio = new MockClock('2027-12-31 17:59');
        $entregas = new Entregas($relogio);
        $entregas->agendar('Marta');

        $relogio->sleep(60);

        try {
            $entregas->agendar('João');
            $this->fail('Deveria ter recusado');
        } catch (ForaDoHorario $e) {
            $this->assertSame('01/01/2028 08:00', $e->abreEm->format('d/m/Y H:i'));
        }
    }
}
```

Rodando com `php tests/EntregasTest.php`:

```text saída
...                                                                 3 / 3 (100%)

Entregas (Testes\Entregas)
 ✔ Entrega duas horas depois
 ✔ Recusa depois das dezoito
 ✔ Diz quando abre

OK (3 tests, 3 assertions)
```

O terceiro teste passou um minuto **sem esperar um minuto**, na virada do ano.

## Os cuidados com exceção

`expectException` vem antes da linha que falha. Depois dela, nada mais roda: um `assert` ali embaixo **nunca** é executado.

```php
$this->expectException(ForaDoHorario::class);
$entregas->agendar('Marta');
$this->assertSame(0, $entregas->total());   // nunca chega aqui
```

Precisa conferir algo depois, ou olhar os dados da exceção? Use `try` com `$this->fail`, como no terceiro teste. O `fail` é essencial: sem ele, se ninguém recusar, o teste passa.

Evite conferir a frase inteira. Alguém corrige uma vírgula, e o teste quebra. Confira a **classe** e os dados.

## O mesmo truque para o acaso

Código sorteado, número aleatório, identificador novo: tudo o que muda sozinho merece vir de fora.

| O que muda | Peça pelo construtor |
| --- | --- |
| Hora | `ClockInterface` |
| Sorteio | `Random\Randomizer` com semente fixa no teste |
| Identificador | Uma interface sua, `GeradorDeCodigo` |

## O que fica

- [ ] Nenhuma regra minha chama `new DateTimeImmutable()` sem nada dentro.
- [ ] Nenhum teste usa `sleep` de verdade.
- [ ] Todo `try` de teste tem um `$this->fail`.
- [ ] Testei a virada do dia e do ano.

> [!nao] E em função simples?
>
> Nem precisa de interface: receba a data. `aberta(DateTimeImmutable $agora)` é a forma mais simples, e muitas vezes basta.

> [!atencao] Lembre assim
>
> Acerte os ponteiros da parede e grave a cena à hora que quiser.
