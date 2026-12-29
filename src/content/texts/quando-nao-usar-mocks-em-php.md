> [!definicao]
>
> Um teste **frágil** é o que quebra quando você reorganiza o código sem mudar o resultado. Mocks em excesso são a causa mais comum: eles gravam **como** o trabalho é feito, passo a passo.

> [!analogia] O fiscal da receita
>
> Um jurado prova o bolo e diz se está bom. Outro fica na cozinha com uma prancheta: “bateu os ovos **antes** da farinha? Usou a tigela **azul**?”. Troque a tigela, e ele reprova um bolo perfeito. Queime o bolo na ordem certa, e ele **aprova**. Quem você quer que decida se a cliente vai gostar?

```animacao
fiscal-da-receita-php
```

## O teste que copia o código

```php src/Fechar.php
<?php
declare(strict_types=1);

namespace Loja;

interface Precos
{
    public function de(string $flor): int;
}

final class PrecosNaMemoria implements Precos
{
    /** @param array<string, int> $precos */
    public function __construct(private array $precos) {}

    public function de(string $flor): int
    {
        return $this->precos[$flor] ?? throw new \DomainException("Sem preço: $flor");
    }
}

final readonly class Fechar
{
    public function __construct(private Precos $precos) {}

    /** @param list<string> $flores */
    public function total(array $flores): int
    {
        $total = 0;
        foreach ($flores as $flor) {
            $total += $this->precos->de($flor);
        }

        return $total;
    }
}
```

```php tests/FecharTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Loja\Fechar;
use Loja\Precos;
use Loja\PrecosNaMemoria;
use PHPUnit\Framework\TestCase;

final class FecharTest extends TestCase
{
    public function testComPrancheta(): void
    {
        $precos = $this->createMock(Precos::class);
        $precos->expects($this->exactly(3))->method('de')->willReturn(550);

        $this->assertSame(1650, (new Fechar($precos))->total(['rosa', 'rosa', 'rosa']));
    }

    public function testProvandoOBolo(): void
    {
        $precos = new PrecosNaMemoria(['rosa' => 550]);

        $this->assertSame(1650, (new Fechar($precos))->total(['rosa', 'rosa', 'rosa']));
    }
}
```

Os dois passam. Agora uma **melhoria**: perguntar o preço de cada flor uma vez só.

```php melhor.php
public function total(array $flores): int
{
    $total = 0;
    foreach (array_count_values($flores) as $flor => $quantas) {
        $total += $quantas * $this->precos->de($flor);
    }

    return $total;
}
```

```text saída
Fechar (Testes\Fechar)
 ✘ Com prancheta
   │
   │ Loja\Precos::de() was expected to be invoked 3 times but was invoked once.
```

O total está certo, e mais rápido. O teste da prancheta **reprovou** uma melhoria. Depois da terceira vez, a equipe para de melhorar.

## O perigo maior

O pior caso é o contrário: o teste passa e o sistema está errado.

```php
$repositorio = $this->createMock(Pedidos::class);
$repositorio->expects($this->once())->method('salvar');
```

`salvar` foi chamado. O SQL lá dentro tem uma coluna escrita errada, e nada é gravado. O teste está verde. Ele só provou que uma linha chamou a outra.

## O que imitar

```ramos
A peça é...
De outra empresa: cartão, e-mail, SMS | Imite
O relógio ou o sorteio | Imite
O seu banco de dados | Use um de verdade, em teste de integração
Uma classe sua, sem efeito nenhum | Use a de verdade
Um objeto de valor | Use o de verdade
```

Em uma frase: imite nas **fronteiras** do sistema, e não entre as salas da casa.

## O que os mocks estão dizendo

Se um teste precisa de cinco dublês, a classe tem cinco dependências. Provavelmente faz coisas demais. Separe a **conta** do **efeito**:

| Antes | Depois |
| --- | --- |
| Uma classe busca, calcula, grava e avisa | Uma calcula; outra coordena |
| Cinco mocks | A conta não precisa de nenhum |

A conta, sem dependência, ganha vinte testes de uma linha. A que coordena ganha dois ou três, com banco de verdade.

## O que fica

- [ ] Reorganizei o código por dentro, e nenhum teste quebrou.
- [ ] Não confiro ordem nem quantidade de chamadas, a não ser que **importe** para o cliente.
- [ ] Não imito o que não é meu sem um teste contra o real.
- [ ] Nenhum teste tem mais linhas de preparo que o código testado.

> [!nao] Há quem pense diferente
>
> Uma escola de testes imita todos os vizinhos e testa cada classe isolada. Tem livros bons e gente séria. Na dúvida, siga o resultado: os seus testes ajudam ou atrapalham a mudar?

> [!atencao] Lembre assim
>
> Prove o bolo. A cor da tigela não importa.
