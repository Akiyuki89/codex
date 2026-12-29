> [!definicao]
>
> A **função de seta** é uma função anônima abreviada. Escreve-se `fn (entrada) => resposta`, e a resposta é o resultado daquela única expressão.

> [!analogia] O recado de viva voz
>
> Para uma tarefa longa, o Seu Nino escreve um bilhete. Para uma curta, ele fala: “**as murchas, fora**”. Quatro palavras bastam, porque quem ouve está ali do lado, vendo a mesma bancada. Se ele começa a falar e não para mais, todos se perdem. Aí era caso de bilhete.

```animacao
recado-de-viva-voz-php
```

## Do longo ao curto

```php curto.php
<?php
declare(strict_types=1);

$precos = [5, 8, 7];

$a = array_map(function (int $p): int {
    return $p * 2;
}, $precos);

$b = array_map(fn (int $p): int => $p * 2, $precos);

echo implode(' ', $a), ' | ', implode(' ', $b), "\n";
```

Rodando com `php curto.php`:

```text saída
10 16 14 | 10 16 14
```

Saíram o `function`, as chaves, o `return` e o ponto e vírgula. O que vem depois da seta **é** a resposta.

## Ela enxerga em volta

```php volta.php
<?php
declare(strict_types=1);

$limite = 6;
$flores = ['rosa' => 5, 'lírio' => 8, 'cravo' => 3];

$baratas = array_filter($flores, fn (int $preco): bool => $preco <= $limite);

echo implode(', ', array_keys($baratas)), "\n";
```

Rodando com `php volta.php`:

```text saída
rosa, cravo
```

Não precisou de `use`. A seta leva sozinha tudo o que menciona.

## Mas só para ler

```php leitura.php
<?php
declare(strict_types=1);

$total = 0;
$somar = fn (int $x): int => $total += $x;

echo $somar(5), "\n";
echo $total, "\n";
```

Rodando com `php leitura.php`:

```text saída
5
0
```

Ela recebeu uma **cópia** de `$total`. Lá dentro somou, e aqui fora continuou zero.

## Onde ela aparece

```php uso.php
<?php
declare(strict_types=1);

$pedidos = [
    ['cliente' => 'Marta', 'total' => 80],
    ['cliente' => 'João', 'total' => 45],
];

usort($pedidos, fn (array $a, array $b): int => $a['total'] <=> $b['total']);
echo $pedidos[0]['cliente'], "\n";

$grande = array_find($pedidos, fn (array $p): bool => $p['total'] > 50);
echo $grande['cliente'], "\n";
```

Rodando com `php uso.php`:

```text saída
João
Marta
```

## Qual usar

| | `fn` | `function` |
| --- | --- | --- |
| Tamanho | Uma expressão | Quantas linhas quiser |
| Variáveis de fora | Automático | Só com `use` |
| `return` | Implícito | Obrigatório para devolver |
| Alterar variável de fora | Não | Com `use (&$x)` |

- [ ] Cabe em uma linha e se lê de uma vez
- [ ] Os tipos estão escritos

> [!nao] Dentro de uma classe
>
> Tanto `fn` quanto `function` conhecem o `$this`, o objeto em que foram criadas. Se não precisam dele, `static fn` deixa isso claro e gasta um pouco menos.

> [!atencao] Uma seta dentro de outra, dentro de outra
>
> `fn ($a) => fn ($b) => fn ($c) => ...` é possível, e chique em outras linguagens. No seu time, provavelmente ninguém vai entender.
