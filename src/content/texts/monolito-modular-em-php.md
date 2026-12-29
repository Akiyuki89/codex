> [!definicao]
>
> **Monólito** é um sistema publicado inteiro, como uma coisa só. **Modular** quer dizer que, por dentro, ele é dividido em partes independentes, que só conversam por uma porta combinada.

> [!analogia] O shopping
>
> Um prédio, uma conta de luz, um estacionamento. Dentro, cada loja tem a sua **vitrine**, o seu caixa e o seu estoque nos fundos. O cliente da livraria não entra no depósito da sapataria. E a sapataria pode reformar tudo por trás do balcão sem avisar os vizinhos.

```animacao
shopping-php
```

## A estrutura

```arvore
src/
  Encomendas/
    Encomendas.php          # a porta: a única classe que os outros usam
    EncomendaFeita.php      # evento público
    Interno/                # ninguém de fora entra
      Pedido.php
      TabelaDePedidos.php
  Estoque/
    Estoque.php
    Interno/
      Balde.php
```

## A porta

```php src/Estoque/Estoque.php
<?php

namespace Nino\Estoque;

use Nino\Estoque\Interno\Balde;

/** Tudo que o resto da loja pode pedir ao estoque */
final class Estoque
{
    /** @var array<string, Balde> */
    private array $baldes;

    public function __construct()
    {
        $this->baldes = ['rosa' => new Balde(40), 'lírio' => new Balde(2)];
    }

    /** @return bool falso se não houver o bastante */
    public function separar(string $flor, int $quantidade): bool
    {
        return ($this->baldes[$flor] ?? new Balde(0))->tirar($quantidade);
    }

    public function quantas(string $flor): int
    {
        return $this->baldes[$flor]->quantas ?? 0;
    }
}
```

```php src/Estoque/Interno/Balde.php
<?php

namespace Nino\Estoque\Interno;

/** @internal */
final class Balde
{
    public function __construct(private(set) int $quantas) {}

    public function tirar(int $n): bool
    {
        if ($n > $this->quantas) {
            return false;
        }

        $this->quantas -= $n;

        return true;
    }
}
```

`Estoque` fala com `string`, `int` e `bool`. `Balde` não aparece na assinatura. Se amanhã ele virar uma tabela, um arquivo ou outro sistema, ninguém de fora nota.

```php src/Encomendas/Encomendas.php
<?php

namespace Nino\Encomendas;

use Nino\Estoque\Estoque;

final class Encomendas
{
    private int $ultima = 41;

    public function __construct(private readonly Estoque $estoque) {}

    public function fazer(string $flor, int $quantidade): int
    {
        return $this->estoque->separar($flor, $quantidade)
            ? ++$this->ultima
            : throw new \DomainException("Não há $quantidade de $flor.");
    }
}
```

```php usar.php
<?php

require 'vendor/autoload.php';

$estoque = new Nino\Estoque\Estoque();
$encomendas = new Nino\Encomendas\Encomendas($estoque);

echo 'encomenda ', $encomendas->fazer('rosa', 12), "\n";
echo 'rosas: ', $estoque->quantas('rosa'), "\n";
```

Rodando com `php usar.php`:

```text saída
encomenda 42
rosas: 28
```

## Vigiar a janela

O PHP não tem classe “visível só no módulo”. `@internal` é um aviso, que alguns editores mostram. Quem impede é uma ferramenta. Com o [Deptrac](/conceitos/proteger-camadas-com-deptrac):

```yaml deptrac.yaml
deptrac:
    paths: [./src]
    layers:
        - { name: Estoque, collectors: [{ type: classLike, value: ^Nino\\Estoque\\[^\\]+$ }] }
        - { name: EstoqueInterno, collectors: [{ type: classLike, value: ^Nino\\Estoque\\Interno\\ }] }
        - { name: Encomendas, collectors: [{ type: classLike, value: ^Nino\\Encomendas\\[^\\]+$ }] }
    ruleset:
        Estoque: [EstoqueInterno]
        EstoqueInterno: []
        Encomendas: [Estoque]
```

Alguém faz um atalho:

```php src/Encomendas/Promocao.php
<?php

namespace Nino\Encomendas;

use Nino\Estoque\Interno\Balde;

final class Promocao
{
    public function queimar(Balde $balde): void
    {
        $balde->tirar($balde->quantas);
    }
}
```

```bash saída
$ vendor/bin/deptrac --formatter=github-actions
::error file=src/Encomendas/Promocao.php,line=9::Nino\Encomendas\Promocao must not depend on Nino\Estoque\Interno\Balde (Encomendas on EstoqueInterno)
```

## As tabelas

O mesmo banco, com um **dono** por tabela. Um prefixo ajuda: `estoque_baldes`, `encomendas_pedidos`. No PostgreSQL, um *schema* para cada, com permissões separadas, garante isso de verdade.

As perdas são reais: nada de `JOIN` entre módulos, nem chave estrangeira cruzando a fronteira. Para uma tela que junta tudo, cada módulo entrega a sua parte, ou se monta uma tabela só de leitura.

## Transação entre módulos

Aqui está a grande vantagem sobre microsserviços: o banco é o mesmo, então uma transação **pode** abraçar os dois. Use com parcimônia. Cada uso é um nó a desatar se um dia você separar.

## Nos frameworks

Symfony e Laravel não exigem nada especial: pastas, namespaces e um provedor de serviços por módulo. Pacotes como o `nwidart/laravel-modules` criam a estrutura por comando. A fronteira, porém, continua sendo disciplina mais ferramenta.

## Quando não

Se são dois assuntos e três pessoas, pastas bem nomeadas bastam. E, se os módulos conversam o tempo todo, com vinte métodos na porta de cada um, a linha foi traçada no lugar errado. Junte.

## O que fica

- [ ] Cada módulo tem uma porta com poucos métodos.
- [ ] A integração contínua barra o acesso ao `Interno`.
- [ ] Cada tabela tem um dono.
- [ ] Um módulo pode ser reescrito sem mexer nos outros.

> [!nao] É um passo para microsserviços?
>
> Pode ser, e pode ser o destino. Muitos sistemas grandes ficam assim por anos, felizes. E, se um dia for preciso separar um módulo, a porta já existe.

> [!atencao] Lembre assim
>
> Um prédio, várias lojas. Cada uma com o seu balcão.
