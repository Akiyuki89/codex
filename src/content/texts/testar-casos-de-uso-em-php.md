> [!definicao]
>
> Testar um **caso de uso** é montá-lo com peças de mentira que funcionam, pedir a ação e olhar o que ficou. Uma peça dessas, com comportamento de verdade e sem banco, chama-se **fake**.

> [!analogia] A cozinha de brinquedo que cozinha
>
> Na escola de gastronomia há uma cozinha pequena, com fogareiro e panelinha. O aluno frita um ovo **de verdade**, só que em pequeno. Não é foto de comida, nem alguém anotando “ele levantou a frigideira”. No fim, prova-se o ovo.

```animacao
cozinha-de-treino-php
```

## A loja em memória

Uma classe só cumpre as cinco portas. Um pedaço dela:

```php
final class EmMemoria implements Avisos, Catalogo, Pedidos, Relogio, Transacao
{
    public array $pedidos = [];
    public array $estoque = ['rosa' => 40, 'lírio' => 2];
    public array $avisados = [];

    public function __construct(public DateTimeImmutable $hora = new DateTimeImmutable('2027-05-05 10:00')) {}

    public function guardar(Pedido $pedido): void
    {
        $this->pedidos[$pedido->numero] = clone $pedido;
    }

    public function tudoOuNada(callable $fazer): mixed
    {
        [$pedidos, $estoque] = [$this->pedidos, $this->estoque];

        try {
            return $fazer();
        } catch (Throwable $e) {
            [$this->pedidos, $this->estoque] = [$pedidos, $estoque];
            throw $e;
        }
    }
}
```

Até a transação funciona: se algo falhar, ela devolve a foto de antes. O `clone` imita o banco: mudar um objeto sem guardar não muda o que está guardado.

## Os testes

```php tests/CancelarPedidoTest.php
<?php

namespace Nino\Testes;

use DateTimeImmutable;
use Nino\Pedido\Aplicacao\{CancelarPedido, FazerPedido, NovoPedido, PedidoNaoEncontrado};
use Nino\Pedido\Dominio\{PedidoRecusado, Situacao};
use PHPUnit\Framework\Attributes\{Test, TestDox};
use PHPUnit\Framework\TestCase;

#[TestDox('Cancelar um pedido')]
final class CancelarPedidoTest extends TestCase
{
    private EmMemoria $loja;
    private CancelarPedido $cancelar;

    protected function setUp(): void
    {
        $this->loja = new EmMemoria(new DateTimeImmutable('2027-05-05 10:00'));
        $this->cancelar = new CancelarPedido($this->loja, $this->loja, $this->loja, $this->loja);

        $fazer = new FazerPedido($this->loja, $this->loja, $this->loja, $this->loja, $this->loja);
        $fazer(new NovoPedido('marta@example.com', new DateTimeImmutable('2027-05-09'), ['rosa' => 12]));
    }

    #[Test, TestDox('as flores voltam ao balde')]
    public function devolveAsFlores(): void
    {
        ($this->cancelar)(42);

        self::assertSame(40, $this->loja->estoque['rosa']);
        self::assertSame(Situacao::Cancelado, $this->loja->pedidos[42]->situacao);
    }

    #[Test, TestDox('na véspera, à noite, ainda dá')]
    public function vespera(): void
    {
        $this->loja->hora = new DateTimeImmutable('2027-05-08 23:59');
        ($this->cancelar)(42);

        self::assertSame(Situacao::Cancelado, $this->loja->pedidos[42]->situacao);
    }

    #[Test, TestDox('no dia da entrega não dá mais, e nada muda')]
    public function noDia(): void
    {
        $this->loja->hora = new DateTimeImmutable('2027-05-09 00:00');

        try {
            ($this->cancelar)(42);
            self::fail('Devia ter recusado.');
        } catch (PedidoRecusado $e) {
            self::assertStringContainsString('No dia da entrega', $e->getMessage());
        }

        self::assertSame(28, $this->loja->estoque['rosa']);
        self::assertSame(Situacao::Aberto, $this->loja->pedidos[42]->situacao);
    }

    #[Test, TestDox('duas vezes não devolve em dobro')]
    public function duasVezes(): void
    {
        ($this->cancelar)(42);

        try {
            ($this->cancelar)(42);
            self::fail('Devia ter recusado.');
        } catch (PedidoRecusado) {
            self::assertSame(40, $this->loja->estoque['rosa']);
        }
    }

    #[Test, TestDox('um pedido que não existe')]
    public function naoExiste(): void
    {
        $this->expectException(PedidoNaoEncontrado::class);

        ($this->cancelar)(99);
    }
}
```

```bash saída
.....                                                               5 / 5 (100%)

Cancelar um pedido
 ✔ as flores voltam ao balde
 ✔ na véspera, à noite, ainda dá
 ✔ no dia da entrega não dá mais, e nada muda
 ✔ duas vezes não devolve em dobro
 ✔ um pedido que não existe

OK (5 tests, 8 assertions)
```

Leia só as linhas com ✔. É o contrato da loja sobre cancelamento, e o Nino consegue conferir.

## Por que não mocks

A versão com mocks diria: “espero que `devolver` seja chamado uma vez, com `rosa` e 12, e depois `guardar`”. Ela confere **como** foi feito. Se você trocar a ordem, ou devolver em duas vezes, o teste quebra e a loja está certa.

E o caso “duas vezes não devolve em dobro”? Com mocks, quem escreve o teste precisa programar a resposta de `comNumero` já cancelado. O teste passa a conferir a imaginação de quem o escreveu. Com a versão em memória, o segundo pedido lê o que o primeiro **deixou**.

Mock ainda tem lugar: “o cartão não pode ser cobrado duas vezes”. Ali, a chamada em si é o que importa.

## O que testar em cada andar

| Andar | Teste | Quantos |
| --- | --- | --- |
| Domínio | Classe solta, sem nada | Muitos |
| Caso de uso | Com a loja em memória | Um por regra e por recusa |
| Adaptador | Contra o banco de verdade | Poucos |
| Tudo junto | Pela web, um caminho feliz | Um ou dois |

O domínio nem precisa de testes próprios se os casos de uso já passam por todas as regras. Dinheiro e datas, que têm contas, merecem os seus.

## Quem garante que a versão em memória é fiel?

Ninguém, ainda. Se ela aceitar algo que o banco recusa, os testes mentem. A solução é passar as duas pelo **mesmo** teste, e é o assunto do próximo artigo.

## O que fica

- [ ] Os testes rodam sem banco e sem framework.
- [ ] Cada recusa tem um teste que confere que **nada** mudou.
- [ ] A hora é escolhida pelo teste.
- [ ] Nenhum teste conta chamadas sem motivo.

> [!nao] Uma classe para as cinco portas não fere a segregação?
>
> As portas continuam separadas. Juntar no teste é comodidade: um objeto só para olhar. Se crescer, divida.

> [!atencao] Lembre assim
>
> Fogareiro pequeno, ovo de verdade.
