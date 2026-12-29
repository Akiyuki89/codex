> [!definicao]
>
> O **princípio da inversão de dependência**, o D de SOLID, diz que as regras importantes não devem depender de detalhes, como o banco. As duas partes dependem de uma **interface**, e ela pertence à regra.

> [!analogia] O maestro e a partitura
>
> O maestro não vai à casa de um violinista combinar como ele toca. Ele tem a **partitura**: “aqui, um violino, estas notas”. Quem quiser tocar se ajusta a ela. Se o violinista adoecer, vem outro, e o maestro nem muda de página. Imagine o contrário: reescrever a sinfonia cada vez que troca um músico.

```animacao
maestro-e-partitura-php
```

## Grudado

```php
final class FecharPedido
{
    public function __invoke(int $id): void
    {
        $pdo = new PDO('mysql:host=10.0.0.5;dbname=loja', 'nino', '...');
        // ...
        $correio = new SmtpMailer('smtp.example.com', 587);
        $correio->enviar(/* ... */);
    }
}
```

Para testar a regra, você precisa de um MySQL naquele endereço e de um servidor de e-mail. Trocar o serviço de envio é abrir a regra.

## Injetar: receber de fora

```php
public function __construct(private PDO $pdo, private SmtpMailer $correio) {}
```

Já é melhor: quem usa escolhe. Mas a regra ainda **conhece** o PDO e o SMTP. Mudou de MySQL para uma API? Abre-se a regra.

## Inverter: a regra é a dona

```php src/Pedido/Pedido.php
<?php

namespace Nino\Pedido;

final class Pedido
{
    public private(set) bool $fechado = false;

    public function __construct(public readonly int $id, public readonly string $email) {}

    public function fechar(): void
    {
        $this->fechado ? throw new \DomainException('Já estava fechado') : $this->fechado = true;
    }
}
```

```php src/Pedido/Portas.php
<?php

namespace Nino\Pedido;

interface Pedidos
{
    public function achar(int $id): Pedido;

    public function guardar(Pedido $pedido): void;
}

interface Aviso
{
    public function pedidoFechado(Pedido $pedido): void;
}
```

```php src/Pedido/FecharPedido.php
<?php

namespace Nino\Pedido;

final readonly class FecharPedido
{
    public function __construct(private Pedidos $pedidos, private Aviso $aviso) {}

    public function __invoke(int $id): void
    {
        $pedido = $this->pedidos->achar($id);
        $pedido->fechar();

        $this->pedidos->guardar($pedido);
        $this->aviso->pedidoFechado($pedido);
    }
}
```

As interfaces estão na pasta **do pedido**, com palavras do pedido. O método se chama `pedidoFechado`, e não `sendMail`. Quem fala SMTP está do outro lado:

```php src/Correio/AvisoPorEmail.php
<?php

namespace Nino\Correio;

use Nino\Pedido\Aviso;
use Nino\Pedido\Pedido;

final readonly class AvisoPorEmail implements Aviso
{
    public function __construct(private string $servidor) {}

    public function pedidoFechado(Pedido $pedido): void
    {
        echo "[{$this->servidor}] para {$pedido->email}: seu pedido {$pedido->id} está a caminho\n";
    }
}
```

Olhe os `use`: o correio cita o pedido. O pedido **não** cita o correio. A seta virou. Essa é a inversão.

```php prova.php
<?php

require 'src/Pedido/Pedido.php';
require 'src/Pedido/Portas.php';
require 'src/Pedido/FecharPedido.php';
require 'src/Correio/AvisoPorEmail.php';

use Nino\Correio\AvisoPorEmail;
use Nino\Pedido\FecharPedido;
use Nino\Pedido\Pedido;
use Nino\Pedido\Pedidos;

$emMemoria = new class implements Pedidos {
    /** @var array<int, Pedido> */
    private array $pedidos = [];

    public function achar(int $id): Pedido
    {
        return $this->pedidos[$id] ?? throw new DomainException('Pedido não encontrado');
    }

    public function guardar(Pedido $pedido): void
    {
        $this->pedidos[$pedido->id] = $pedido;
    }
};
$emMemoria->guardar(new Pedido(42, 'marta@example.com'));

$fechar = new FecharPedido($emMemoria, new AvisoPorEmail('smtp.example.com'));
$fechar(42);

try {
    $fechar(42);
} catch (DomainException $e) {
    echo $e->getMessage(), "\n";
}
```

Rodando com `php prova.php`:

```text saída
[smtp.example.com] para marta@example.com: seu pedido 42 está a caminho
Já estava fechado

$ grep -r "^use" src
src/Correio/AvisoPorEmail.php:use Nino\Pedido\Aviso;
src/Correio/AvisoPorEmail.php:use Nino\Pedido\Pedido;
```

A regra rodou inteira sem banco. O teste usa o repositório em memória. A produção usa o de verdade.

## Quem monta

Alguém precisa dar `new` em tudo isso. Fica em **um** lugar, na entrada do programa. Pode ser um arquivo com dez linhas de `new`, ou o [contêiner](/conceitos/container-de-servicos) do framework:

```php
$this->app->bind(Aviso::class, AvisoPorEmail::class);
```

O contêiner é uma comodidade. O princípio não precisa dele.

## Três coisas com nomes parecidos

| Nome | É |
| --- | --- |
| Injeção de dependência | A técnica: receber no construtor |
| Contêiner | A ferramenta que monta |
| Inversão de dependência | O **princípio**: para onde a seta aponta |

## O contêiner escondido

Pedir coisas ao contêiner de dentro da regra, `app(Aviso::class)`, desfaz tudo: a dependência continua lá, agora invisível. Construtor, sempre.

## Quando não vale

Você não precisa inverter `DateTimeImmutable`, `array_map` nem o seu objeto `Dinheiro`. Inverta o que **fala com fora** e o que muda por motivos alheios: banco, e-mail, pagamento, relógio, sorteio.

## O que fica

- [ ] A regra não importa nada do framework nem do banco.
- [ ] As interfaces moram com quem as usa.
- [ ] Os métodos usam palavras do negócio.
- [ ] Só a entrada do programa dá `new` em serviços.

> [!nao] Isso já é arquitetura limpa?
>
> É a semente dela. A arquitetura limpa aplica esta mesma seta ao sistema inteiro: tudo aponta para as regras.

> [!atencao] Lembre assim
>
> A partitura é do maestro. O músico se ajusta a ela.
