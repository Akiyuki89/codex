> [!definicao]
>
> Um **teste de arquitetura** não confere resultados. Ele lê o seu código e verifica as **regras de organização**: qual pasta pode usar qual, como se chamam as classes, o que é proibido.

> [!analogia] A cerca do canil
>
> “Pessoal, não deixem o cachorro entrar na horta.” Todos concordam. Na semana seguinte, alguém esquece o portão, e lá se vão as alfaces. O avô então faz uma **cerca**. Não é por desconfiar de ninguém. É que combinado depende de lembrar, e a cerca não esquece.

```animacao
cerca-da-horta-php
```

## As pastas e o combinado

```arvore
src/
  Dominio/  # as regras da loja; não conhece banco nem web
    Pedido.php
    Pedidos.php (interface)
  Banco/  # conhece o domínio
    Conexao.php
    PedidosEmPostgres.php
  Web/  # conhece o domínio
    PedidoController.php
```

```php src/Dominio/Pedido.php
<?php
declare(strict_types=1);

namespace Loja\Dominio;

final readonly class Pedido
{
    public function __construct(public string $id, public int $centavos) {}
}
```

```php src/Dominio/Pedidos.php
<?php
declare(strict_types=1);

namespace Loja\Dominio;

interface Pedidos
{
    public function salvar(Pedido $pedido): void;
}
```

```php src/Banco/Conexao.php
<?php
declare(strict_types=1);

namespace Loja\Banco;

final readonly class Conexao
{
    public function __construct(public \PDO $pdo) {}
}
```

```php src/Banco/PedidosEmPostgres.php
<?php
declare(strict_types=1);

namespace Loja\Banco;

use Loja\Dominio\Pedido;
use Loja\Dominio\Pedidos;

final readonly class PedidosEmPostgres implements Pedidos
{
    public function __construct(private Conexao $conexao) {}

    public function salvar(Pedido $pedido): void
    {
        $this->conexao->pdo->prepare('INSERT INTO pedidos VALUES (?, ?)')
            ->execute([$pedido->id, $pedido->centavos]);
    }
}
```

```php src/Web/PedidoController.php
<?php
declare(strict_types=1);

namespace Loja\Web;

use Loja\Dominio\Pedido;
use Loja\Dominio\Pedidos;

final readonly class PedidoController
{
    public function __construct(private Pedidos $pedidos) {}

    public function criar(string $id, int $centavos): void
    {
        $this->pedidos->salvar(new Pedido($id, $centavos));
    }
}
```

## As regras, com o Pest

```php tests/ArquiteturaTest.php
<?php
declare(strict_types=1);

arch('o domínio não conhece banco nem web')
    ->expect('Loja\Dominio')
    ->not->toUse(['Loja\Banco', 'Loja\Web']);

arch('a web não fala direto com o banco')
    ->expect('Loja\Web')
    ->not->toUse('Loja\Banco');

arch('controllers terminam em Controller')
    ->expect('Loja\Web')
    ->toHaveSuffix('Controller');

arch('todo arquivo usa tipos estritos')
    ->expect('Loja')
    ->toUseStrictTypes();

arch('nada de depuração esquecida')
    ->expect(['var_dump', 'dd', 'print_r'])
    ->not->toBeUsed();
```

Rodando com `php tests/ArquiteturaTest.php`:

```text saída
   PASS  Tests\ArquiteturaTest
  ✓ o domínio não conhece banco nem web
  ✓ a web não fala direto com o banco
  ✓ controllers terminam em Controller
  ✓ todo arquivo usa tipos estritos
  ✓ nada de depuração esquecida

  Tests:    5 passed (9 assertions)
```

## Alguém fura a cerca

Com pressa, uma pessoa usa a conexão dentro do domínio:

```php src/Dominio/Estoque.php
<?php
declare(strict_types=1);

namespace Loja\Dominio;

use Loja\Banco\Conexao;

final readonly class Estoque
{
    public function __construct(private Conexao $conexao) {}

    public function restam(string $flor): int
    {
        $c = $this->conexao->pdo->prepare('SELECT qtd FROM estoque WHERE flor = ?');
        $c->execute([$flor]);

        return (int) $c->fetchColumn();
    }
}
```

Rodando com `php src/Dominio/Estoque.php`:

```text saída
   FAIL  Tests\ArquiteturaTest
  ⨯ o domínio não conhece banco nem web
   FAILED  Tests\ArquiteturaTest > o domínio não conhece banco nem web
  Expecting 'Loja\Dominio' not to use 'Loja\Banco'.

  Tests:    1 failed (3 assertions)
```

Diz a regra, o arquivo e a linha. A conversa sai da revisão de código, onde alguém teria de notar, e vai para o robô.

:::cuidado
Testei com um `PDO` direto no domínio, e a regra `->not->toUse('PDO')` **passou**. O Pest ignora as classes que já vêm no PHP. Por isso a conexão daqui é uma classe nossa. Para barrar as nativas, use uma regra do PHPStan.
:::

O conserto: uma **interface** `Estoque` no domínio, e a consulta na pasta `Banco`.

## Sem o Pest

O **Deptrac** faz só isto e funciona em qualquer projeto. Você descreve as camadas em um arquivo:

```yaml deptrac.yaml
deptrac:
  paths: [./src]
  layers:
    - name: Dominio
      collectors: [{ type: directory, value: src/Dominio/.* }]
    - name: Banco
      collectors: [{ type: directory, value: src/Banco/.* }]
    - name: Web
      collectors: [{ type: directory, value: src/Web/.* }]
  ruleset:
    Dominio: ~
    Banco: [Dominio]
    Web: [Dominio]
```

O `~` quer dizer “ninguém”. O domínio não usa nenhuma das outras.

## Em um sistema que já existe

A regra nova acusa duzentos lugares. Não conserte tudo. **Anote** os que já existem e barre os novos: o Deptrac tem um arquivo de base para isso, e o Pest tem `->ignoring(...)`. A lista só pode diminuir.

## Regras que valem

- [ ] O domínio não usa framework, banco nem web.
- [ ] A web não usa o banco direto.
- [ ] Um módulo não mexe por dentro de outro.
- [ ] Funções de depuração não vão para a produção.

Regras sobre gosto, como tamanho do nome, irritam e não protegem nada. Deixe a forma para o formatador.

> [!nao] Também é documentação
>
> Quem chega ao projeto abre `ArquiteturaTest.php` e lê, em cinco frases, como a casa é dividida. E essas frases nunca ficam desatualizadas: se ficassem, o teste falharia.

> [!atencao] Lembre assim
>
> O combinado depende de lembrar. A cerca, não.
