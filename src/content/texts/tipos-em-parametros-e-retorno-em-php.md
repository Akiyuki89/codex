> [!definicao]
>
> Os **tipos** na função são um contrato: “entregue-me um inteiro, e eu devolvo um texto”. Quem quebrar o contrato recebe um erro na hora.

> [!analogia] O formato da tomada
>
> A tomada da estufa aceita só um tipo de plugue. Se você trouxer outro, ele simplesmente **não entra**, e você descobre antes de queimar qualquer coisa. Uma tomada que aceitasse tudo pareceria mais prática, até ligarem nela um aparelho de voltagem errada. O tipo é o formato da tomada.

```animacao
formato-da-tomada-php
```

## O contrato

```php etiqueta.php
<?php
declare(strict_types=1);

function etiqueta(string $flor, int $quantidade, float $preco): string
{
    return sprintf('%d x %s = %.2f', $quantidade, $flor, $quantidade * $preco);
}

echo etiqueta('rosa', 12, 5.5), "\n";
echo etiqueta(12, 'rosa', 5.5), "\n";
```

Rodando com `php etiqueta.php`:

```text saída
12 x rosa = 66.00
Fatal error: Uncaught TypeError: etiqueta(): Argument #1 ($flor) must be of type string, int given, called in etiqueta.php on line 10 and defined in etiqueta.php:4
```

Trocaram a ordem na segunda chamada. O PHP disse **qual** argumento, **o que** esperava, **o que** veio e **de onde** foi chamado. Sem os tipos, sairia uma etiqueta absurda, e o cliente é que perceberia.

## O retorno também

```php retorno.php
<?php
declare(strict_types=1);

function estoque(string $flor): int
{
    $prateleira = ['rosa' => 12, 'lírio' => 'acabou'];

    return $prateleira[$flor];
}

echo estoque('rosa'), "\n";
echo estoque('lírio'), "\n";
```

Rodando com `php retorno.php`:

```text saída
12
Fatal error: Uncaught TypeError: estoque(): Return value must be of type int, string returned in retorno.php:8
```

Quem escreveu a função prometeu um `int` e tentou devolver um texto. A promessa protege **quem chama**.

## Os que você vai usar

| Tipo | Aceita |
| --- | --- |
| `int`, `float`, `string`, `bool` | Os básicos |
| `array` | Qualquer array |
| `Cliente` | Um objeto daquela classe |
| `callable` | Algo que se pode chamar, como uma função |
| `iterable` | Algo que se pode percorrer com `foreach` |
| `mixed` | Qualquer coisa. É desistir do contrato |

## void e never

```php nada.php
<?php
declare(strict_types=1);

function anotar(string $texto): void
{
    echo "[nota] $texto\n";
}

function recusar(string $motivo): never
{
    throw new RuntimeException($motivo);
}

anotar('chegaram as rosas');

try {
    recusar('sem estoque');
} catch (RuntimeException $erro) {
    echo $erro->getMessage(), "\n";
}
```

Rodando com `php nada.php`:

```text saída
[nota] chegaram as rosas
sem estoque
```

`void` faz e não devolve nada. `never` diz que a função **não volta**: sempre lança um erro ou encerra o programa. O editor usa isso para avisar que o código depois dela nunca roda.

## “Array de quê?”

O PHP só sabe dizer `array`. Para contar **o que há dentro**, escreva no PHPDoc:

```php
/** @param list<int> $precos */
function somar(array $precos): int
```

O PHP ignora esse comentário, mas o editor e o PHPStan conferem.

- [ ] Toda função nova tem tipos na entrada e na saída
- [ ] `declare(strict_types=1)` está no topo

> [!nao] Em sistema antigo
>
> Comece pelos **retornos** das funções pequenas. Cada tipo que você acrescenta é um teste automático que roda para sempre.

> [!atencao] `mixed` em tudo
>
> “Assim não dá erro.” O erro continua, e passa a aparecer longe dali. Se a função aceita qualquer coisa, provavelmente ela faz coisas demais.
