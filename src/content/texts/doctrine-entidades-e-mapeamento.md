> [!definicao]
>
> Uma **entidade** é uma classe cujos objetos têm **identidade**: o pedido 1042 é ele mesmo, ainda que mude o endereço. O **mapeamento** são as anotações que ligam cada propriedade a uma coluna.

> [!analogia] As etiquetas da mudança
>
> Você vai mudar de casa. Cada caixa leva uma etiqueta: “cozinha, armário de cima”. O **conteúdo** não mudou por causa da etiqueta: panela é panela. A etiqueta é para os carregadores saberem onde pôr, e de onde trazer de volta. Sem ela, tudo termina empilhado na sala.

```animacao
etiquetas-da-mudanca-php
```

## Instalar

```bash
composer require doctrine/orm symfony/cache
```

No Symfony, `composer require symfony/orm-pack` já configura tudo.

## Uma entidade

```php src/Pedido.php
<?php
declare(strict_types=1);

use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'pedidos')]
class Pedido
{
    #[ORM\Id, ORM\GeneratedValue, ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 20)]
    private Situacao $situacao = Situacao::Aberto;

    #[ORM\Column]
    private DateTimeImmutable $criadoEm;

    /** @var Collection<int, Item> */
    #[ORM\OneToMany(targetEntity: Item::class, mappedBy: 'pedido', cascade: ['persist'])]
    private Collection $itens;

    public function __construct(
        #[ORM\Column(length: 120)]
        private string $cliente,
        DateTimeImmutable $agora,
    ) {
        $this->criadoEm = $agora;
        $this->itens = new ArrayCollection();
    }

    public function adicionar(string $flor, int $qtd, int $centavos): void
    {
        if ($this->situacao !== Situacao::Aberto) {
            throw new DomainException('Pedido fechado não recebe itens');
        }
        $this->itens->add(new Item($this, $flor, $qtd, $centavos));
    }

    public function total(): int
    {
        return $this->itens->reduce(fn(int $t, Item $i): int => $t + $i->subtotal(), 0);
    }

    public function numero(): ?int
    {
        return $this->id;
    }

    public function cliente(): string
    {
        return $this->cliente;
    }
}
```

```php src/Item.php
<?php
declare(strict_types=1);

use Doctrine\ORM\Mapping as ORM;

enum Situacao: string
{
    case Aberto = 'aberto';
    case Pago = 'pago';
}

#[ORM\Entity]
#[ORM\Table(name: 'itens')]
class Item
{
    #[ORM\Id, ORM\GeneratedValue, ORM\Column]
    private ?int $id = null;

    public function __construct(
        #[ORM\ManyToOne(inversedBy: 'itens')]
        #[ORM\JoinColumn(nullable: false)]
        private Pedido $pedido,
        #[ORM\Column(length: 60)]
        private string $flor,
        #[ORM\Column]
        private int $quantidade,
        #[ORM\Column]
        private int $centavos,
    ) {}

    public function subtotal(): int
    {
        return $this->quantidade * $this->centavos;
    }
}
```

Tire as etiquetas, e sobra uma classe comum, com construtor e regras. Isso é de propósito: `adicionar` recusa item em pedido fechado, com ou sem banco.

Os tipos do PHP poupam escrita. `int` vira inteiro, `DateTimeImmutable` vira data e hora, o enum vira texto.

## A ligação entre duas

**Quem guarda o número**

```fluxo
Item | ManyToOne: tem a coluna pedido_id
Pedido | OneToMany: só enxerga a lista
```

A coluna fica sempre do lado **muitos**. `mappedBy` e `inversedBy` dizem que as duas etiquetas falam da mesma ligação.

`cascade: ['persist']` quer dizer: ao guardar o pedido, guarde junto os itens novos.

## Ligar o Doctrine

```php gerente.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';
require __DIR__ . '/src/Item.php';
require __DIR__ . '/src/Pedido.php';

use Doctrine\DBAL\DriverManager;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\ORMSetup;

$config = ORMSetup::createAttributeMetadataConfig([__DIR__ . '/src'], isDevMode: true);
$config->enableNativeLazyObjects(true);

return new EntityManager(
    DriverManager::getConnection(['driver' => 'pdo_sqlite', 'memory' => true]),
    $config,
);
```

O **EntityManager** (“gerente de entidades”) é quem guarda e busca.

## O SQL que sai daí

```php tabelas.php
<?php
declare(strict_types=1);

use Doctrine\ORM\Tools\SchemaTool;

$em = require 'gerente.php';

$classes = $em->getMetadataFactory()->getAllMetadata();
foreach ((new SchemaTool($em))->getCreateSchemaSql($classes) as $sql) {
    echo wordwrap($sql, 76, "\n    "), ";\n";
}
```

Rodando com `php tabelas.php`:

```text saída
CREATE TABLE itens (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, flor
    VARCHAR(60) NOT NULL, quantidade INTEGER NOT NULL, centavos INTEGER NOT
    NULL, pedido_id INTEGER NOT NULL, CONSTRAINT FK_CA33BA8E4854653A FOREIGN KEY
    (pedido_id) REFERENCES pedidos (id) NOT DEFERRABLE INITIALLY IMMEDIATE);
CREATE INDEX IDX_CA33BA8E4854653A ON itens (pedido_id);
CREATE TABLE pedidos (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    situacao VARCHAR(20) NOT NULL, criadoEm DATETIME NOT NULL, cliente
    VARCHAR(120) NOT NULL);
```

Ele criou o índice em `pedido_id` por conta própria. Em projeto de verdade, isso vira um arquivo de **migração**, que você lê antes de aplicar.

## Usar

```php usar.php
<?php
declare(strict_types=1);

use Doctrine\ORM\Tools\SchemaTool;

$em = require 'gerente.php';
(new SchemaTool($em))->createSchema($em->getMetadataFactory()->getAllMetadata());

$pedido = new Pedido('Marta', new DateTimeImmutable('2027-05-09'));
$pedido->adicionar('rosa', 12, 550);
$pedido->adicionar('lírio', 2, 1200);

$em->persist($pedido);
$em->flush();
$em->clear();

$lido = $em->find(Pedido::class, 1);
echo $lido->numero(), ' de ', $lido->cliente(), ': ', $lido->total(), "\n";
```

Rodando com `php usar.php`:

```text saída
1 de Marta: 9000
```

`persist` avisa que o objeto é novo. `flush` grava. O próximo artigo abre essa caixa.

## Cuidados

- Não ponha `final` na entidade em versões antigas do Doctrine: ele criava uma classe filha para carregar sob demanda. Com o PHP 8.4 ou mais novo, usa um recurso da própria linguagem.
- Não ponha `readonly` na classe: o gerente precisa preencher o `id`.
- `OneToMany` com cem mil itens carrega cem mil objetos. Para isso, faça uma consulta.

## O que fica

- [ ] A entidade nasce completa pelo construtor.
- [ ] Ela tem **métodos com nome**, e não um `set` para cada coluna.
- [ ] Só mapeio dos dois lados se preciso navegar dos dois lados.
- [ ] Leio o SQL gerado antes de aplicar.

> [!nao] Etiqueta no meu domínio?
>
> Há quem prefira a classe sem nenhuma menção ao banco. O Doctrine permite escrever o mapeamento em arquivos XML separados. Para a maioria dos projetos, o atributo é um preço baixo.

> [!atencao] Lembre assim
>
> A etiqueta é para o carregador. A panela continua panela.
