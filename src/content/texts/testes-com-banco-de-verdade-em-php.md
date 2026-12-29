> [!definicao]
>
> Um **teste de integração** confere a sua classe junto com a peça real de que ela depende. Para um repositório, é o único que prova que o SQL está certo.

> [!analogia] O ensaio no palco
>
> O grupo de teatro ensaia na garagem: decora a fala, acerta o tom. Um dia tem de ensaiar **no palco**. Só ali descobre que a porta abre para o outro lado e que o degrau é alto. Depois de cada ensaio, o cenário **volta ao lugar**, porque às oito há outro grupo.

```animacao
ensaio-no-palco-php
```

## Por que não SQLite no lugar

É tentador: o SQLite roda na memória. Só que ele não é o seu banco.

```php diferenca.php
<?php
declare(strict_types=1);

$bancos = [
    'sqlite' => new PDO('sqlite::memory:'),
    'pgsql' => new PDO('pgsql:host=127.0.0.1;dbname=floricultura', 'lia', 'laboratorio'),
];

foreach ($bancos as $nome => $pdo) {
    $pdo->exec('CREATE TEMP TABLE t (nome VARCHAR(5))');
    try {
        $pdo->exec("INSERT INTO t VALUES ('margarida')");
        echo "$nome: aceitou ", $pdo->query('SELECT nome FROM t')->fetchColumn(), "\n";
    } catch (PDOException $e) {
        echo "$nome: recusou\n";
    }
}
```

Rodando com `php diferenca.php`:

```text saída
sqlite: aceitou margarida
pgsql: recusou
```

Teste verde no SQLite, erro em produção. Suba o banco de verdade: com Docker, é um comando.

```bash
docker run -d --name banco-de-teste -p 5433:5432 \
  -e POSTGRES_PASSWORD=teste postgres:17-alpine
```

## O repositório

```php src/Pedidos.php
<?php
declare(strict_types=1);

namespace Loja;

final readonly class Pedido
{
    public function __construct(public string $id, public string $cliente, public int $centavos) {}
}

interface Pedidos
{
    public function salvar(Pedido $p): void;
    public function comId(string $id): ?Pedido;
}

final class PedidosNaMemoria implements Pedidos
{
    /** @var array<string, Pedido> */
    private array $todos = [];

    public function salvar(Pedido $p): void
    {
        $this->todos[$p->id] = $p;
    }

    public function comId(string $id): ?Pedido
    {
        return $this->todos[$id] ?? null;
    }
}

final readonly class PedidosEmPostgres implements Pedidos
{
    public function __construct(private \PDO $pdo) {}

    public function salvar(Pedido $p): void
    {
        $this->pdo->prepare('INSERT INTO pedidos_teste (id, cliente, centavos) VALUES (?, ?, ?)
            ON CONFLICT (id) DO UPDATE SET cliente = excluded.cliente, centavos = excluded.centavos')
            ->execute([$p->id, $p->cliente, $p->centavos]);
    }

    public function comId(string $id): ?Pedido
    {
        $c = $this->pdo->prepare('SELECT id, cliente, centavos FROM pedidos_teste WHERE id = ?');
        $c->execute([$id]);
        $l = $c->fetch(\PDO::FETCH_ASSOC);

        return $l === false ? null : new Pedido(...$l);
    }
}
```

## Um contrato, dois exames

O fake usado nos outros testes precisa se comportar **igual** ao de verdade. Escreva os testes uma vez e rode nos dois:

```php tests/ContratoDePedidos.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\Pedido;
use Loja\Pedidos;
use PHPUnit\Framework\TestCase;

abstract class ContratoDePedidos extends TestCase
{
    abstract protected function pedidos(): Pedidos;

    public function testGuardaEDevolve(): void
    {
        $pedidos = $this->pedidos();
        $pedidos->salvar(new Pedido('1042', "Dona D'Ávila", 9000));

        $this->assertEquals(new Pedido('1042', "Dona D'Ávila", 9000), $pedidos->comId('1042'));
    }

    public function testSalvarDeNovoAtualiza(): void
    {
        $pedidos = $this->pedidos();
        $pedidos->salvar(new Pedido('1042', 'Marta', 9000));
        $pedidos->salvar(new Pedido('1042', 'Marta', 8100));

        $this->assertSame(8100, $pedidos->comId('1042')?->centavos);
    }

    public function testNaoAchadoEhNulo(): void
    {
        $this->assertNull($this->pedidos()->comId('nada'));
    }
}
```

```php tests/PedidosNaMemoriaTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\{Pedidos, PedidosNaMemoria};

final class PedidosNaMemoriaTest extends ContratoDePedidos
{
    protected function pedidos(): Pedidos
    {
        return new PedidosNaMemoria();
    }
}
```

```php tests/PedidosEmPostgresTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\{Pedidos, PedidosEmPostgres};

final class PedidosEmPostgresTest extends ContratoDePedidos
{
    private static ?\PDO $pdo = null;

    public static function setUpBeforeClass(): void
    {
        self::$pdo = new \PDO($_ENV['BANCO_TESTE'] ?? getenv('BANCO_TESTE'), 'lia', 'laboratorio');
        self::$pdo->exec('CREATE TEMP TABLE pedidos_teste
            (id TEXT PRIMARY KEY, cliente TEXT NOT NULL, centavos INTEGER NOT NULL)');
    }

    protected function setUp(): void
    {
        self::$pdo->beginTransaction();
    }

    protected function tearDown(): void
    {
        self::$pdo->rollBack();
    }

    protected function pedidos(): Pedidos
    {
        return new PedidosEmPostgres(self::$pdo);
    }
}
```

Rodando com `php tests/PedidosEmPostgresTest.php`:

```text saída
......                                                              6 / 6 (100%)

Pedidos Em Postgres (Testes\PedidosEmPostgres)
 ✔ Guarda e devolve
 ✔ Salvar de novo atualiza
 ✔ Nao achado eh nulo

Pedidos Na Memoria (Testes\PedidosNaMemoria)
 ✔ Guarda e devolve
 ✔ Salvar de novo atualiza
 ✔ Nao achado eh nulo

OK (6 tests, 6 assertions)
```

`setUpBeforeClass` conecta uma vez para a classe. `setUp` abre uma transação, e `tearDown` a **desfaz**. O teste grava de verdade, lê de verdade, e no fim não sobrou nada. O seguinte começa limpo.

## Nos frameworks

| | Como começa do zero |
| --- | --- |
| Laravel | `use RefreshDatabase;` na classe de teste |
| Symfony | O pacote `dama/doctrine-test-bundle` |
| Doctrine | Transação no `setUp`, como acima |

Os dois rodam as **migrações** antes. Assim, elas também são testadas.

:::perigo
Confira para qual banco os testes apontam. `RefreshDatabase` **apaga as tabelas**. Um `.env.testing` esquecido, e a loja some. Use outro nome de banco e um usuário que só enxergue ele.
:::

## Quantos escrever

Só para o que tem SQL seu: a consulta com filtro, a regra `UNIQUE`, a soma do relatório. Não teste se o ORM sabe gravar: quem testa isso é quem faz o ORM.

## O que fica

- [ ] Mesmo banco e mesma versão da produção.
- [ ] Cada teste cria os próprios dados.
- [ ] Nenhum teste depende da ordem.
- [ ] O fake e o real passam no mesmo contrato.

> [!nao] Lento?
>
> Seis testes acima rodam em centésimos de segundo. O que demora é criar as tabelas. Crie uma vez e desfaça as transações, e centenas de testes cabem em poucos segundos.

> [!atencao] Lembre assim
>
> Ensaie na garagem, prove no palco, e deixe o cenário como estava.
