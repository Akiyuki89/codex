> [!definicao]
>
> Uma prática com começo, meio e fim: acrescentar uma função à loja deste módulo. O interessante é a **ordem**: o banco e a tela, por onde quase todos começam, ficam para o final.

> [!analogia] A receita nova no restaurante
>
> O chef não começa imprimindo o cardápio nem comprando pratos. Ele acerta o **sabor** em uma panela pequena. Depois ensina a cozinha, depois compra em quantidade, e só então o garçom fica sabendo. Se o sabor não prestar, só uma panela foi perdida.

```animacao
receita-nova-php
```

## O pedido do Nino

“A Marta ligou: a mãe viaja, e ela quer a entrega em outro dia. Pode, mas **uma vez só**. E tem de ser antes do dia da entrega. O dia novo, só a partir de amanhã, como sempre.”

Pare aqui e tente. As classes do ponto de partida estão nos artigos deste módulo.

## 1. As regras viram testes

```php tests/RemarcarEntregaTest.php
<?php

namespace Nino\Testes;

use DateTimeImmutable;
use Nino\Pedido\Aplicacao\{FazerPedido, NovoPedido, RemarcarEntrega};
use Nino\Pedido\Dominio\PedidoRecusado;
use PHPUnit\Framework\Attributes\{Test, TestDox, TestWith};
use PHPUnit\Framework\TestCase;

#[TestDox('Remarcar a entrega')]
final class RemarcarEntregaTest extends TestCase
{
    private EmMemoria $loja;
    private RemarcarEntrega $remarcar;

    protected function setUp(): void
    {
        $this->loja = new EmMemoria(new DateTimeImmutable('2027-05-05 10:00'));
        $this->remarcar = new RemarcarEntrega($this->loja, $this->loja, $this->loja);

        $fazer = new FazerPedido($this->loja, $this->loja, $this->loja, $this->loja, $this->loja);
        $fazer(new NovoPedido('marta@example.com', new DateTimeImmutable('2027-05-09'), ['rosa' => 12]));
    }

    #[Test, TestDox('muda o dia')]
    public function muda(): void
    {
        ($this->remarcar)(42, new DateTimeImmutable('2027-05-12'));

        self::assertSame('12/05', $this->loja->pedidos[42]->entrega->format('d/m'));
    }

    #[Test, TestDox('uma vez só')]
    public function umaVez(): void
    {
        ($this->remarcar)(42, new DateTimeImmutable('2027-05-12'));

        $this->expectExceptionObject(new PedidoRecusado('A entrega já foi remarcada uma vez.'));
        ($this->remarcar)(42, new DateTimeImmutable('2027-05-13'));
    }

    #[Test, TestDox('às $hora, para $dia: não')]
    #[TestWith(['2027-05-09 08:00', '2027-05-12'])]
    #[TestWith(['2027-05-05 10:00', '2027-05-05'])]
    public function recusa(string $hora, string $dia): void
    {
        $this->loja->hora = new DateTimeImmutable($hora);

        try {
            ($this->remarcar)(42, new DateTimeImmutable($dia));
            self::fail('Devia ter recusado.');
        } catch (PedidoRecusado) {
            self::assertSame('09/05', $this->loja->pedidos[42]->entrega->format('d/m'));
        }
    }
}
```

## 2. O domínio

`entrega` deixa de ser `readonly`, e aparece uma informação nova, `remarcado`:

```php
public function remarcar(DateTimeImmutable $dia, DateTimeImmutable $agora): void
{
    if ($this->situacao !== Situacao::Aberto) {
        throw new PedidoRecusado("O pedido {$this->numero} já está {$this->situacao->value}.");
    }

    if ($this->remarcado) {
        throw new PedidoRecusado('A entrega já foi remarcada uma vez.');
    }

    if ($agora >= $this->entrega->modify('midnight') || $dia < $agora->modify('tomorrow')) {
        throw new PedidoRecusado('Remarque até a véspera, para amanhã em diante.');
    }

    $this->entrega = $dia;
    $this->remarcado = true;
}
```

`guardado()` ganha um `bool $remarcado = false` no fim, para quem lê do banco.

## 3. O caso de uso

```php src/Pedido/Aplicacao/RemarcarEntrega.php
<?php

namespace Nino\Pedido\Aplicacao;

final readonly class RemarcarEntrega
{
    public function __construct(
        private Pedidos $pedidos,
        private Transacao $transacao,
        private Relogio $relogio,
    ) {}

    public function __invoke(int $numero, \DateTimeImmutable $dia): void
    {
        $this->transacao->tudoOuNada(function () use ($numero, $dia): void {
            $pedido = $this->pedidos->comNumero($numero);
            $pedido->remarcar($dia, $this->relogio->agora());
            $this->pedidos->guardar($pedido);
        });
    }
}
```

```bash saída
....                                                                4 / 4 (100%)

Remarcar a entrega
 ✔ muda o dia
 ✔ uma vez só
 ✔ às 2027-05-09 08:00, para 2027-05-12: não
 ✔ às 2027-05-05 10:00, para 2027-05-05: não

OK (4 tests, 6 assertions)
```

A função está **pronta**, e ainda não existe coluna nem rota. O Nino já pode ler as frases e discordar.

## 4. O banco

Uma coluna, com valor padrão para os pedidos antigos:

```sql
ALTER TABLE pedidos ADD COLUMN remarcado INTEGER NOT NULL DEFAULT 0;
```

E o adaptador passa a gravar e ler os dois campos. Aqui mora uma armadilha: o `ON CONFLICT` de `PedidosPdo` só atualizava `situacao`. Sem acrescentar `entrega`, o caso de uso terminaria sem erro, e o dia no banco seria o **antigo**. O teste em memória não pega isso. O de contrato, sim:

```php tests/PedidosPdoTest.php
<?php

namespace Nino\Testes;

use DateTimeImmutable;
use Nino\Pedido\Dominio\{Dinheiro, Item, Pedido, Situacao};
use Nino\Pedido\Infra\Banco\PedidosPdo;
use PHPUnit\Framework\Attributes\{Test, TestDox};
use PHPUnit\Framework\TestCase;

#[TestDox('Pedidos no banco')]
final class PedidosPdoTest extends TestCase
{
    #[Test, TestDox('guarda o dia novo e a marca de remarcado')]
    public function remarcado(): void
    {
        putenv('BANCO=sqlite::memory:');
        $pedidos = new PedidosPdo(require __DIR__ . '/../config/banco.php');
        $pedidos->guardar(Pedido::guardado(42, 'marta@example.com', new DateTimeImmutable('2027-05-09'), [new Item('rosa', 1, Dinheiro::centavos(550))], Situacao::Aberto));

        $pedido = $pedidos->comNumero(42);
        $pedido->remarcar(new DateTimeImmutable('2027-05-12'), new DateTimeImmutable('2027-05-05'));
        $pedidos->guardar($pedido);

        self::assertEquals($pedido, $pedidos->comNumero(42));
    }
}
```

```bash saída
.                                                                   1 / 1 (100%)

Pedidos no banco
 ✔ guarda o dia novo e a marca de remarcado

OK (1 test, 1 assertion)
```

## 5. A web

```php public/index.php
<?php

require __DIR__ . '/../vendor/autoload.php';

use Nino\Pedido\Aplicacao\{FazerPedido, NovoPedido, RemarcarEntrega};

$pecas = require __DIR__ . '/../config/montar.php';
$corpo = json_decode(file_get_contents('php://input'), true) ?? [];

try {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $feito = $pecas[FazerPedido::class](new NovoPedido($corpo['cliente'], new DateTimeImmutable($corpo['entrega']), $corpo['flores']));
        [$codigo, $resposta] = [201, ['numero' => $feito->numero]];
    } else {
        $pecas[RemarcarEntrega::class]((int) basename($_SERVER['REQUEST_URI']), new DateTimeImmutable($corpo['entrega']));
        [$codigo, $resposta] = [200, ['entrega' => $corpo['entrega']]];
    }
} catch (DomainException $e) {
    [$codigo, $resposta] = [409, ['erro' => $e->getMessage()]];
}

http_response_code($codigo);
echo json_encode($resposta, JSON_UNESCAPED_UNICODE), "\n";
```

```bash visitas.sh
q() { echo "$ $1 $2 $3"; curl -s -w '%{http_code}\n\n' -X "$1" "$U$2" -d "$3"; }
dia() { date -d "+$1 days" +%F; }
q POST /pedidos "{\"cliente\":\"marta@example.com\",\"entrega\":\"$(dia 4)\",\"flores\":{\"rosa\":12}}"
q PATCH /pedidos/42 "{\"entrega\":\"$(dia 7)\"}"
q PATCH /pedidos/42 "{\"entrega\":\"$(dia 8)\"}"
```

```bash saída
$ POST /pedidos {"cliente":"marta@example.com","entrega":"2027-01-02","flores":{"rosa":12}}
{"numero":42}
201

$ PATCH /pedidos/42 {"entrega":"2027-01-05"}
{"entrega":"2027-01-05"}
200

$ PATCH /pedidos/42 {"entrega":"2027-01-06"}
{"erro":"A entrega já foi remarcada uma vez."}
409
```

## A conta

```bash saída
$ git diff --stat --cached
 config/banco.php                         |  2 +-
 config/montar.php                        |  2 +
 src/Pedido/Aplicacao/RemarcarEntrega.php | 21 +++++++++
 src/Pedido/Dominio/Pedido.php            | 25 +++++++++--
 src/Pedido/Infra/Banco/PedidosPdo.php    |  7 +--
 tests/PedidosPdoTest.php                 | 27 +++++++++++
 tests/RemarcarEntregaTest.php            | 57 ++++++++++++++++++++++++
 7 files changed, 134 insertions(+), 7 deletions(-)
```

Dois arquivos carregam a **regra**: `Pedido.php` e o teste. Os outros são canos, e nenhum tem `if`. `FazerPedido` e `CancelarPedido` não foram tocados.

## Para continuar

- [ ] Cobre R$ 5 pela remarcação de quem não é vip. Onde entra a regra?
- [ ] Avise a cliente do dia novo. A porta `Avisos` precisa mudar?
- [ ] Faça o comando de terminal `php bin/remarcar.php 42 2027-05-12`.
- [ ] Rode o Deptrac no resultado.
- [ ] Refaça a etapa web dentro do Laravel ou do Symfony. Quantas linhas de `src/` mudaram?

## O que fica

- [ ] Escrevi as regras em português antes do código.
- [ ] A regra ficou pronta antes da coluna existir.
- [ ] O teste do banco pegou o que o da memória não pega.
- [ ] Sei dizer por que cada arquivo mudou.

> [!nao] E se o Nino mudar de ideia para “duas vezes”?
>
> `bool $remarcado` vira `int $remarcacoes`. Muda o domínio, uma coluna e um teste. Se você tivesse deixado um `int` “por via das dúvidas”, teria acertado por sorte. A mudança é barata, então espere por ela.

> [!atencao] Lembre assim
>
> Acerte o sabor na panela pequena. O cardápio é por último.
