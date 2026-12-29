> [!definicao]
>
> Uma **função anônima** não tem nome: você a guarda em uma variável ou a entrega direto a outra função. Quando ela leva junto valores de fora, chama-se **closure**.

> [!analogia] O bilhete com instruções
>
> A Dora vai ao Ceasa, e o Seu Nino lhe dá um **bilhete**: “se a rosa estiver abaixo de 4 reais, traga dez maços”. O bilhete é uma ordem que viaja. Quem escreveu não vai junto, e quem lê, lá longe, segue a regra. E o número **4** já foi escrito no papel: se o preço mudar na loja depois, o bilhete não muda.

```animacao
bilhete-de-instrucoes-php
```

## Uma função em uma variável

```php dobrar.php
<?php
declare(strict_types=1);

$dobrar = function (int $x): int {
    return $x * 2;
};

echo $dobrar(12), "\n";
```

Rodando com `php dobrar.php`:

```text saída
24
```

Repare no `;` depois da chave final: é uma ordem de guardar, como `$x = 5;`.

## Para que guardar uma função?

Para **entregar** a alguém:

```php regra.php
<?php
declare(strict_types=1);

function escolher(array $flores, callable $regra): array
{
    $boas = [];
    foreach ($flores as $nome => $preco) {
        if ($regra($nome, $preco)) {
            $boas[] = $nome;
        }
    }

    return $boas;
}

$flores = ['rosa' => 5, 'lírio' => 8, 'cravo' => 3];

echo implode(', ', escolher($flores, function (string $nome, int $preco): bool {
    return $preco <= 5;
})), "\n";
```

Rodando com `php regra.php`:

```text saída
rosa, cravo
```

`escolher` sabe **percorrer**. Quem chama decide **o que serve**. É assim que `array_filter`, `usort` e metade do Laravel funcionam.

## Levar algo junto: use

Como toda função, ela não enxerga as variáveis de fora. O `use` põe na mala:

```php mala.php
<?php
declare(strict_types=1);

$limite = 4;

$barata = function (int $preco) use ($limite): bool {
    return $preco <= $limite;
};

$limite = 100;

var_dump($barata(3));
var_dump($barata(50));
```

Rodando com `php mala.php`:

```text saída
bool(true)
bool(false)
```

O limite virou 100, e o bilhete continuou com **4**. O valor é copiado na hora em que a função é criada.

## Uma função que fabrica funções

```php fabrica.php
<?php
declare(strict_types=1);

function desconto(int $porCento): Closure
{
    return function (float $preco) use ($porCento): float {
        return $preco * (100 - $porCento) / 100;
    };
}

$aniversario = desconto(10);
$fimDeFeira = desconto(50);

echo $aniversario(80), ' ', $fimDeFeira(80), "\n";
```

Rodando com `php fabrica.php`:

```text saída
72 40
```

Cada uma saiu com o seu número na mala. `Closure` é o tipo de toda função anônima.

## callable ou Closure

| Tipo | Aceita |
| --- | --- |
| `callable` | Função anônima, nome de função em texto, método em array |
| `Closure` | Só função anônima, de seta, ou criada com `f(...)` |

Em código novo, `Closure` é mais claro, e pode ser usado em propriedades de classes.

- [ ] Sei o que está na mala, e desde quando
- [ ] A função recebida tem um nome que diz o que decide: `$regra`, `$aoTerminar`

> [!nao] `use (&$total)`
>
> Com `&`, a função passa a mexer na variável de fora. Funciona para somar dentro de um `array_walk`, mas um `foreach` comum diz o mesmo sem truque.

> [!atencao] Cinquenta linhas sem nome
>
> Uma função anônima enorme no meio de uma chamada esconde o que faz. Passou de cinco linhas? Dê um nome e declare de verdade.
