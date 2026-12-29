> [!definicao]
>
> Um **fuso horário** é a regra que diz que horas são em cada lugar. **UTC** é o relógio de referência do mundo. São Paulo está hoje três horas atrás dele.

> [!analogia] O telefonema para Lisboa
>
> Em janeiro, o Nino liga ao fornecedor em Lisboa às 15h. Do outro lado, são 18h. É **a mesma ligação**, no mesmo instante, e os dois relógios estão certos. Se cada um anotar “liguei às 15h” sem dizer **onde**, amanhã ninguém entende o caderno. Se os dois anotarem pela hora de referência, os cadernos batem.

```animacao
telefonema-para-lisboa-php
```

## O erro das três horas

O pedido foi às 22h, e a tela mostra 01h do dia seguinte. É o defeito mais comum em sistemas brasileiros. O servidor marca UTC, e o programa mostrou o número cru.

```php instante.php
<?php
declare(strict_types=1);

$pedido = new DateTimeImmutable('2027-05-10 01:00', new DateTimeZone('UTC'));

foreach (['UTC', 'America/Sao_Paulo', 'America/Manaus', 'Europe/Lisbon'] as $lugar) {
    $la = $pedido->setTimezone(new DateTimeZone($lugar));
    echo str_pad($lugar, 19), $la->format('d/m H:i P'), "\n";
}

$sp = new DateTimeImmutable('2027-05-09 22:00', new DateTimeZone('America/Sao_Paulo'));
var_dump($sp == $pedido);
```

Rodando com `php instante.php`:

```text saída
UTC                10/05 01:00 +00:00
America/Sao_Paulo  09/05 22:00 -03:00
America/Manaus     09/05 21:00 -04:00
Europe/Lisbon      10/05 02:00 +01:00
bool(true)
```

Quatro números, um instante. A comparação no fim confirma: 22h em São Paulo **é** 1h em UTC.

`setTimezone` não muda o momento. Muda só o relógio pelo qual você olha.

## A regra

**Do clique à tela**

```fluxo
Entrou | Converta para UTC
Banco | Guarda em UTC
Contas | Em UTC
Tela | Converta para o fuso de quem lê
```

```php guardar.php
<?php
declare(strict_types=1);

$utc = new DateTimeZone('UTC');
$casa = new DateTimeZone('America/Sao_Paulo');

$digitado = new DateTimeImmutable('2027-05-09 22:00', $casa);

$noBanco = $digitado->setTimezone($utc)->format('Y-m-d H:i:s');
echo "banco: $noBanco\n";

$lido = new DateTimeImmutable($noBanco, $utc);
echo 'tela:  ', $lido->setTimezone($casa)->format('d/m/Y H:i'), "\n";
```

Rodando com `php guardar.php`:

```text saída
banco: 2027-05-10 01:00:00
tela:  09/05/2027 22:00
```

Ao ler do banco, diga que aquilo é UTC. Sem isso, o PHP usa o fuso padrão dele, e as três horas voltam.

## O fuso padrão

```text saída
UTC
```

Sem configuração, é UTC. Deixe assim no servidor: `date.timezone = UTC` no `php.ini`. Converter só na hora de mostrar é mais seguro que espalhar o fuso local por tudo.

## Nome, e não número

`-03:00` diz quanto é **agora**. `America/Sao_Paulo` conhece a **história**:

```php historia.php
<?php
declare(strict_types=1);

$sp = new DateTimeZone('America/Sao_Paulo');

foreach (['2018-12-25 12:00', '2026-12-25 12:00'] as $natal) {
    echo (new DateTimeImmutable($natal, $sp))->format('Y: P'), "\n";
}
```

Rodando com `php historia.php`:

```text saída
2018: -02:00
2026: -03:00
```

Em 2018 havia horário de verão, extinto no Brasil em 2019. O governo pode trazê-lo de volta, e aí o número muda. O nome se corrige quando o PHP ou o sistema recebe a tabela nova.

## O compromisso futuro é diferente

“Entregar em 9 de novembro de 2030, às 9h, em Santos.” Se você converter hoje para UTC e a regra do fuso mudar até lá, a entrega sai na hora errada.

| O que é | Guarde |
| --- | --- |
| Algo que **aconteceu** (pedido, pagamento) | UTC |
| Algo marcado para um **lugar** (entrega, consulta) | Hora local **e** o nome do fuso |
| Só um dia (aniversário) | Só a data, sem hora |

:::perigo
Aniversário não tem fuso. Guardado como “meia-noite em UTC”, ele aparece um dia **antes** na tela de São Paulo.
:::

## O que fica

- [ ] Servidor, PHP e banco em UTC.
- [ ] Converto só na entrada e na saída.
- [ ] Escrevo `America/Sao_Paulo`, nunca `-03:00`.
- [ ] Testei um pedido feito depois das 21h.

> [!nao] O Brasil tem mais de um
>
> Fernando de Noronha, Brasília, Manaus e Rio Branco têm horas diferentes. Se a sua loja entrega no país todo, o fuso é um **dado do endereço**, e não uma constante.

> [!atencao] Lembre assim
>
> A ligação é uma só. O caderno anota pela hora de referência.
