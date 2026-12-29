> [!definicao]
>
> Um **repository**, ou repositório, é a classe que guarda e encontra objetos do seu sistema. Para quem usa, parece uma lista na memória. O SQL, a API ou o arquivo ficam escondidos dentro dela.

> [!analogia] A adega do restaurante
>
> O garçom pede ao responsável: “um tinto leve para o peixe”. Ele não desce ao porão, não sabe se é por ano ou por região, se tem escada. O responsável **sobe com a garrafa**. Mudaram a adega de prédio? O garçom continua pedindo do mesmo jeito.

```animacao
adega-do-restaurante-php
```

## A pergunta, e não a consulta

```php src/Pedidos.php
<?php

interface Pedidos
{
    public function proximoNumero(): int;

    public function guardar(Pedido $pedido): void;

    public function comNumero(int $numero): ?Pedido;

    /** @return list<Pedido> */
    public function atrasadosEm(DateTimeImmutable $dia): array;
}
```

Compare com a versão que se vê muito por aí:

```php
interface RepositoryInterface
{
    public function find($id);
    public function findBy(array $criteria, array $orderBy = [], ?int $limit = null);
    public function create(array $data);
    public function update($id, array $data);
}
```

Esta serve para qualquer coisa, e por isso não ajuda em nada. Quem chama precisa saber os nomes das colunas: `findBy(['entrega_em <' => $hoje, 'status !=' => 'entregue'])`. A regra do que é “atrasado” se espalha pelo sistema. O banco vazou, com uma camada a mais.

## O objeto

```php src/Pedido.php
<?php

final class Pedido
{
    public function __construct(
        public readonly int $numero,
        public readonly string $cliente,
        public readonly DateTimeImmutable $entrega,
        public private(set) bool $entregue = false,
    ) {}

    public function entregar(): void
    {
        $this->entregue = true;
    }

    public function atrasadoEm(DateTimeImmutable $dia): bool
    {
        return ! $this->entregue && $this->entrega < $dia;
    }
}
```

## Duas versões

```php src/PedidosEmMemoria.php
<?php

final class PedidosEmMemoria implements Pedidos
{
    /** @var array<int, Pedido> */
    private array $pedidos = [];

    public function proximoNumero(): int
    {
        return $this->pedidos === [] ? 1 : max(array_keys($this->pedidos)) + 1;
    }

    public function guardar(Pedido $pedido): void
    {
        $this->pedidos[$pedido->numero] = clone $pedido;
    }

    public function comNumero(int $numero): ?Pedido
    {
        return isset($this->pedidos[$numero]) ? clone $this->pedidos[$numero] : null;
    }

    public function atrasadosEm(DateTimeImmutable $dia): array
    {
        $atrasados = array_filter($this->pedidos, fn (Pedido $p): bool => $p->atrasadoEm($dia));

        return array_map(fn (Pedido $p): Pedido => clone $p, array_values($atrasados));
    }
}
```

```php src/PedidosNoBanco.php
<?php

final readonly class PedidosNoBanco implements Pedidos
{
    public function __construct(private PDO $pdo)
    {
        $pdo->exec('CREATE TABLE IF NOT EXISTS pedidos (numero INTEGER PRIMARY KEY, cliente TEXT, entrega TEXT, entregue INTEGER)');
    }

    public function proximoNumero(): int
    {
        return (int) $this->pdo->query('SELECT COALESCE(MAX(numero), 0) + 1 FROM pedidos')->fetchColumn();
    }

    public function guardar(Pedido $p): void
    {
        $this->pdo->prepare('INSERT INTO pedidos VALUES (:n, :c, :e, :f)
            ON CONFLICT (numero) DO UPDATE SET entregue = excluded.entregue')
            ->execute(['n' => $p->numero, 'c' => $p->cliente, 'e' => $p->entrega->format('Y-m-d'), 'f' => (int) $p->entregue]);
    }

    public function comNumero(int $numero): ?Pedido
    {
        return $this->buscar('numero = ?', [$numero])[0] ?? null;
    }

    public function atrasadosEm(DateTimeImmutable $dia): array
    {
        return $this->buscar('entregue = 0 AND entrega < ?', [$dia->format('Y-m-d')]);
    }

    /** @return list<Pedido> */
    private function buscar(string $onde, array $valores): array
    {
        $busca = $this->pdo->prepare("SELECT * FROM pedidos WHERE $onde ORDER BY numero");
        $busca->execute($valores);

        return array_map(fn (array $l): Pedido => new Pedido(
            $l['numero'], $l['cliente'], new DateTimeImmutable($l['entrega']), (bool) $l['entregue'],
        ), $busca->fetchAll(PDO::FETCH_ASSOC));
    }
}
```

O `$onde` de `buscar` só recebe textos escritos **nesta** classe. Os valores vão sempre por fora.

## O mesmo teste para as duas

```php contrato.php
<?php

foreach (['Pedido', 'Pedidos', 'PedidosEmMemoria', 'PedidosNoBanco'] as $classe) {
    require "src/$classe.php";
}

function conferir(Pedidos $pedidos): string
{
    $hoje = new DateTimeImmutable('2027-05-10');
    $pedidos->guardar(new Pedido($pedidos->proximoNumero(), 'Marta', new DateTimeImmutable('2027-05-09')));
    $pedidos->guardar(new Pedido($pedidos->proximoNumero(), 'João', new DateTimeImmutable('2027-05-10')));

    $atrasados = $pedidos->atrasadosEm($hoje);
    assert(count($atrasados) === 1 && $atrasados[0]->cliente === 'Marta');

    $atrasados[0]->entregar();
    assert($pedidos->comNumero(1)?->entregue === false);      // sem guardar, nada muda
    $pedidos->guardar($atrasados[0]);
    assert($pedidos->atrasadosEm($hoje) === []);
    assert($pedidos->comNumero(99) === null);

    return 'ok';
}

foreach ([new PedidosEmMemoria(), new PedidosNoBanco(new PDO('sqlite::memory:'))] as $p) {
    echo str_pad($p::class, 18), conferir($p), "\n";
}
```

Rodando com `php contrato.php`:

```text saída
PedidosEmMemoria  ok
PedidosNoBanco    ok
```

O `clone` na versão em memória é para ela se comportar como o banco: mudar o objeto não muda o que está guardado. Escrevendo este artigo, esqueci o `clone` em `atrasadosEm`, e foi este teste que acusou.

## Um por assunto, e não por tabela

`Pedido` tem itens. Existe `PedidosRepository`, e **não** existe `ItensRepository`: item só vive dentro do pedido, e é guardado com ele.

## E as listas para a tela?

Uma tabela com nome da cliente, total e cidade junta quatro lugares. Montar os objetos inteiros só para isso é desperdício. Faça uma classe de **consulta** à parte, `ListaDePedidos`, que devolve linhas prontas para mostrar, com SQL direto. O repositório fica para carregar o que será **mudado**.

## Com Eloquent, vale?

O modelo já se salva sozinho. Um repositório que só repassa `Pedido::find($id)` não acrescenta nada. Vale se as suas regras vivem em classes que não conhecem o Eloquent.

## O que fica

- [ ] Nenhum método recebe nomes de colunas.
- [ ] O que é “atrasado” está escrito uma vez.
- [ ] As duas versões passam no mesmo teste.
- [ ] As listagens têm consultas próprias.

> [!nao] Quem abre a transação?
>
> Não é o repositório. Ele não sabe se há mais coisas para gravar junto. Quem sabe é o caso de uso.

> [!atencao] Lembre assim
>
> Peça o tinto leve. A escada do porão é com o responsável.
