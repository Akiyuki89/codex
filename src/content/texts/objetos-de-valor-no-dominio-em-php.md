> [!definicao]
>
> **Objeto de valor** é um objeto pequeno, imutável, definido só pelo que contém. Duas notas de R$ 10 valem o mesmo, e ninguém pergunta qual é qual. No domínio, ele substitui os tipos soltos: em vez de `int $centavos`, `Dinheiro $preco`.

> [!analogia] A nota e o RG
>
> Emprestei dez reais ao João. Ele devolve outra nota de dez, e estamos quites: é **valor**. Emprestei o meu RG. Se ele devolver o RG de outra pessoa, com o mesmo tamanho e a mesma cor, não serve: é **identidade**. O pedido é o RG, e o preço é a nota.

```animacao
nota-e-rg-php
```

## Por que não um `int`?

A sintaxe já apareceu no artigo sobre [objetos de valor](/conceitos/objetos-de-valor-em-php). Aqui, a pergunta é o que ele faz pela arquitetura:

```php
$catalogo->separar('rosa', 550, 12);
```

Doze rosas a 550, ou 550 rosas a 12? Os dois são `int`, e o PHP aceita qualquer ordem. Com `Dinheiro`, a troca vira erro na hora.

```php src/Pedido/Dominio/Dinheiro.php
<?php

namespace Nino\Pedido\Dominio;

final readonly class Dinheiro
{
    private function __construct(public int $centavos)
    {
        if ($centavos < 0) {
            throw new PedidoRecusado('Dinheiro não pode ser negativo.');
        }
    }

    public static function centavos(int $centavos): self
    {
        return new self($centavos);
    }

    public function mais(self $outro): self
    {
        return new self($this->centavos + $outro->centavos);
    }

    public function vezes(int $quantidade): self
    {
        return new self($this->centavos * $quantidade);
    }
}
```

Repare no que **não** existe: não há como multiplicar dinheiro por dinheiro, nem somar dinheiro com quantidade. A classe só oferece as contas que fazem sentido na loja.

## Um valor feito de outros

```php src/Pedido/Dominio/Item.php
<?php

namespace Nino\Pedido\Dominio;

final readonly class Item
{
    public function __construct(public string $flor, public int $quantidade, public Dinheiro $preco)
    {
        if ($quantidade < 1) {
            throw new PedidoRecusado("Quantas unidades de $flor?");
        }
    }

    public function subtotal(): Dinheiro
    {
        return $this->preco->vezes($this->quantidade);
    }
}
```

```php usar.php
<?php

require 'vendor/autoload.php';

use Nino\Pedido\Dominio\{Dinheiro, Item};

$rosas = new Item('rosa', 12, Dinheiro::centavos(550));
echo $rosas->subtotal()->centavos, "\n";

var_dump(Dinheiro::centavos(550) == Dinheiro::centavos(550));
var_dump(Dinheiro::centavos(550) === Dinheiro::centavos(550));

try {
    new Item('rosa', 550, 12);
} catch (TypeError $e) {
    echo strtok($e->getMessage(), ','), "\n";
}

try {
    new Item('lírio', 0, Dinheiro::centavos(1200));
} catch (DomainException $e) {
    echo $e->getMessage(), "\n";
}
```

Rodando com `php usar.php`:

```text saída
6600
bool(true)
bool(false)
Nino\Pedido\Dominio\Item::__construct(): Argument #3 ($preco) must be of type Nino\Pedido\Dominio\Dinheiro
Quantas unidades de lírio?
```

`==` compara o conteúdo, e é o que se quer. `===` pergunta se é o mesmo objeto na memória.

## O preço fica no item

`Item` guarda o preço **do dia da compra**. Se a rosa subir amanhã, o pedido da Marta não muda. É uma regra do negócio, e ela aparece no desenho da classe. Quem buscasse o preço na tabela de flores na hora de mostrar daria um susto na cliente.

## No banco

O objeto de valor não vira tabela. Vira coluna:

| No domínio | No banco |
| --- | --- |
| `Dinheiro $preco` | `centavos INTEGER` |
| `Situacao::Aberto` | `situacao TEXT`, com `'aberto'` |
| `Endereco $entrega` | `rua`, `numero`, `bairro`, na tabela do pedido |

Quem traduz é o adaptador do banco. No Doctrine, há `#[ORM\Embeddable]`. No Eloquent, um `cast`.

## Quais criar?

Comece pelo que tem **regra** ou **conta**: dinheiro, período, CPF, endereço. `NomeDaCliente`, que só embrulha uma string sem regra nenhuma, ainda não merece uma classe.

O sinal de que falta um: a mesma validação escrita em dois lugares, ou uma função com três `string` seguidas.

## O que fica

- [ ] Dinheiro tem um tipo próprio em todo o domínio.
- [ ] A regra do valor está no construtor dele, uma vez.
- [ ] O tipo impede a troca de argumentos.
- [ ] Não criei classe para cada string.

> [!nao] E a moeda?
>
> Se a loja só vende em reais, `Dinheiro` em centavos basta. No dia em que entrar o dólar, a moeda vira um campo, e `mais()` recusa somar moedas diferentes. O lugar da mudança já existe.

> [!atencao] Lembre assim
>
> Devolva qualquer nota de dez. Mas o meu RG.
