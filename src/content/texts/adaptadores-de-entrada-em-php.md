> [!definicao]
>
> Um **adaptador de entrada** é o código que recebe um pedido do mundo, em qualquer formato, e o entrega ao caso de uso. O controlador web é o mais conhecido. Um comando de terminal e um trabalhador de fila são outros dois.

> [!analogia] O pedido por três balcões
>
> Na pizzaria, dá para pedir no balcão, por telefone ou pelo aplicativo. Cada atendente fala do seu jeito, e **todos** escrevem a mesma ficha para a cozinha. O pizzaiolo não sabe de onde ela veio. Abrir um quarto canal é contratar um atendente, e não outra cozinha.

```animacao
tres-balcoes-da-pizzaria-php
```

## Pela web

```php src/Pedido/Infra/Web/FazerPedidoPelaWeb.php
<?php

namespace Nino\Pedido\Infra\Web;

use DateTimeImmutable;
use Nino\Pedido\Aplicacao\FazerPedido;
use Nino\Pedido\Aplicacao\NovoPedido;

final readonly class FazerPedidoPelaWeb
{
    public function __construct(private FazerPedido $fazer) {}

    /** @return array{int, array<string, mixed>} código e corpo */
    public function __invoke(array $corpo): array
    {
        $erros = array_filter([
            'cliente' => is_string($corpo['cliente'] ?? null) && $corpo['cliente'] !== '' ? null : 'Diga o e-mail.',
            'entrega' => DateTimeImmutable::createFromFormat('!Y-m-d', (string) ($corpo['entrega'] ?? '')) ? null : 'Use o formato 2027-05-09.',
            'flores' => is_array($corpo['flores'] ?? null) && array_all($corpo['flores'], fn (mixed $q): bool => is_int($q)) ? null : 'Mande nome e quantidade.',
        ]);

        if ($erros !== []) {
            return [422, ['erros' => $erros]];
        }

        $feito = ($this->fazer)(new NovoPedido($corpo['cliente'], new DateTimeImmutable($corpo['entrega']), $corpo['flores']));

        return [201, ['numero' => $feito->numero, 'total' => $feito->totalEmCentavos]];
    }
}
```

Três tempos: confere o **formato**, chama, responde. E o arquivo que o servidor executa:

```php public/index.php
<?php

require __DIR__ . '/../vendor/autoload.php';

use Nino\Pedido\Aplicacao\FazerPedido;
use Nino\Pedido\Infra\Web\FazerPedidoPelaWeb;

$pecas = require __DIR__ . '/../config/montar.php';
$corpo = json_decode(file_get_contents('php://input'), true) ?? [];

try {
    [$codigo, $resposta] = (new FazerPedidoPelaWeb($pecas[FazerPedido::class]))($corpo);
} catch (DomainException $e) {
    [$codigo, $resposta] = [409, ['erro' => $e->getMessage()]];
}

http_response_code($codigo);
header('Content-Type: application/json');
echo json_encode($resposta, JSON_UNESCAPED_UNICODE), "\n";
```

```bash saída
{"numero":42,"total":6600}
201

{"erro":"Não há 5 de lírio."}
409

{"erros":{"cliente":"Diga o e-mail.","entrega":"Use o formato 2027-05-09.","flores":"Mande nome e quantidade."}}
422
```

Um pedido feito, uma recusa da loja (409) e um envio malfeito (422).

## Pelo terminal

```php bin/pedir.php
<?php

require __DIR__ . '/../vendor/autoload.php';

use Nino\Pedido\Aplicacao\{FazerPedido, NovoPedido};

[, $cliente, $entrega, $flor, $quantidade] = $argv + [1 => null, null, null, 1];

if ($flor === null) {
    fwrite(STDERR, "Uso: php bin/pedir.php cliente entrega flor quantidade\n");
    exit(2);
}

$pecas = require __DIR__ . '/../config/montar.php';

try {
    $feito = $pecas[FazerPedido::class](new NovoPedido($cliente, new DateTimeImmutable($entrega), [$flor => (int) $quantidade]));
    printf("Pedido %d, R$ %s\n", $feito->numero, number_format($feito->totalEmCentavos / 100, 2, ',', '.'));
} catch (DomainException $e) {
    fwrite(STDERR, $e->getMessage() . "\n");
    exit(1);
}
```

```bash saída
$ php bin/pedir.php bia@example.com "+3 days" rosa 3
Pedido 43, R$ 16,50
$ php bin/pedir.php bia@example.com "+3 days" rosa 900
Não há 900 de rosa.
saiu com 1
```

O mesmo “não” da loja vira 409 na web e saída 1 no terminal.

## Pela fila

```php bin/trabalhar.php
<?php

require __DIR__ . '/../vendor/autoload.php';

use Nino\Pedido\Aplicacao\{FazerPedido, NovoPedido};

$pecas = require __DIR__ . '/../config/montar.php';

while (($linha = fgets(STDIN)) !== false) {        // no lugar de RabbitMQ ou Redis
    $m = json_decode($linha, true, flags: JSON_THROW_ON_ERROR);

    try {
        $feito = $pecas[FazerPedido::class](new NovoPedido($m['de'], new DateTimeImmutable($m['para']), $m['itens']));
        echo "confirmar: pedido {$feito->numero}\n";
    } catch (DomainException $e) {
        echo "descartar: {$e->getMessage()}\n";     // tentar de novo não adianta
    }
}
```

```bash saída
confirmar: pedido 44
descartar: A entrega é a partir de amanhã.
```

A mensagem veio com outros nomes, `de` e `para`. Só este arquivo sabe disso.

## O teste do balcão

Pegue um controlador e pergunte de cada linha: “isto é tradução?” Se aparecer `if ($total > 15000)`, a cozinha foi parar no balcão.

## O que fica

- [ ] Cada adaptador chama um caso de uso.
- [ ] A mesma recusa tem uma tradução em cada porta.
- [ ] Nomes de campos externos não passam da borda.
- [ ] Um canal novo é um arquivo novo.

> [!nao] No Laravel e no Symfony é igual?
>
> Sim. O framework já traz o roteador, a leitura do corpo e o comando de terminal. O seu controlador fica com as mesmas três etapas, só que menor.

> [!atencao] Lembre assim
>
> Três balcões, uma ficha, uma cozinha.
