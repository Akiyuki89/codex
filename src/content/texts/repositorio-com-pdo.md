> [!definicao]
>
> Um **repositório** é um objeto que se comporta como uma coleção: guarde este pedido, me dê o pedido 1042. **Como** e **onde** ele guarda é assunto só dele.

> [!analogia] A bibliotecária
>
> Você pede “o livro sobre orquídeas”. Ela some entre as estantes e volta com o livro. Você não sabe se estava na prateleira 3, no porão ou emprestado e devolvido hoje. Se a biblioteca trocar todas as estantes, você continua pedindo **do mesmo jeito**. Só ela precisou aprender o caminho novo.

```animacao
bibliotecaria-php
```

## O problema

O mesmo `SELECT ... FROM pedidos` aparece em sete páginas. A coluna `total` passou a ser `total_centavos`. Você corrige seis.

## O contrato

```php src/Pedido.php
<?php
declare(strict_types=1);

final readonly class Pedido
{
    public function __construct(
        public string $id,
        public string $cliente,
        public int $centavos,
        public bool $pago = false,
    ) {}

    public function pagar(): self
    {
        return new self($this->id, $this->cliente, $this->centavos, true);
    }
}
```

```php src/Pedidos.php
<?php
declare(strict_types=1);

interface Pedidos
{
    public function salvar(Pedido $pedido): void;

    public function comId(string $id): ?Pedido;

    /** @return list<Pedido> */
    public function aguardandoPagamento(): array;
}
```

Leia os métodos em voz alta. Nenhum fala em tabela, linha ou SQL. `aguardandoPagamento` é uma frase que o Nino diria.

## Com o banco

```php src/PedidosEmBanco.php
<?php
declare(strict_types=1);

final readonly class PedidosEmBanco implements Pedidos
{
    public function __construct(private PDO $pdo) {}

    public function salvar(Pedido $p): void
    {
        $this->pdo->prepare(<<<'SQL'
            INSERT INTO pedidos (id, cliente, centavos, pago)
            VALUES (:id, :cliente, :centavos, :pago)
            ON CONFLICT (id) DO UPDATE
            SET cliente = excluded.cliente, centavos = excluded.centavos, pago = excluded.pago
            SQL)->execute([
            'id' => $p->id,
            'cliente' => $p->cliente,
            'centavos' => $p->centavos,
            'pago' => (int) $p->pago,
        ]);
    }

    public function comId(string $id): ?Pedido
    {
        $c = $this->pdo->prepare('SELECT * FROM pedidos WHERE id = ?');
        $c->execute([$id]);
        $linha = $c->fetch();

        return $linha === false ? null : $this->montar($linha);
    }

    public function aguardandoPagamento(): array
    {
        $linhas = $this->pdo->query('SELECT * FROM pedidos WHERE pago = 0 ORDER BY id')->fetchAll();

        return array_map($this->montar(...), $linhas);
    }

    /** @param array<string, mixed> $l */
    private function montar(array $l): Pedido
    {
        return new Pedido($l['id'], $l['cliente'], (int) $l['centavos'], (bool) $l['pago']);
    }
}
```

`ON CONFLICT` quer dizer: se já existe esse número, atualize. No MySQL, a mesma ideia se escreve `ON DUPLICATE KEY UPDATE`.

`montar` é o **único** lugar que traduz linha em objeto. Mudou a coluna? Uma linha.

## Na memória, para testar

```php src/PedidosNaMemoria.php
<?php
declare(strict_types=1);

final class PedidosNaMemoria implements Pedidos
{
    /** @var array<string, Pedido> */
    private array $pedidos = [];

    public function salvar(Pedido $pedido): void
    {
        $this->pedidos[$pedido->id] = $pedido;
    }

    public function comId(string $id): ?Pedido
    {
        return $this->pedidos[$id] ?? null;
    }

    public function aguardandoPagamento(): array
    {
        return array_values(array_filter($this->pedidos, fn(Pedido $p): bool => !$p->pago));
    }
}
```

## Quem usa não sabe a diferença

```php receber.php
<?php
declare(strict_types=1);

foreach (['Pedido', 'Pedidos', 'PedidosEmBanco', 'PedidosNaMemoria'] as $c) {
    require "src/$c.php";
}

function receberPagamento(Pedidos $pedidos, string $id): void
{
    $pedido = $pedidos->comId($id) ?? throw new DomainException("Pedido $id não existe");
    $pedidos->salvar($pedido->pagar());
}

$pdo = new PDO('sqlite::memory:', options: [PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$pdo->exec('CREATE TABLE pedidos (id TEXT PRIMARY KEY, cliente TEXT, centavos INTEGER, pago INTEGER)');

foreach ([new PedidosEmBanco($pdo), new PedidosNaMemoria()] as $pedidos) {
    $pedidos->salvar(new Pedido('1042', 'Marta', 9000));
    $pedidos->salvar(new Pedido('1043', 'João', 4500));

    receberPagamento($pedidos, '1042');

    $faltam = array_map(fn(Pedido $p): string => $p->cliente, $pedidos->aguardandoPagamento());
    echo str_pad($pedidos::class, 18), 'falta pagar: ', implode(', ', $faltam), "\n";
}
```

Rodando com `php receber.php`:

```text saída
PedidosEmBanco    falta pagar: João
PedidosNaMemoria  falta pagar: João
```

`receberPagamento` pode ser testada em um milésimo de segundo, sem banco nenhum.

## Não exagere

| Faça | Evite |
| --- | --- |
| Um repositório por **assunto** (`Pedidos`) | Um por tabela |
| Métodos que alguém usa | `buscarPorIdECidadeEData...` “para o futuro” |
| Para telas e relatórios, uma consulta direta | Carregar mil objetos para somar |

O último ponto economiza muita dor. Relatório quer **números**. Uma classe `RelatorioDeVendas` com o seu próprio `SELECT` é honesta e rápida.

## O que fica

- [ ] SQL só aparece nas classes de banco.
- [ ] A interface usa palavras do negócio.
- [ ] O repositório **não** abre transação: quem abre é o caso de uso.
- [ ] Um teste confere o repositório de verdade contra um banco de verdade.

> [!nao] Com ORM ainda preciso?
>
> O ORM já faz boa parte disso. A interface continua valendo quando você quer testar a regra sem banco ou deixar o núcleo do sistema sem saber qual ferramenta usa.

> [!atencao] Lembre assim
>
> Peça o livro. A estante é problema da bibliotecária.
