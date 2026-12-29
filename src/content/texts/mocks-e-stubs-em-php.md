> [!definicao]
>
> Um **dublê de teste** é um objeto que ocupa o lugar de outro durante o teste. Serve para não cobrar um cartão de verdade, não mandar e-mail para cliente e não depender da internet.

> [!analogia] O dublê do filme
>
> Na cena da queda, o ator principal não cai: entra o **dublê**. Ele tem a mesma roupa e a mesma altura, e é tudo de que a cena precisa. Há dublê que só fica **parado de costas**, dublê que **dirige de verdade**, e há o fiscal, que anota se a batida aconteceu **uma vez só**. Ninguém contrata os três para a mesma cena.

```animacao
duble-do-filme-php
```

## O que vamos testar

```php src/Fechamento.php
<?php
declare(strict_types=1);

namespace Loja;

interface Cartao
{
    public function cobrar(string $pedido, int $centavos): bool;
}

interface Avisos
{
    public function enviar(string $para, string $texto): void;
}

final readonly class Fechamento
{
    public function __construct(private Cartao $cartao, private Avisos $avisos) {}

    public function fechar(string $pedido, string $email, int $centavos): string
    {
        if (!$this->cartao->cobrar($pedido, $centavos)) {
            return 'recusado';
        }

        $this->avisos->enviar($email, "Pedido $pedido confirmado");

        return 'pago';
    }
}
```

`Fechamento` recebe **interfaces**. Por isso dá para trocar as peças. Se houvesse `new MaquinaDeCartao()` lá dentro, não daria.

## Os três dublês

```php tests/FechamentoTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\Avisos;
use Loja\Cartao;
use Loja\Fechamento;
use PHPUnit\Framework\TestCase;

final class AvisosNaMemoria implements Avisos
{
    /** @var list<string> */
    public array $enviados = [];

    public function enviar(string $para, string $texto): void
    {
        $this->enviados[] = "$para: $texto";
    }
}

final class FechamentoTest extends TestCase
{
    private function cartaoQue(bool $aceita): Cartao
    {
        $cartao = $this->createStub(Cartao::class);
        $cartao->method('cobrar')->willReturn($aceita);

        return $cartao;
    }

    public function testCartaoAceitoAvisaOCliente(): void
    {
        $avisos = new AvisosNaMemoria();

        $r = (new Fechamento($this->cartaoQue(true), $avisos))
            ->fechar('1042', 'marta@example.com', 9000);

        $this->assertSame('pago', $r);
        $this->assertSame(['marta@example.com: Pedido 1042 confirmado'], $avisos->enviados);
    }

    public function testCartaoRecusadoNaoAvisa(): void
    {
        $avisos = new AvisosNaMemoria();

        $r = (new Fechamento($this->cartaoQue(false), $avisos))
            ->fechar('1042', 'marta@example.com', 9000);

        $this->assertSame('recusado', $r);
        $this->assertSame([], $avisos->enviados);
    }

    public function testCobraUmaVezSo(): void
    {
        $cartao = $this->createMock(Cartao::class);
        $cartao->expects($this->once())
            ->method('cobrar')
            ->with('1042', 9000)
            ->willReturn(true);

        (new Fechamento($cartao, new AvisosNaMemoria()))
            ->fechar('1042', 'marta@example.com', 9000);
    }
}
```

Rodando com `php tests/FechamentoTest.php`:

```text saída
...                                                                 3 / 3 (100%)

Fechamento (Testes\Fechamento)
 ✔ Cartao aceito avisa o cliente
 ✔ Cartao recusado nao avisa
 ✔ Cobra uma vez so

OK (3 tests, 7 assertions)
```

| Dublê | No exemplo | A pergunta |
| --- | --- | --- |
| **Stub** | O cartão que sempre aceita | “E se a resposta for esta?” |
| **Fake** | `AvisosNaMemoria` | “O que sobrou lá depois?” |
| **Mock** | O cartão com `once()` | “Foi chamado, e como?” |

O mock tem a conferência **dentro** dele: por isso o terceiro teste não precisa de `assert`.

## O mock reprovando

Faço o fechamento cobrar duas vezes:

```text saída
1) Testes\FechamentoTest::testCobraUmaVezSo
Loja\Cartao::cobrar('1042', 9000): bool was not expected to be called more than once, actually called 2 times.
```

Cobrar duas vezes um cartão é exatamente o tipo de coisa que vale um mock.

## Stub ou mock

Regra prática:

- O teste quer uma **resposta** da peça? Stub.
- O teste quer saber se um **efeito** aconteceu? Fake, e olhe o resultado. Ou mock.

No PHPUnit atual, um `createMock` sem nenhuma expectativa gera um aviso: era para ser `createStub`.

## Classe final

`createStub` não consegue imitar uma classe `final`. É uma boa notícia disfarçada: crie uma **interface** no limite do seu sistema e imite a interface.

Valor simples não precisa de dublê. `new Dinheiro(9000)` é mais curto e mais verdadeiro que qualquer imitação.

:::nota
Você vai encontrar a biblioteca **Mockery** (`Mockery::mock(...)->shouldReceive(...)`), comum em projetos Laravel. A ideia é a mesma, com outra escrita.
:::

## O que fica

- [ ] As peças de fora entram pelo construtor, por interface.
- [ ] Prefiro um fake escrito à mão para o que uso em muitos testes.
- [ ] Mock só para o que não pode acontecer duas vezes, ou de menos.
- [ ] Não imito objeto de valor.

> [!nao] O fake pode mentir
>
> Se a máquina de verdade recusa valor acima de 5 mil e o seu fake aceita, os testes passam e a loja não. Tenha ao menos **um** teste contra a peça real, em ambiente de homologação.

> [!atencao] Lembre assim
>
> Parado de costas, dirigindo ou fiscalizando. Um dublê por cena.
