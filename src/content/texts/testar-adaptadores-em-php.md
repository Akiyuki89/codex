> [!definicao]
>
> Um **teste de contrato** descreve o que se espera de uma porta e é executado contra **cada** classe que a implementa. Se a versão em memória e a do banco passam no mesmo teste, você pode confiar nos testes rápidos.

> [!analogia] O exame de direção
>
> O examinador tem uma lista: baliza, ladeira, placa de pare. Vale para quem aprendeu na autoescola do centro e para quem aprendeu com o tio no sítio. Ele não pergunta **como** você aprendeu. Quem passa pode dirigir o mesmo carro.

```animacao
exame-de-direcao-php
```

## O contrato

```php tests/ContratoDePedidos.php
<?php

namespace Nino\Testes;

use DateTimeImmutable;
use Nino\Pedido\Aplicacao\{PedidoNaoEncontrado, Pedidos};
use Nino\Pedido\Dominio\{Dinheiro, Item, Pedido, Situacao};
use PHPUnit\Framework\Attributes\{Test, TestDox};
use PHPUnit\Framework\TestCase;

abstract class ContratoDePedidos extends TestCase
{
    abstract protected function pedidos(): Pedidos;

    private function pedido(int $numero): Pedido
    {
        return Pedido::guardado(
            $numero,
            'marta@example.com',
            new DateTimeImmutable('2027-05-09'),
            [new Item('lírio', 1, Dinheiro::centavos(1200)), new Item('rosa', 12, Dinheiro::centavos(550))],
            Situacao::Aberto,
        );
    }

    #[Test, TestDox('devolve igual ao que guardou')]
    public function idaEVolta(): void
    {
        $pedidos = $this->pedidos();
        $pedidos->guardar($this->pedido(42));

        self::assertEquals($this->pedido(42), $pedidos->comNumero(42));
    }

    #[Test, TestDox('guardar de novo atualiza, sem repetir itens')]
    public function atualiza(): void
    {
        $pedidos = $this->pedidos();
        $pedidos->guardar($this->pedido(42));

        $pedido = $pedidos->comNumero(42);
        $pedido->cancelar(new DateTimeImmutable('2027-05-01'));
        $pedidos->guardar($pedido);

        self::assertSame(Situacao::Cancelado, $pedidos->comNumero(42)->situacao);
        self::assertCount(2, $pedidos->comNumero(42)->itens);
    }

    #[Test, TestDox('mudar sem guardar não muda nada')]
    public function semGuardar(): void
    {
        $pedidos = $this->pedidos();
        $pedidos->guardar($this->pedido(42));
        $pedidos->comNumero(42)->cancelar(new DateTimeImmutable('2027-05-01'));

        self::assertSame(Situacao::Aberto, $pedidos->comNumero(42)->situacao);
    }

    #[Test, TestDox('avisa quando não existe')]
    public function naoExiste(): void
    {
        $this->expectException(PedidoNaoEncontrado::class);
        $this->pedidos()->comNumero(7);
    }
}
```

`abstract`: o PHPUnit não roda esta classe sozinha. Cada implementação só diz como se constrói:

```php tests/PedidosEmMemoriaTest.php
<?php

namespace Nino\Testes;

use Nino\Pedido\Aplicacao\Pedidos;

final class PedidosEmMemoriaTest extends ContratoDePedidos
{
    protected function pedidos(): Pedidos
    {
        return new EmMemoria();
    }
}
```

```php tests/PedidosPdoTest.php
<?php

namespace Nino\Testes;

use Nino\Pedido\Aplicacao\Pedidos;
use Nino\Pedido\Infra\Banco\PedidosPdo;
use PDO;
use PHPUnit\Framework\Attributes\Group;

#[Group('banco')]
final class PedidosPdoTest extends ContratoDePedidos
{
    private PDO $pdo;

    protected function pedidos(): Pedidos
    {
        $this->pdo = new PDO(getenv('BANCO') ?: 'sqlite::memory:', getenv('BANCO_USUARIO') ?: null, getenv('BANCO_SENHA') ?: null);
        $this->pdo->beginTransaction();
        $this->pdo->exec('CREATE TEMPORARY TABLE pedidos (numero INTEGER PRIMARY KEY, cliente TEXT, entrega TEXT, situacao TEXT)');
        $this->pdo->exec('CREATE TEMPORARY TABLE itens (pedido INTEGER, flor TEXT, quantidade INTEGER, centavos INTEGER, PRIMARY KEY (pedido, flor))');

        return new PedidosPdo($this->pdo);
    }

    protected function tearDown(): void
    {
        $this->pdo->rollBack();
    }
}
```

Tabelas temporárias e `rollBack` no fim: cada teste começa do zero, e nada fica para trás.

```bash saída
$ vendor/bin/phpunit --testdox
........                                                            8 / 8 (100%)

Pedidos Em Memoria (Nino\Testes\PedidosEmMemoria)
 ✔ devolve igual ao que guardou
 ✔ guardar de novo atualiza, sem repetir itens
 ✔ mudar sem guardar não muda nada
 ✔ avisa quando não existe

Pedidos Pdo (Nino\Testes\PedidosPdo)
 ✔ devolve igual ao que guardou
 ✔ guardar de novo atualiza, sem repetir itens
 ✔ mudar sem guardar não muda nada
 ✔ avisa quando não existe

OK (8 tests, 10 assertions)

$ BANCO="pgsql:host=127.0.0.1;dbname=floricultura" vendor/bin/phpunit --group banco
....                                                                4 / 4 (100%)

OK (4 tests, 5 assertions)
```

A mesma classe, contra SQLite e contra um PostgreSQL de verdade. Se a sua loja usa PostgreSQL, é o segundo que vale. O SQLite é mais tolerante com tipos e deixaria passar coisas.

## Um serviço de fora

Não dá para ligar para o serviço de mensagens a cada teste: custa, demora e, às vezes, manda mensagem de verdade. O que se testa é a **tradução**, com respostas gravadas:

```php tests/AvisosPorHttpTest.php
<?php

namespace Nino\Testes;

use DateTimeImmutable;
use Nino\Pedido\Dominio\{Dinheiro, Item, Pedido, Situacao};
use PHPUnit\Framework\Attributes\{Group, Test, TestDox, TestWith};
use PHPUnit\Framework\TestCase;

/** O adaptador, reduzido ao que interessa aqui */
final readonly class AvisosPorHttp
{
    public function __construct(private \Closure $postar) {}

    public function pedidoFeito(Pedido $p): string
    {
        [$codigo, $corpo] = ($this->postar)(['to' => $p->cliente, 'body' => "Pedido {$p->numero}"]);

        return match (true) {
            $codigo === 202 => 'enviado ' . json_decode($corpo)->id,
            $codigo === 429 => 'tentar depois',
            default => 'falhou',
        };
    }
}

#[Group('servicos')]
final class AvisosPorHttpTest extends TestCase
{
    #[Test, TestDox('resposta $codigo: $espera')]
    #[TestWith([202, '{"id":"m-81"}', 'enviado m-81'])]
    #[TestWith([429, '{"error":"slow down"}', 'tentar depois'])]
    #[TestWith([503, '<html>Bad gateway</html>', 'falhou'])]
    public function traduz(int $codigo, string $corpo, string $espera): void
    {
        $enviado = null;
        $avisos = new AvisosPorHttp(function (array $dados) use (&$enviado, $codigo, $corpo): array {
            $enviado = $dados;

            return [$codigo, $corpo];
        });
        $pedido = Pedido::guardado(42, 'marta@example.com', new DateTimeImmutable('2027-05-09'), [new Item('rosa', 1, Dinheiro::centavos(550))], Situacao::Aberto);

        self::assertSame($espera, $avisos->pedidoFeito($pedido));
        self::assertSame(['to' => 'marta@example.com', 'body' => 'Pedido 42'], $enviado);
    }
}
```

```bash saída
...                                                                 3 / 3 (100%)

Avisos Por Http (Nino\Testes\AvisosPorHttp)
 ✔ resposta 202: enviado m-81
 ✔ resposta 429: tentar depois
 ✔ resposta 503: falhou

OK (3 tests, 6 assertions)
```

O terceiro caso é o mais valioso: servidor caído responde HTML, e não JSON. Com o Guzzle ou o HttpClient do Symfony, há clientes de mentira prontos: `MockHandler` e `MockHttpClient`.

Resposta gravada envelhece. Uma vez por dia, rode **um** teste contra o ambiente de testes do fornecedor, fora da suíte principal. É ele que avisa quando eles mudarem um campo.

## Separar os lentos

`#[Group('banco')]` deixa você rodar `phpunit --exclude-group banco` enquanto programa, e tudo antes de enviar.

## O que fica

- [ ] Cada porta importante tem um contrato.
- [ ] O banco do teste é o mesmo da produção.
- [ ] As falhas do serviço de fora também estão gravadas.
- [ ] Os testes não dependem da ordem.

> [!nao] Testar o controlador?
>
> Um teste por rota, de ponta a ponta, costuma bastar: manda um JSON e confere código e corpo. As combinações de regra já foram cobertas nos casos de uso.

> [!atencao] Lembre assim
>
> A mesma prova para todos. Quem passa pega o volante.
