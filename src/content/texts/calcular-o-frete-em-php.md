> [!definicao]
>
> Nesta **prática**, você transforma a conversa com o dono da loja em funções: distância, peso, frete grátis e entrega urgente.

> [!analogia] A conversa no balcão
>
> “Até 3 km, não cobro. Até 10, quinze reais. Até 30, quarenta. Mais longe eu não vou. Ah, vaso pesado é mais cinco reais por quilo acima de dez. Compra de cem para cima, grátis, **menos se for urgente**.” O Seu Nino disse em meio minuto o que muito sistema leva um mês para acertar. O segredo é anotar **antes** de programar.

```animacao
conversa-no-balcao-php
```

## Anote as regras

| Regra | Valor |
| --- | --- |
| Até 3 km | R$ 0 |
| Até 10 km | R$ 15 |
| Até 30 km | R$ 40 |
| Mais de 30 km | Não entrega |
| Cada quilo acima de 10 | + R$ 5 |
| Compra de R$ 100 ou mais | Grátis, se não for urgente |
| Urgente | Dobra |

Ao escrever, surge uma dúvida: a compra de cem, para 50 km, é grátis ou não vai? **Pergunte.** “Não vou, já disse.” Agora está decidido, e não foi você quem inventou.

## Uma função por regra

```php frete.php
<?php
declare(strict_types=1);

function porDistancia(int $km): ?int
{
    return match (true) {
        $km <= 3 => 0,
        $km <= 10 => 15,
        $km <= 30 => 40,
        default => null,
    };
}

function porPeso(int $quilos): int
{
    return max(0, $quilos - 10) * 5;
}

/** Em reais. `null` quer dizer que não entregamos lá. */
function calcularFrete(int $km, int $quilos = 1, int $compra = 0, bool $urgente = false): ?int
{
    $distancia = porDistancia($km);

    if ($distancia === null) {
        return null;
    }
    if ($compra >= 100 && !$urgente) {
        return 0;
    }

    $frete = $distancia + porPeso($quilos);

    return $urgente ? $frete * 2 : $frete;
}
```

`max(0, ...)` é um truque útil: abaixo de dez quilos a conta daria negativo, e o cliente **receberia** dinheiro.

## Confira de verdade

Em vez de olhar na tela, escreva o que você **espera**:

```php confere.php
<?php
declare(strict_types=1);

require __DIR__ . '/frete.php';

$casos = [
    'no limite de 3 km' => [calcularFrete(3), 0],
    'um passo além' => [calcularFrete(4), 15],
    'no limite de 30 km' => [calcularFrete(30), 40],
    'longe demais' => [calcularFrete(31), null],
    'dez quilos não paga' => [calcularFrete(5, quilos: 10), 15],
    'doze quilos' => [calcularFrete(5, quilos: 12), 25],
    'compra de 100' => [calcularFrete(5, compra: 100), 0],
    'compra de 99' => [calcularFrete(5, compra: 99), 15],
    'urgente não é grátis' => [calcularFrete(5, compra: 100, urgente: true), 30],
    'longe, mesmo comprando' => [calcularFrete(50, compra: 500), null],
];

$erros = 0;
foreach ($casos as $nome => [$veio, $esperado]) {
    if ($veio !== $esperado) {
        $erros++;
        echo "ERRO em $nome: esperava ", var_export($esperado, true), ', veio ', var_export($veio, true), "\n";
    }
}

echo count($casos), " casos, $erros erros\n";
```

Rodando com `php confere.php`:

```text saída
10 casos, 0 erros
```

Repare em **quais** números foram escolhidos: 3 e 4, 30 e 31, 99 e 100. Os erros moram nos limites.

## Quebre de propósito

Troque `$km <= 10` por `$km < 10` e `$compra >= 100` por `$compra > 100`. Rodando de novo:

```text saída
ERRO em compra de 100: esperava 0, veio 15
10 casos, 1 erros
```

O erro do `100` foi pego. O do `10` **não**: nenhum caso usa 10 km exatos. Uma conferência só encontra o que ela pergunta. Acrescente o caso que falta.

## Agora é com você

1. Acrescente os casos de 10 e 11 km
2. Domingo custa 20% a mais. Receba a data por parâmetro
3. Mostre o resultado em uma página, com um formulário
4. Ponha os preços em um array, para mudar a tabela sem mexer no `match`

- [ ] Cada regra da tabela tem pelo menos um caso
- [ ] Nenhuma função de cálculo tem `echo`

> [!nao] Isto já é teste automatizado
>
> Você escreveu à mão o que o PHPUnit e o Pest fazem com mais conforto. No módulo de testes, estes mesmos dez casos viram um arquivo que roda sozinho.

> [!atencao] Começar pela tela
>
> O formulário bonito, com a conta espalhada no meio do HTML. Para conferir uma regra, você preenche seis campos e clica. Cem vezes. Comece pela função.
