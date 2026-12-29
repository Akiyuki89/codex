> [!definicao]
>
> No **Active Record**, cada objeto representa uma linha da tabela e tem os métodos para se salvar e se buscar. No **Data Mapper**, o objeto só tem regras de negócio, e **outro** objeto cuida do banco.

> [!analogia] A mochila e o carregador
>
> Em uma trilha, dá para cada um levar a sua **mochila**: você sabe onde está tudo e para quando quiser. Para um passeio de um dia, é o melhor. Em uma expedição de um mês, contrata-se um **carregador**: você anda leve, e ele se vira com a carga. Dá mais trabalho combinar. Contratar carregador para ir à padaria é exagero.

```animacao
mochila-e-carregador-php
```

## Lado a lado

Para ver a ideia sem mágica, escrevi os dois em miniatura.

**Active Record.** O pedido conhece o banco:

```php ativo.php
<?php
declare(strict_types=1);

final class Pedido
{
    public static PDO $pdo;
    public ?int $id = null;
    public string $cliente = '';
    public bool $pago = false;

    public static function find(int $id): ?self
    {
        $c = self::$pdo->prepare('SELECT * FROM pedidos WHERE id = ?');
        $c->execute([$id]);
        if (!$l = $c->fetch()) {
            return null;
        }
        $p = new self();
        [$p->id, $p->cliente, $p->pago] = [$l['id'], $l['cliente'], (bool) $l['pago']];

        return $p;
    }

    public function save(): void
    {
        $c = self::$pdo->prepare('REPLACE INTO pedidos (id, cliente, pago) VALUES (?, ?, ?)');
        $c->execute([$this->id, $this->cliente, (int) $this->pago]);
        $this->id ??= (int) self::$pdo->lastInsertId();
    }
}

Pedido::$pdo = require 'base.php';

$p = new Pedido();
$p->cliente = 'Marta';
$p->save();

$p = Pedido::find(1);
$p->pago = true;
$p->save();

echo Pedido::find(1)->pago ? "pago\n" : "aberto\n";
```

Rodando com `php ativo.php`:

```text saída
pago
```

**Data Mapper.** O pedido só sabe de pedido:

```php mapeador.php
<?php
declare(strict_types=1);

final class Pedido
{
    public function __construct(
        public private(set) ?int $id,
        public private(set) string $cliente,
        public private(set) bool $pago = false,
    ) {}

    public function pagar(): void
    {
        if ($this->pago) {
            throw new DomainException('Já estava pago');
        }
        $this->pago = true;
    }
}

final readonly class MapaDePedidos
{
    public function __construct(private PDO $pdo) {}

    public function buscar(int $id): ?Pedido
    {
        $c = $this->pdo->prepare('SELECT * FROM pedidos WHERE id = ?');
        $c->execute([$id]);
        $l = $c->fetch();

        return $l ? new Pedido($l['id'], $l['cliente'], (bool) $l['pago']) : null;
    }

    public function salvar(Pedido $p): void
    {
        $this->pdo->prepare('REPLACE INTO pedidos (id, cliente, pago) VALUES (?, ?, ?)')
            ->execute([$p->id, $p->cliente, (int) $p->pago]);
    }
}

$mapa = new MapaDePedidos(require 'base.php');
$mapa->salvar(new Pedido(1, 'Marta'));

$p = $mapa->buscar(1);
$p->pagar();
$mapa->salvar($p);

echo $mapa->buscar(1)->pago ? "pago\n" : "aberto\n";
```

Rodando com `php mapeador.php`:

```text saída
pago
```

O resultado é igual. Na primeira, ninguém impede `$p->pago = true` duas vezes, de qualquer lugar. Na segunda, só `pagar()` muda, e ele recusa.

## O que cada um cobra

| | Active Record | Data Mapper |
| --- | --- | --- |
| Primeira tela pronta | Em minutos | Em uma hora |
| O objeto espelha | A tabela | O negócio |
| Testar a regra sem banco | Mais difícil | Fácil |
| Tabela e objeto diferentes | Atrapalha | Natural |
| Quem lê entende | Na hora | Precisa conhecer a peça do meio |
| No PHP | Eloquent | Doctrine |

## Como escolher

```ramos
O que é o sistema?
Cadastros, listas e telas | Active Record
Muitas regras, e elas mudam | Data Mapper
Projeto Laravel | Eloquent, e isole as regras mais difíceis
Projeto Symfony | Doctrine
```

Quase todo sistema tem os dois tipos de parte. Cadastro de cidade é cadastro de cidade. Já o cálculo do seguro, com quarenta exceções, merece classes que não herdam de nada.

## O caminho do meio

No Laravel, dá para manter o Eloquent e pôr a regra difícil em uma classe pura:

```php
$frete = new CalculadoraDeFrete($tabela);
$pedido->frete_centavos = $frete->calcular($pedido->cep, $pedido->peso);
$pedido->save();
```

A calculadora recebe valores e devolve valor. Testa-se sem banco, e o resto continua simples.

:::nota
Brigar com o framework cansa e rende pouco. Doctrine dentro do Laravel é possível, e você perde metade do que faz o Laravel ser rápido.
:::

## O que fica

- [ ] Sei dizer qual dos dois o meu projeto usa.
- [ ] Em Active Record, as mudanças importantes têm **método com nome**, e não atribuição solta.
- [ ] As regras difíceis estão fora do modelo.
- [ ] Não troquei de ORM por moda.

> [!nao] De onde vêm os nomes
>
> Do livro *Patterns of Enterprise Application Architecture*, de Martin Fowler, de 2002. O Ruby on Rails popularizou o primeiro, e o Laravel seguiu o caminho.

> [!atencao] Lembre assim
>
> Mochila para o passeio, carregador para a expedição. Para a padaria, vá de mãos vazias.
