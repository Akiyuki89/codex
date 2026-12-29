> [!definicao]
>
> Um **intervalo** é uma distância no **calendário**: “um mês e três dias”. Uma **duração** é uma quantidade **exata** de tempo: “90 segundos”. Parecem iguais, e não são: um mês não tem tamanho fixo.

> [!analogia] O passo e o metro
>
> “São vinte passos até o portão.” Depende de quem anda. “São catorze **metros**.” Não depende de ninguém. Mês é passo: tem 28, 30 ou 31 dias. Hora é metro. O Nino cobra aluguel do vaso **por mês**, em passos. A água da mangueira fica aberta **noventa segundos**, em metros.

```animacao
passo-e-metro-php
```

## A diferença entre duas datas

```php diferenca.php
<?php
declare(strict_types=1);

$pedido = new DateTimeImmutable('2027-01-29');
$entrega = new DateTimeImmutable('2027-03-05');

$d = $pedido->diff($entrega);

echo "{$d->m} mês e {$d->d} dias\n";
echo "{$d->days} dias no total\n";
echo $d->format('%R%a'), "\n";
echo $entrega->diff($pedido)->format('%R%a'), "\n";
```

Rodando com `php diferenca.php`:

```text saída
1 mês e 4 dias
35 dias no total
+35
-35
```

Cuidado com a confusão clássica: `->d` é o que **sobra** dos meses. O total é `->days`. E `%R` mostra o sinal: negativo quer dizer que já passou.

## Escrever um intervalo

```php somar.php
<?php
declare(strict_types=1);

$hoje = new DateTimeImmutable('2027-05-09 09:00');

echo $hoje->add(new DateInterval('P1M'))->format('d/m H:i'), "\n";
echo $hoje->add(new DateInterval('PT90M'))->format('d/m H:i'), "\n";
echo $hoje->sub(new DateInterval('P1W'))->format('d/m H:i'), "\n";
```

Rodando com `php somar.php`:

```text saída
09/06 09:00
09/05 10:30
02/05 09:00
```

`P` abre o período. O `T` separa o que é relógio: `P1M` é um **mês**, `PT1M` é um **minuto**.

## Percorrer o calendário

A Marta quer flores toda sexta, quatro vezes:

```php sextas.php
<?php
declare(strict_types=1);

$sextas = new DatePeriod(
    new DateTimeImmutable('2027-05-07'),
    new DateInterval('P7D'),
    3,
);

foreach ($sextas as $dia) {
    echo $dia->format('d/m'), ' ';
}
echo "\n";
```

Rodando com `php sextas.php`:

```text saída
07/05 14/05 21/05 28/05 
```

O `3` são três repetições **além** da primeira. Com uma data no lugar do número, ele vai até antes dela.

## Tempo exato, no PHP 8.6

Até o 8.5, “trinta segundos” era um número solto. Trinta o quê? Cada função usava uma unidade, e trocar segundo por milissegundo era fácil. O PHP 8.6 trouxe a classe `Time\Duration`:

```php duracao.php
<?php
declare(strict_types=1);

use Time\Duration;

$rega = Duration::fromSeconds(90);
$pausa = Duration::fromMinutes(2);

$ciclo = $rega->add($pausa);
$dia = $ciclo->multiplyBy(3);

var_dump($dia);
echo Duration::compare($rega, $pausa) < 0 ? "a rega é menor\n" : "a pausa é menor\n";
var_dump(Duration::fromIso8601DurationString('PT10M30S') == $dia);
```

Rodando com `php duracao.php`:

```text saída
object(Time\Duration)#4 (3) {
  ["seconds"]=>
  int(630)
  ["nanoseconds"]=>
  int(0)
  ["negative"]=>
  bool(false)
}
a rega é menor
bool(true)
```

Ela é imutável e só aceita unidades de tamanho **fixo**. Não existe `fromMonths`, de propósito.

| Quero | Use |
| --- | --- |
| “Vence em um mês” | `DateInterval` ou `modify` |
| “Espere no máximo 5 segundos” | `Time\Duration` (8.6) ou segundos |
| Medir quanto demorou | `hrtime(true)` |

## Medir quanto demorou

```php medir.php
<?php
declare(strict_types=1);

$inicio = hrtime(true);
usleep(20_000);
$ms = (hrtime(true) - $inicio) / 1_000_000;

echo $ms >= 20 ? "passou de 20 ms\n" : "menos de 20 ms\n";
```

Rodando com `php medir.php`:

```text saída
passou de 20 ms
```

`hrtime` é um cronômetro. Não use a hora do relógio para medir: ela pode ser acertada no meio da conta, e o resultado sai até negativo.

## Idade

```php
$idade = $nascimento->diff(new DateTimeImmutable('today'))->y;
```

Dividir os dias por 365 erra perto do aniversário, por causa dos anos bissextos.

## O que fica

- [ ] Total de dias é `->days`.
- [ ] Mês e ano se somam no calendário, nunca em segundos.
- [ ] Todo número de tempo tem a unidade no nome: `$limiteEmSegundos`.
- [ ] Meço com `hrtime`.

> [!nao] Um dia nem sempre tem 24 horas
>
> Onde há horário de verão, um dia do ano tem 23 e outro tem 25. “Amanhã no mesmo horário” é `+1 day`; “daqui a 24 horas” é `+24 hours`. Quase sempre dão o mesmo resultado, e o defeito aparece no dia em que não dão.

> [!atencao] Lembre assim
>
> Mês é passo, segundo é metro. Não meça um com o outro.
