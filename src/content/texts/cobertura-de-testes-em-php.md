> [!definicao]
>
> A **cobertura** é a porcentagem das linhas do seu código que rodaram durante os testes. A linha que não rodou não foi testada. A que rodou, talvez.

> [!analogia] O guarda-noturno
>
> O vigia passa por todos os andares, e o relógio de ponto prova: esteve no terceiro às duas da manhã. O que o relógio **não** diz é se ele olhou para a janela arrombada. Um andar sem marcação é problema certo. Com marcação, ainda é preciso perguntar o que ele viu.

```animacao
guarda-noturno-php
```

## Ligar

O PHP sozinho não anota por onde passou. Uma extensão faz isso:

| Extensão | |
| --- | --- |
| **PCOV** | Só faz cobertura. Mais rápida |
| **Xdebug** | Também depura. Peça com `XDEBUG_MODE=coverage` |

E o `phpunit.xml` precisa dizer qual código medir:

```xml phpunit.xml
<?xml version="1.0" encoding="UTF-8"?>
<phpunit bootstrap="vendor/autoload.php">
    <testsuites>
        <testsuite name="tudo"><directory>tests</directory></testsuite>
    </testsuites>
    <source>
        <include><directory>src</directory></include>
    </source>
</phpunit>
```

:::nota
Em dezembro de 2026, nenhuma das duas tinha versão para o PHP 8.6. Os exemplos daqui rodaram no PHP 8.5.
:::

## Um exemplo

```php src/Frete.php
<?php
declare(strict_types=1);

namespace Loja;

final class Frete
{
    public function calcular(int $km, bool $feriado): int
    {
        $valor = $km <= 5 ? 800 : 1500;

        if ($feriado) {
            $valor *= 2;
        }

        return $valor;
    }

    public function prazo(int $km): string
    {
        if ($km > 50) {
            return 'amanhã';
        }

        return 'hoje';
    }
}
```

```php tests/FreteTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\Frete;
use PHPUnit\Framework\TestCase;

final class FreteTest extends TestCase
{
    public function testPertoCustaOito(): void
    {
        $this->assertSame(800, (new Frete())->calcular(5, false));
    }

    public function testPertoEntregaHoje(): void
    {
        $this->assertSame('hoje', (new Frete())->prazo(5));
    }
}
```

Rodando com `php tests/FreteTest.php`:

```text saída
OK (2 tests, 2 assertions)
Code Coverage Report Summary:
  Classes:    0.00% (0/1)
  Methods:    0.00% (0/2)
  Lines:     71.42% (5/7)

Loja\Frete
  Methods:   0.00% ( 0/ 2)   Lines:  71.42% (  5/  7)
```

Falta alguma coisa. Quais linhas?

```text saída
    10          $valor = $km <= 5 ? 800 : 1500;
    12          if ($feriado) {
>>> 13              $valor *= 2;
    16          return $valor;
    21          if ($km > 50) {
>>> 22              return 'amanhã';
    25          return 'hoje';
```

As marcadas com `>>>` nunca rodaram: a regra do **feriado** e a da entrega **longe**. São dois testes que faltam, com nome e endereço.

No dia a dia, use a página colorida, linha a linha:

```bash
vendor/bin/phpunit --coverage-html cobertura
```

## Cem por cento que não vale nada

```php
public function testTudo(): void
{
    (new Frete())->calcular(5, true);
    (new Frete())->prazo(60);
    (new Frete())->prazo(5);
    $this->assertTrue(true);
}
```

Todas as linhas rodaram. Nada foi conferido. O vigia bateu o ponto em todos os andares, de olhos fechados.

E olhe a linha do `? 800 : 1500`: ela conta como coberta com **um** dos dois lados. O Xdebug sabe medir caminhos (`--path-coverage`), mais devagar.

## Como usar

- **Como lanterna.** Antes de mexer em um arquivo, veja o que está sem teste.
- **No que mudou.** O envio de hoje tem linhas novas sem teste? Essa conta é mais útil que a do projeto todo.
- **Nunca como prêmio.** Meta de 90% produz testes escritos para a porcentagem.

Alguns arquivos não merecem: configuração, telas, classes só com dados.

## O que fica

- [ ] Sei dizer quais regras de **dinheiro** estão sem teste.
- [ ] A cobertura não derruba o envio por meio ponto.
- [ ] Nenhum teste termina sem conferir nada.
- [ ] Em produção, PCOV e Xdebug não estão instalados.

> [!nao] Que número é bom?
>
> Depende do código. Se as regras do negócio estão perto de tudo e as telas em 30%, está ótimo. O número do projeto inteiro mistura as duas coisas e não diz isso.

> [!atencao] Lembre assim
>
> O ponto batido prova que ele passou. Não prova que ele olhou.
