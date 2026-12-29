> [!definicao]
>
> Uma **transação** é um grupo de comandos que o banco trata como **um só**. Ou todos valem, ou nenhum vale. No meio do caminho, ninguém de fora vê o serviço pela metade.

> [!analogia] A troca de figurinhas
>
> Você entrega a sua, e o outro entrega a dele. Se alguém puxar a mão no meio, **desfaz-se tudo**: cada um fica com a que tinha. O que não pode é você dar a sua e o outro sair correndo. A troca só vale quando os dois soltam.

```animacao
troca-de-figurinhas-php
```

## O dinheiro que sumiu

Vender doze rosas são duas gravações: **tirar** do estoque e **anotar** o pedido. Se o programa cair entre as duas, sumiram doze rosas sem pedido nenhum.

## Tudo ou nada

```php vender.php
<?php
declare(strict_types=1);

/**
 * @template T
 * @param callable(): T $trabalho
 * @return T
 */
function emTransacao(PDO $pdo, callable $trabalho): mixed
{
    $pdo->beginTransaction();

    try {
        $resposta = $trabalho();
        $pdo->commit();

        return $resposta;
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}

function vender(PDO $pdo, ?string $cliente, int $qtd): void
{
    emTransacao($pdo, function () use ($pdo, $cliente, $qtd): void {
        $pdo->prepare('UPDATE estoque SET qtd = qtd - ? WHERE flor = ?')
            ->execute([$qtd, 'rosa']);
        $pdo->prepare('INSERT INTO pedidos (cliente, flor, qtd) VALUES (?, ?, ?)')
            ->execute([$cliente, 'rosa', $qtd]);
    });
}

$pdo = require 'base.php';
$situacao = fn(): string => $pdo->query('SELECT qtd FROM estoque')->fetchColumn()
    . ' rosas, ' . $pdo->query('SELECT COUNT(*) FROM pedidos')->fetchColumn() . ' pedidos';

vender($pdo, 'Marta', 12);
echo $situacao(), "\n";

try {
    vender($pdo, null, 5);
} catch (PDOException $e) {
    echo "falhou: pedido sem cliente\n";
}
echo $situacao(), "\n";
```

Rodando com `php vender.php`:

```text saída
18 rosas, 1 pedidos
falhou: pedido sem cliente
18 rosas, 1 pedidos
```

Na segunda venda, o estoque **chegou a cair** para 13. O pedido foi recusado, e o `rollBack` devolveu as cinco rosas.

A função `emTransacao` resolve o vaivém em um lugar só. Os frameworks têm a mesma: `DB::transaction` no Laravel, `wrapInTransaction` no Doctrine.

## Dois clientes, a última rosa

Este código parece certo:

```php
$qtd = buscarEstoque('rosa');
if ($qtd >= 1) {
    gravarEstoque('rosa', $qtd - 1);
}
```

Marta e João leem **1** ao mesmo tempo. Os dois vendem. A transação **não** evita isso sozinha.

O remédio mais simples é deixar o banco conferir e tirar **no mesmo comando**:

```php ultima.php
<?php
declare(strict_types=1);

$pdo = require 'base.php';
$pdo->exec('UPDATE estoque SET qtd = 1');

function tirar(PDO $pdo, int $qtd): bool
{
    $c = $pdo->prepare('UPDATE estoque SET qtd = qtd - :n WHERE flor = :f AND qtd >= :n');
    $c->execute(['n' => $qtd, 'f' => 'rosa']);

    return $c->rowCount() === 1;
}

echo 'Marta: ', tirar($pdo, 1) ? 'levou' : 'acabou', "\n";
echo 'João:  ', tirar($pdo, 1) ? 'levou' : 'acabou', "\n";
```

Rodando com `php ultima.php`:

```text saída
Marta: levou
João:  acabou
```

`rowCount` diz quantas linhas mudaram. Zero quer dizer que não havia.

Quando a regra é complicada demais para um `UPDATE`, tranque a linha na leitura com `SELECT ... FOR UPDATE`, no PostgreSQL e no MySQL. O segundo cliente **espera** o primeiro terminar.

## Curta

Enquanto a transação está aberta, linhas ficam presas e outros esperam.

:::perigo
Não chame a máquina de cartão nem mande e-mail **dentro** da transação. São segundos de espera com o estoque trancado. E o e-mail enviado não volta no `rollBack`.
:::

Grave o pedido como “aguardando”, feche a transação, cobre, e abra outra para gravar o resultado.

## A última defesa

```sql
CREATE TABLE estoque (
    flor TEXT PRIMARY KEY,
    qtd INTEGER NOT NULL CHECK (qtd >= 0)
);
```

A regra `CHECK` vale para todo mundo, inclusive para quem mexer no banco na mão. Programa erra; o banco não deixa.

## O que fica

- [ ] Duas gravações que dependem uma da outra vão juntas.
- [ ] Nada de internet no meio.
- [ ] Contador e estoque mudam em **um** `UPDATE` com condição.
- [ ] A regra importante também está na tabela.

> [!nao] Uma dentro da outra
>
> PDO não aceita abrir uma transação dentro de outra. Os frameworks simulam com pontos de retorno (`SAVEPOINT`). Melhor ter um único lugar que abre: o caso de uso.

> [!atencao] Lembre assim
>
> A troca só vale quando os dois soltam. Puxou a mão, cada um fica com a sua.
