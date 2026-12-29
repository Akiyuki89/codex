> [!definicao]
>
> O **`DateTimeImmutable`** é um objeto que guarda um instante: dia, hora e fuso. *Immutable* quer dizer “que não muda”: somar três dias não altera a data, e sim **devolve outra**.

> [!analogia] A folhinha da parede
>
> Na parede há uma folhinha. Para marcar a entrega, o Nino **não risca** o número de hoje nem escreve outro por cima. Ele vira as folhas e anota **em outra**. A de hoje continua ali, inteira, para quem precisar dela. Com a data comum do PHP, somar três dias é trocar a folha da parede: quem olhar para saber que dia é hoje vai errar.

```animacao
folhinha-da-parede-php
```

## Criar e mostrar

```php mostrar.php
<?php
declare(strict_types=1);

$entrega = new DateTimeImmutable('2027-05-09 14:30');

echo $entrega->format('d/m/Y'), "\n";
echo $entrega->format('d/m/Y H:i'), "\n";
echo $entrega->format('Y-m-d'), "\n";
echo $entrega->format('N'), " (1 é segunda, 7 é domingo)\n";
```

Rodando com `php mostrar.php`:

```text saída
09/05/2027
09/05/2027 14:30
2027-05-09
7 (1 é segunda, 7 é domingo)
```

Sem nada entre parênteses, é o instante de agora. Cada letra do `format` é um pedaço:

| Letra | Vira | Letra | Vira |
| --- | --- | --- | --- |
| `d` | Dia com zero: 09 | `H` | Hora de 00 a 23 |
| `m` | Mês: 05 | `i` | **Minuto** |
| `Y` | Ano: 2027 | `s` | Segundo |
| `N` | Dia da semana, 1 a 7 | `P` | Fuso: -03:00 |

Minuto é `i`, e não `m`. Todo mundo erra uma vez.

## Somar e comparar

```php somar.php
<?php
declare(strict_types=1);

$pedido = new DateTimeImmutable('2027-01-29');

$entrega = $pedido->modify('+3 days');
$fimDoMes = $pedido->modify('last day of this month');
$segunda = $pedido->modify('next monday');

echo 'pedido:     ', $pedido->format('d/m'), "\n";
echo 'entrega:    ', $entrega->format('d/m'), "\n";
echo 'fim do mês: ', $fimDoMes->format('d/m'), "\n";
echo 'segunda:    ', $segunda->format('d/m'), "\n";

var_dump($entrega > $pedido);
```

Rodando com `php somar.php`:

```text saída
pedido:     29/01
entrega:    01/02
fim do mês: 31/01
segunda:    01/02
bool(true)
```

O pedido continuou no dia 29. Os sinais `<`, `>` e `==` comparam datas direto.

## Por que não a DateTime

Existe a irmã mais velha, `DateTime`. Ela **muda**:

```php muda.php
<?php
declare(strict_types=1);

function prazo(DateTimeInterface $d): string
{
    return $d->modify('+3 days')->format('d/m');
}

$a = new DateTime('2027-01-29');
echo 'prazo ', prazo($a), ', e o pedido virou ', $a->format('d/m'), "\n";

$b = new DateTimeImmutable('2027-01-29');
echo 'prazo ', prazo($b), ', e o pedido segue ', $b->format('d/m'), "\n";
```

Rodando com `php muda.php`:

```text saída
prazo 01/02, e o pedido virou 01/02
prazo 01/02, e o pedido segue 29/01
```

Perguntar o prazo **alterou** o pedido. É um dos defeitos mais difíceis de achar. Use sempre a que não muda.

## Ler o que o usuário digitou

`new DateTimeImmutable('09/05/2027')` entende **5 de setembro**: para ele, barra é data americana. Diga o formato:

```php ler.php
<?php
declare(strict_types=1);

echo (new DateTimeImmutable('09/05/2027'))->format('Y-m-d'), " (errado!)\n";

function lerData(string $texto): DateTimeImmutable
{
    $data = DateTimeImmutable::createFromFormat('!d/m/Y', $texto);

    if ($data === false || $data->format('d/m/Y') !== $texto) {
        throw new InvalidArgumentException("Data inválida: $texto");
    }

    return $data;
}

echo lerData('09/05/2027')->format('Y-m-d'), "\n";

foreach (['31/02/2027', 'amanhã'] as $texto) {
    try {
        lerData($texto);
    } catch (InvalidArgumentException $e) {
        echo $e->getMessage(), "\n";
    }
}
```

Rodando com `php ler.php`:

```text saída
2027-09-05 (errado!)
2027-05-09
Data inválida: 31/02/2027
Data inválida: amanhã
```

- O `!` zera a hora. Sem ele, entra a hora **de agora**.
- A segunda conferência pega o 31 de fevereiro, que o PHP transformaria em 3 de março sem reclamar.

## O fim do mês

```php fim.php
<?php
declare(strict_types=1);

$janeiro = new DateTimeImmutable('2027-01-31');

echo $janeiro->modify('+1 month')->format('d/m'), "\n";
echo $janeiro->modify('last day of next month')->format('d/m'), "\n";
```

Rodando com `php fim.php`:

```text saída
03/03
28/02
```

“31 de janeiro mais um mês” seria 31 de fevereiro, que não existe, e o PHP passa para março. Cobrança mensal precisa de uma regra **escrita por você**.

## Em português

`format` só fala inglês. Para “domingo, 9 de maio”, use a extensão `intl`:

```php portugues.php
<?php
declare(strict_types=1);

$data = new DateTimeImmutable('2027-05-09', new DateTimeZone('America/Sao_Paulo'));

$formato = new IntlDateFormatter('pt_BR', timezone: 'America/Sao_Paulo',
    pattern: "EEEE, d 'de' MMMM");

echo $formato->format($data), "\n";
```

Rodando com `php portugues.php`:

```text saída
domingo, 9 de maio
```

## O que fica

- [ ] Uso `DateTimeImmutable`, nunca `DateTime`.
- [ ] Guardo o que `modify` **devolve**.
- [ ] Leio data brasileira com `createFromFormat` e `!`.
- [ ] No banco e entre sistemas, `Y-m-d`. A barra é só para mostrar.

> [!nao] E a função date()?
>
> `date('d/m/Y')` serve para um rodapé. Ela só devolve texto, e texto não se soma nem se compara. Para qualquer conta, use o objeto.

> [!atencao] Lembre assim
>
> Não risque a folha de hoje. Vire e anote em outra.
