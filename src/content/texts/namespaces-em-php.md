> [!definicao]
>
> Um **namespace** (“espaço de nomes”) é o sobrenome de uma classe. Com ele, a sua `Pedido` e a `Pedido` de uma biblioteca convivem no mesmo programa.

> [!analogia] As duas Marias
>
> Na rua há duas Marias. Chamar “Maria!” na calçada faz as duas virarem a cabeça. Com o **sobrenome**, ninguém erra: Maria Souza, Maria Lima. Dentro da casa dos Souza, basta “Maria”: todos sabem qual. O `use` é o combinado: “hoje, quando eu disser Maria, é a Lima”.

```animacao
duas-marias-php
```

## O choque

```php choque.php
<?php
class Pedido {}
class Pedido {}
```

Rodando com `php choque.php`:

```text saída

Fatal error: Cannot redeclare class Pedido (previously declared in /t/php-09/lab/namespaces-em-php/choque.php:2) in /t/php-09/lab/namespaces-em-php/choque.php on line 3
Stack trace:
#0 {main}
```

Em um projeto com cinquenta bibliotecas, isso aconteceria todo dia.

## Com sobrenome

```php src/Loja/Pedido.php
<?php
declare(strict_types=1);

namespace Floricultura\Loja;

final class Pedido
{
    public function quem(): string
    {
        return 'pedido de cliente';
    }
}
```

```php src/Compras/Pedido.php
<?php
declare(strict_types=1);

namespace Floricultura\Compras;

final class Pedido
{
    public function quem(): string
    {
        return 'pedido ao atacadista';
    }
}
```

```php index.php
<?php
declare(strict_types=1);

require 'src/Loja/Pedido.php';
require 'src/Compras/Pedido.php';

use Floricultura\Compras\Pedido as PedidoDeCompra;
use Floricultura\Loja\Pedido;

echo (new Pedido())->quem(), "\n";
echo (new PedidoDeCompra())->quem(), "\n";
echo Pedido::class, "\n";
```

Rodando com `php index.php`:

```text saída
pedido de cliente
pedido ao atacadista
Floricultura\Loja\Pedido
```

- `namespace` é a **primeira** instrução do arquivo, depois do `declare`.
- A barra é invertida: `\`.
- `use` não carrega arquivo. Só diz “quando eu escrever `Pedido`, é aquele”.
- `as` dá outro apelido quando dois nomes iguais aparecem juntos.
- `::class` devolve o nome completo como texto.

## O erro que você vai ver

```php esqueci.php
<?php
declare(strict_types=1);

namespace Floricultura\Loja;

$hoje = new DateTimeImmutable('2027-05-09');
echo $hoje->format('d/m'), "\n";
```

Rodando com `php esqueci.php`:

```text saída
Fatal error: Uncaught Error: Class "Floricultura\Loja\DateTimeImmutable" not found in /projeto/esqueci.php:6
```

O PHP procurou `DateTimeImmutable` **dentro** de `Floricultura\Loja`. As classes do próprio PHP moram na raiz. Duas saídas:

```php
use DateTimeImmutable;

$hoje = new DateTimeImmutable();
$hoje = new \DateTimeImmutable();
```

A barra na frente quer dizer “a partir da raiz”. A primeira forma é a mais comum.

:::nota
Quando a mensagem disser `Class "A\B\C" not found`, leia o nome **inteiro**. Se `A\B` for o namespace do seu arquivo, faltou um `use`.
:::

## Funções são mais tolerantes

`strlen` funciona sem barra: se não acha no namespace, o PHP procura na raiz. Alguns projetos escrevem `\strlen` ou `use function strlen` mesmo assim. É preferência de estilo, com um ganho pequeno de velocidade.

## Importar várias

```php
use Floricultura\Loja\{Carrinho, Item, Pedido};
use function Floricultura\Loja\formatar;
use const Floricultura\Loja\LIMITE;
```

A maioria dos projetos prefere uma por linha: fica mais fácil ver o que mudou.

## Como escolher os nomes

| Parte | Exemplo | Regra |
| --- | --- | --- |
| Primeira | `Floricultura` | O nome do projeto ou da empresa |
| Do meio | `Loja`, `Compras` | O **assunto** |
| Última | `Pedido` | A classe |

Separe por assunto, e não por tipo. `Floricultura\Loja\Pedido` conta mais que `Floricultura\Classes\Pedido`.

## O que fica

- [ ] Todo arquivo de classe tem namespace.
- [ ] Os `use` ficam juntos, em ordem alfabética.
- [ ] Os que não uso, apago: a ferramenta de estilo faz isso.
- [ ] O caminho do arquivo combina com o nome.

> [!nao] O arquivo ainda precisa ser carregado
>
> No exemplo usei dois `require`. Com cem classes, ninguém aguenta. O próximo artigo faz o PHP achar o arquivo pelo nome.

> [!atencao] Lembre assim
>
> Na rua, nome e sobrenome. Dentro de casa, só o nome.
