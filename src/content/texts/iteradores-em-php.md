> [!definicao]
>
> Um **iterador** é um objeto que sabe entregar itens, um depois do outro. Quem usa só escreve `foreach`. **Como** os itens estão guardados por dentro não é da conta de ninguém.

> [!analogia] O garçom com o carrinho de doces
>
> Você não entra na cozinha para escolher a sobremesa. O garçom traz o **carrinho** e mostra: pudim, quindim, torta. Na cozinha eles podem estar na geladeira, no forno ou em três prateleiras. Você só vê **o próximo**. Se amanhã mudarem a geladeira de lugar, o carrinho continua igual.

```animacao
carrinho-de-doces-php
```

## O objeto que abre demais

```php
foreach ($vitrine->flores as $flor) { ... }
```

Para funcionar, `$flores` precisa ser pública. Aí qualquer um pode também **acrescentar** e **apagar**.

## Um método resolve

```php vitrine.php
<?php
declare(strict_types=1);

/** @implements IteratorAggregate<int, string> */
final class Vitrine implements IteratorAggregate, Countable
{
    /** @var list<string> */
    private array $flores = [];

    public function expor(string $flor): void
    {
        $this->flores[] = $flor;
    }

    public function getIterator(): Iterator
    {
        yield from $this->flores;
    }

    public function count(): int
    {
        return count($this->flores);
    }
}

$vitrine = new Vitrine();
$vitrine->expor('rosa');
$vitrine->expor('lírio');

foreach ($vitrine as $n => $flor) {
    echo $n + 1, ". $flor\n";
}

echo count($vitrine), " na vitrine\n";
echo implode(', ', [...$vitrine]), "\n";
```

Rodando com `php vitrine.php`:

```text saída
1. rosa
2. lírio
2 na vitrine
rosa, lírio
```

- `IteratorAggregate` pede só `getIterator`.
- `yield from` entrega cada item de outra lista.
- `Countable` faz o `count()` funcionar.
- A lista continua privada. De fora, dá para olhar, e não para mexer.

## Mudar por dentro

Amanhã a vitrine passa a agrupar por corredor. Quem usa o `foreach` nem fica sabendo:

```php corredores.php
<?php
declare(strict_types=1);

final class Vitrine implements IteratorAggregate
{
    /** @var array<string, list<string>> */
    private array $corredores = [
        'sombra' => ['lírio', 'violeta'],
        'sol' => ['rosa', 'girassol'],
    ];

    public function getIterator(): Iterator
    {
        foreach ($this->corredores as $corredor => $flores) {
            foreach ($flores as $flor) {
                yield $corredor => $flor;
            }
        }
    }
}

foreach (new Vitrine() as $corredor => $flor) {
    echo "$flor ($corredor)\n";
}
```

Rodando com `php corredores.php`:

```text saída
lírio (sombra)
violeta (sombra)
rosa (sol)
girassol (sol)
```

:::nota
Aqui a chave se repete: “sombra” aparece duas vezes. No `foreach`, tudo bem. Ao transformar em array, uma apagaria a outra: use `iterator_to_array($vitrine, preserve_keys: false)`.
:::

## Os que já vêm prontos

O PHP traz uma coleção deles, a **SPL**. O mais útil percorre pastas dentro de pastas:

```php pastas.php
<?php
declare(strict_types=1);

@mkdir('fotos/2027/maio', recursive: true);
touch('fotos/2027/maio/rosa.jpg');
touch('fotos/2027/capa.jpg');
touch('fotos/leia.txt');

$pasta = new RecursiveDirectoryIterator('fotos', FilesystemIterator::SKIP_DOTS);
$fotos = new CallbackFilterIterator(
    new RecursiveIteratorIterator($pasta),
    fn(SplFileInfo $a): bool => $a->getExtension() === 'jpg',
);

$nomes = array_map(strval(...), iterator_to_array($fotos, false));
sort($nomes);
print_r($nomes);
```

Rodando com `php pastas.php`:

```text saída
Array
(
    [0] => fotos/2027/capa.jpg
    [1] => fotos/2027/maio/rosa.jpg
)
```

Repare no encaixe: um iterador dentro do outro. O de fora filtra o que o de dentro entrega.

| Peça | Faz |
| --- | --- |
| `LimitIterator` | Só do item 10 ao 20 |
| `CallbackFilterIterator` | Só os que passam na regra |
| `AppendIterator` | Um depois do outro |
| `CachingIterator` | Sabe se há próximo: `hasNext()` |

## Aceitar qualquer um

```php
/** @param iterable<string> $flores */
public function imprimir(iterable $flores): void
```

`iterable` aceita array, a sua `Vitrine` e um generator. Peça `array` só quando precisar mesmo de um, como para ordenar.

## O que fica

- [ ] A minha coleção esconde a lista e implementa `IteratorAggregate`.
- [ ] Meus parâmetros pedem `iterable` quando só percorrem.
- [ ] Prefiro `yield` a escrever os cinco métodos de `Iterator` à mão.
- [ ] Para listar pasta funda, uso o que já vem pronto.

> [!nao] Os cinco métodos
>
> A interface `Iterator` crua pede `current`, `key`, `next`, `rewind` e `valid`. Você vai vê-la em código antigo. Desde que existe `yield`, quase ninguém precisa escrevê-la.

> [!atencao] Lembre assim
>
> O garçom traz o carrinho. A cozinha fica fechada.
