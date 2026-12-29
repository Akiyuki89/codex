> [!definicao]
>
> O **Pest** é uma ferramenta de testes feita **sobre** o PHPUnit. Em vez de classes e métodos, você escreve funções com uma frase e o que espera.

> [!analogia] O mesmo café, outra xícara
>
> O Nino toma café no copo americano; a Marta, em xícara de porcelana com pires. É o **mesmo** café, da mesma garrafa. A xícara é mais agradável de segurar. O copo todo mundo tem em casa. Discutir qual dos dois “tem mais cafeína” é perder tempo.

```animacao
mesmo-cafe-php
```

## Instalar

```bash
composer require --dev pestphp/pest
vendor/bin/pest --init
```

## O teste

```php tests/FreteTest.php
<?php
declare(strict_types=1);

use Loja\Frete;

beforeEach(function (): void {
    $this->frete = new Frete();
});

it('cobra 8 reais até 5 km', function (): void {
    expect($this->frete->calcular(5, 1000))->toBe(800);
});

it('é grátis acima de 200 reais', function (): void {
    expect($this->frete->calcular(50, 20000))->toBe(0);
});

it('recusa distância negativa', function (): void {
    $this->frete->calcular(-1, 1000);
})->throws(InvalidArgumentException::class, 'Distância negativa');

it('cobra conforme a distância', function (int $km, int $esperado): void {
    expect($this->frete->calcular($km, 1000))->toBe($esperado);
})->with([
    'na porta' => [0, 800],
    'no limite' => [5, 800],
    'logo depois' => [6, 1500],
]);
```

Rodando com `php tests/FreteTest.php`:

```text saída
   PASS  Tests\FreteTest
  ✓ it cobra 8 reais até 5 km
  ✓ it é grátis acima de 200 reais
  ✓ it recusa distância negativa
  ✓ it cobra conforme a distância with dataset "na porta"
  ✓ it cobra conforme a distância with dataset "no limite"
  ✓ it cobra conforme a distância with dataset "logo depois"

  Tests:    6 passed (7 assertions)
```

- `beforeEach` faz o papel do `setUp`.
- `expect(...)->toBe(...)` se lê como frase.
- `with` repete o mesmo teste com vários valores.

## Encadear

```php tests/ReciboTest.php
<?php
declare(strict_types=1);

it('monta o recibo', function (): void {
    $recibo = ['cliente' => 'Marta', 'itens' => ['rosa', 'lírio'], 'total' => 9000];

    expect($recibo)
        ->toHaveKeys(['cliente', 'itens', 'total'])
        ->and($recibo['itens'])->toHaveCount(2)->each->toBeString()
        ->and($recibo['total'])->toBeInt()->toBeGreaterThan(0);
});
```

Rodando com `php tests/ReciboTest.php`:

```text saída
   PASS  Tests\ReciboTest
  ✓ it monta o recibo

  Tests:    1 passed (8 assertions)
```

## Quando falha

```text saída
   FAIL  Tests\FreteTest
  ⨯ it cobra 8 reais até 5 km
  ────────────────────────────────────────────────────────────────────────────
   FAILED  Tests\FreteTest > it cobra 8 reais até 5 km
  Failed asserting that 1500 is identical to 800.

  at tests/FreteTest.php:11
      7▕     $this->frete = new Frete();
      8▕ });
      9▕
     10▕ it('cobra 8 reais até 5 km', function (): void {
  ➜  11▕     expect($this->frete->calcular(5, 1000))->toBe(800);
     12▕ });
     13▕
     14▕ it('é grátis acima de 200 reais', function (): void {
     15▕     expect($this->frete->calcular(50, 20000))->toBe(0);
```

## Pest ou PHPUnit

| | PHPUnit | Pest |
| --- | --- | --- |
| Escreve-se | Classes comuns de PHP | Funções e frases |
| Editor e análise estática | Entendem tudo | Pedem extensão |
| Quem chega ao time | Já conhece | Aprende em uma tarde |
| Além do básico | Muitas extensões | Arquitetura, mutação e navegador, da própria casa |

O Pest **roda** as suas classes de PHPUnit sem mudar nada. Dá para experimentar em um arquivo só.

:::nota
Neste curso os exemplos usam PHPUnit, por ser o que existe em qualquer projeto. Trocar `assertSame(800, $x)` por `expect($x)->toBe(800)` é a tradução quase inteira.
:::

## O que fica

- [ ] O time escolheu **um** estilo para testes novos.
- [ ] As frases dizem a regra, e não o nome do método.
- [ ] Não uso o encadeamento para conferir dez coisas de uma vez.

> [!nao] Em paralelo
>
> `vendor/bin/pest --parallel` divide os testes entre os núcleos do processador. No PHPUnit, quem faz isso é o pacote ParaTest. Teste que depende de outro quebra aí, e é bom descobrir.

> [!atencao] Lembre assim
>
> O café é o mesmo. Escolha a xícara e beba.
