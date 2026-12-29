> [!definicao]
>
> O **Doctrine** liga classes a tabelas. O Symfony o traz integrado: comandos para criar entidades e migrações, repositórios que chegam prontos no construtor e entidades que aparecem direto no controlador.

> [!analogia] O cartório com arquivista
>
> Você leva a certidão ao arquivista. Ele a guarda na estante certa, dá baixa e sabe achar de novo. Você **não entra** na sala dos arquivos. E, em vez de pedir “corredor 4, gaveta 12, papéis de maio”, você diz: “as certidões vencidas”. Ele sabe o que isso quer dizer.

```animacao
cartorio-com-arquivista-php
```

## A entidade

`php bin/console make:entity` pergunta os campos e escreve a classe. Este é o resultado, depois de arrumado à mão:

```php src/Entity/Flor.php
<?php

namespace App\Entity;

use App\Repository\FlorRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: FlorRepository::class)]
#[ORM\Table(name: 'flores')]
class Flor
{
    #[ORM\Id, ORM\GeneratedValue, ORM\Column]
    private ?int $id = null;

    public function __construct(
        #[ORM\Column(length: 60, unique: true)]
        private string $nome,

        #[ORM\Column]
        private int $centavos,

        #[ORM\Column]
        private int $estoque = 0,

        #[ORM\Column(type: Types::DATE_IMMUTABLE, nullable: true)]
        private ?\DateTimeImmutable $venceEm = null,
    ) {}

    public function id(): ?int
    {
        return $this->id;
    }

    public function nome(): string
    {
        return $this->nome;
    }

    public function centavos(): int
    {
        return $this->centavos;
    }

    public function baixar(int $quantidade): void
    {
        if ($quantidade > $this->estoque) {
            throw new \DomainException("Só há {$this->estoque} de {$this->nome}.");
        }

        $this->estoque -= $quantidade;
    }
}
```

O gerador cria um `get` e um `set` para tudo. Apague os `set` que não fazem sentido: ninguém “põe” o estoque em 3. Baixa-se.

## O repositório

```php src/Repository/FlorRepository.php
<?php

namespace App\Repository;

use App\Entity\Flor;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<Flor> */
final class FlorRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Flor::class);
    }

    /** @return list<Flor> */
    public function quaseVencendo(\DateTimeImmutable $ate): array
    {
        return $this->createQueryBuilder('f')
            ->where('f.venceEm <= :ate')
            ->andWhere('f.estoque > 0')
            ->setParameter('ate', $ate)
            ->orderBy('f.venceEm')
            ->getQuery()
            ->getResult();
    }
}
```

`quaseVencendo` é uma pergunta do Nino. O controlador não sabe que existe uma coluna `vence_em`.

A consulta fala de **classes e propriedades**, `f.venceEm`, e não de tabelas e colunas.

## A migração

```bash saída
$ php bin/console make:migration
 created: src/Migrations/Version2026….php

$ grep addSql src/Migrations/*.php
$this->addSql('CREATE TABLE flores (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, nome VARCHAR(60) 
NOT NULL, centavos INTEGER NOT NULL, estoque INTEGER NOT NULL, vence_em DATE DEFAULT NULL)');
$this->addSql('CREATE UNIQUE INDEX UNIQ_D61B33A754BD530C ON flores (nome)');

$ php bin/console doctrine:migrations:migrate
[OK] Successfully migrated to version: App\Migrations\Version2026…
```

O Doctrine comparou as classes com o banco e escreveu a **diferença**. Leia sempre antes de rodar: se você renomeou uma propriedade, ele vê uma coluna que sumiu e outra que nasceu, e os dados se perdem.

## Usar

```php src/Controller/FlorController.php
<?php

namespace App\Controller;

use App\Entity\Flor;
use App\Repository\FlorRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

final class FlorController extends AbstractController
{
    #[Route('/semear', methods: ['POST'])]
    public function semear(EntityManagerInterface $em): JsonResponse
    {
        $em->persist(new Flor('rosa', 550, 40, new \DateTimeImmutable('+2 days')));
        $em->persist(new Flor('cravo', 400, 10, new \DateTimeImmutable('+20 days')));
        $em->flush();

        return $this->json(['ok' => true], 201);
    }

    #[Route('/vencendo', methods: ['GET'])]
    public function vencendo(FlorRepository $flores): JsonResponse
    {
        $lista = $flores->quaseVencendo(new \DateTimeImmutable('+3 days'));

        return $this->json(array_map(fn (Flor $f): string => $f->nome(), $lista));
    }

    #[Route('/flores/{id}/vender/{quantas}', methods: ['POST'])]
    public function vender(Flor $flor, int $quantas, EntityManagerInterface $em): JsonResponse
    {
        $flor->baixar($quantas);
        $em->flush();

        return $this->json(['vendidas' => $quantas]);
    }
}
```

```bash saída
$ curl -X POST /semear
{"ok":true}  201
$ curl /vencendo
["rosa"]  200
$ curl -X POST /flores/1/vender/12
{"vendidas":12}  200
$ curl -X POST /flores/99/vender/1
  404
```

No `vender`, a entidade veio pronta pelo `{id}`. Não houve `persist`: o Doctrine já a conhece, e o `flush` grava o que mudou. Por quê, está em [unidade de trabalho](/conceitos/doctrine-unit-of-work).

## O que lembrar

- A **consulta repetida** acontece aqui também. Em uma lista com relação, `->addSelect('c')->join('p.cliente', 'c')`. A barra de depuração mostra quantas foram.
- Para um relatório, peça só os números com `select(...)` e `getArrayResult()`, ou use SQL. Criar dez mil objetos para somar é desperdício.
- `doctrine:schema:update --force` é só para brincar em casa. Na produção, migração.
- `doctrine:schema:validate` no CI avisa quando classe e banco não combinam.

## O que fica

- [ ] As consultas têm nome de negócio.
- [ ] Li cada migração antes de rodar.
- [ ] A entidade não tem `set` sem sentido.
- [ ] Olho a barra de depuração nas telas de lista.

> [!nao] `EntityManager is closed`
>
> Um erro do banco no `flush` fecha o gerente. Ele não volta a funcionar naquela requisição. Trate o erro fora ou peça um novo com `resetManager()`.

> [!atencao] Lembre assim
>
> Você não entra na sala dos arquivos. Diz “as vencidas”, e o arquivista sabe.
