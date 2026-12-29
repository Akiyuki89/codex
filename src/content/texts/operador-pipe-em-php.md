> [!definicao]
>
> O operador **pipe**, `|>`, pega o valor da esquerda e o entrega à função da direita. O resultado segue para a próxima, como em um cano.

> [!analogia] A linha de preparo
>
> A rosa chega, **limpa-se** o caule, **corta-se** em diagonal, **embrulha-se**. Você conta na ordem em que acontece. Ninguém diria “embrulhe o corte da limpeza da rosa”. Só que é assim que os parênteses falam: de dentro para fora. O pipe deixa a frase na ordem da bancada.

```animacao
linha-de-preparo-php
```

## De dentro para fora, ou em ordem

```php slug.php
<?php
declare(strict_types=1);

$titulo = '  Buquê de Rosas  ';

echo str_replace(' ', '-', mb_strtolower(trim($titulo))), "\n";

echo $titulo
    |> trim(...)
    |> mb_strtolower(...)
    |> str_replace(' ', '-', ?), "\n";
```

Rodando com `php slug.php`:

```text saída
buquê-de-rosas
buquê-de-rosas
```

As duas fazem o mesmo. Na primeira, a leitura começa no meio (`trim`) e vai para fora. Na segunda, é de cima para baixo: apare, ponha em minúsculas, troque os espaços.

## O que vai à direita

Qualquer coisa que se possa chamar com **um** argumento:

| À direita | Exemplo |
| --- | --- |
| Uma função pronta | `trim(...)` |
| Uma função com lacuna (8.6) | `str_replace(' ', '-', ?)` |
| Uma função de seta | `(fn ($x) => $x + 1)` |
| Um método | `$loja->precificar(...)` |

A função de seta precisa dos **parênteses** em volta.

## Com listas

```php relatorio.php
<?php
declare(strict_types=1);

$flores = [
    ['nome' => 'rosa', 'preco' => 5, 'estoque' => 0],
    ['nome' => 'lírio', 'preco' => 8, 'estoque' => 4],
    ['nome' => 'cravo', 'preco' => 3, 'estoque' => 9],
];

$total = $flores
    |> array_filter(?, fn (array $f): bool => $f['estoque'] > 0)
    |> array_map(fn (array $f): int => $f['preco'] * $f['estoque'], ?)
    |> array_sum(...);

echo $total, "\n";
```

Rodando com `php relatorio.php`:

```text saída
59
```

Lembra que `array_filter` recebe a lista **primeiro** e `array_map` recebe **por último**? A lacuna vai no lugar certo de cada um, e a confusão acaba.

## No PHP 8.5, sem a lacuna

O pipe chegou uma versão antes do `?`. No 8.5, use a função de seta:

```php antigo.php
<?php
declare(strict_types=1);

echo ' Rosa Branca '
    |> trim(...)
    |> (fn (string $t): string => str_replace(' ', '-', $t))
    |> strtolower(...), "\n";
```

Rodando com `php antigo.php`:

```text saída
rosa-branca
```

## Quando não usar

Uma função só: `trim($x)` é mais simples que `$x |> trim(...)`. E, se você precisa do resultado do meio para outra coisa, guarde em uma variável com nome.

- [ ] Uma etapa por linha
- [ ] Três ou mais etapas, ou nem compensa

> [!nao] Se parece com objetos encadeados
>
> `$pedido->validar()->salvar()` também se lê em ordem, mas só com métodos daquele objeto. O pipe aceita qualquer função.

> [!atencao] Etapa que não devolve nada
>
> Se uma função do meio for `void`, a próxima recebe `null`. E lembre-se de que `sort` devolve `true`, e não a lista.
