> [!definicao]
>
> O **Carbon** é a biblioteca de datas mais usada do PHP. Cada objeto Carbon **é** uma data do PHP, com muitos métodos a mais. Ele vem junto com o Laravel.

> [!analogia] O canivete no chaveiro
>
> A chave da loja abre a porta, e só. No chaveiro do Téo há um **canivete**: abridor, lixa, tesourinha. A chave continua sendo a mesma chave e entra em qualquer fechadura. O canivete não abre porta nenhuma a mais. Só deixa rápido o que se faz toda hora.

```animacao
canivete-no-chaveiro-php
```

## Instalar

```bash
composer require nesbot/carbon
```

Em projeto Laravel, já está lá.

## O que muda no dia a dia

```php uso.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Carbon\CarbonImmutable;

$pedido = CarbonImmutable::parse('2027-05-07 16:00', 'America/Sao_Paulo');

echo $pedido->addWeekdays(3)->format('d/m'), " (três dias úteis)\n";
echo $pedido->startOfMonth()->format('d/m H:i'), "\n";
echo $pedido->isFriday() ? "é sexta\n" : "não é sexta\n";
echo $pedido->locale('pt_BR')->isoFormat('dddd, D [de] MMMM'), "\n";

var_dump($pedido instanceof DateTimeImmutable);
```

Rodando com `php uso.php`:

```text saída
12/05 (três dias úteis)
01/05 00:00
é sexta
sexta-feira, 7 de maio
bool(true)
```

“Três dias úteis” pula sábado e domingo. **Feriado**, não: ele não conhece os nossos. Mantenha a sua lista.

A última linha é importante. Um `CarbonImmutable` entra em qualquer função que peça `DateTimeImmutable`.

## “Há cinco minutos”

```php humano.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Carbon\CarbonImmutable;

CarbonImmutable::setTestNow('2027-05-09 12:00');
CarbonImmutable::setLocale('pt_BR');

$agora = CarbonImmutable::now();

echo $agora->subMinutes(5)->diffForHumans(), "\n";
echo $agora->addDays(2)->diffForHumans(), "\n";
echo $agora->subMonths(3)->diffForHumans(), "\n";
```

Rodando com `php humano.php`:

```text saída
há 5 minutos
em 2 dias
há 3 meses
```

## Congelar o relógio

O `setTestNow` da linha acima é o melhor motivo para usar o Carbon. O programa inteiro passa a achar que **agora** é aquele instante. Um teste sobre “pedido depois das 18h” dá o mesmo resultado às 10 da manhã.

:::perigo
Depois do teste, volte ao normal com `CarbonImmutable::setTestNow()`, sem nada dentro. Senão o relógio fica parado para os testes seguintes.
:::

Só funciona para quem pergunta a hora **ao Carbon**. Um `new DateTimeImmutable()` solto no meio do código continua vendo a hora real.

## Carbon ou CarbonImmutable

`Carbon::now()` devolve uma data que **muda**, com o mesmo perigo da `DateTime`:

```php perigo.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Carbon\Carbon;
use Carbon\CarbonImmutable;

$a = Carbon::parse('2027-05-09');
$b = $a->addDays(3);
echo $a->format('d/m'), ' e ', $b->format('d/m'), "\n";

$c = CarbonImmutable::parse('2027-05-09');
$d = $c->addDays(3);
echo $c->format('d/m'), ' e ', $d->format('d/m'), "\n";
```

Rodando com `php perigo.php`:

```text saída
12/05 e 12/05
09/05 e 12/05
```

No primeiro caso, as duas variáveis são **o mesmo** objeto. No Laravel, uma linha na inicialização troca tudo para a versão imutável: `Date::use(CarbonImmutable::class)`.

## Preciso dele?

| Situação | Sugestão |
| --- | --- |
| Projeto Laravel | Use: já está instalado |
| Biblioteca para outros | Peça `DateTimeInterface`, sem obrigar o Carbon |
| Regra de negócio central | O objeto do PHP basta, e é um peso a menos |
| Muitos textos e dias úteis | Vale instalar |

## O que fica

- [ ] Escrevo `CarbonImmutable`.
- [ ] As minhas funções pedem `DateTimeImmutable`.
- [ ] Feriados vêm de uma lista minha.
- [ ] Todo `setTestNow` é desfeito.

> [!nao] E a PSR-20?
>
> Outra forma de congelar o tempo é receber um **relógio** no construtor. Funciona sem Carbon e em qualquer projeto. Veremos nos testes.

> [!atencao] Lembre assim
>
> A chave é a mesma. O canivete vem pendurado nela.
