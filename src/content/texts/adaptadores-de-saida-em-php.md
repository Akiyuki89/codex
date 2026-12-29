> [!definicao]
>
> Um **adaptador de saída** é a classe que atende a uma porta falando com algo de fora: um banco, um e-mail, a API de um fornecedor. É nela que moram o SQL, os endereços e as senhas daquele serviço.

> [!analogia] O despachante do cartório
>
> Você diz: “preciso do documento registrado”. O **despachante** conhece o guichê, o formulário 7-B, a taxa e o horário em que a fila anda. Volta com o papel carimbado. Mudou o formulário? Problema dele. E, se o cartório recusou, ele não traz o código da recusa: explica o que faltou.

```animacao
despachante-do-cartorio-php
```

## O catálogo, com PDO

```php src/Pedido/Infra/Banco/CatalogoPdo.php
<?php

namespace Nino\Pedido\Infra\Banco;

use Nino\Pedido\Aplicacao\Catalogo;
use Nino\Pedido\Dominio\Dinheiro;
use Nino\Pedido\Dominio\PedidoRecusado;
use PDO;

final readonly class CatalogoPdo implements Catalogo
{
    public function __construct(private PDO $pdo) {}

    public function separar(string $flor, int $quantidade): Dinheiro
    {
        $baixa = $this->pdo->prepare(
            'UPDATE flores SET estoque = estoque - :q WHERE nome = :flor AND estoque >= :minimo RETURNING centavos',
        );
        $baixa->execute(['q' => $quantidade, 'flor' => $flor, 'minimo' => $quantidade]);
        $centavos = $baixa->fetchColumn();
        $baixa->closeCursor();

        return $centavos === false
            ? throw new PedidoRecusado("Não há $quantidade de $flor.")
            : Dinheiro::centavos((int) $centavos);
    }

    public function devolver(string $flor, int $quantidade): void
    {
        $this->pdo->prepare('UPDATE flores SET estoque = estoque + ? WHERE nome = ?')->execute([$quantidade, $flor]);
    }
}
```

A porta só dizia “separe as flores e diga o preço”. **Como** fazer isso sem vender a mesma rosa duas vezes é conhecimento de banco: conferir e baixar no mesmo `UPDATE`, com `RETURNING`, que PostgreSQL e SQLite têm. O caso de uso não sabe dessa esperteza, e não precisa.

## Um serviço de fora

`Avisos` hoje escreve no registro. O Nino contratou um serviço de mensagens:

```php src/Pedido/Infra/Avisos/AvisosPorMensagem.php
<?php

namespace Nino\Pedido\Infra\Avisos;

use Closure;
use Nino\Pedido\Aplicacao\Avisos;
use Nino\Pedido\Dominio\Pedido;

final readonly class AvisosPorMensagem implements Avisos
{
    /** @param Closure(string, array<string, string>): int $postar devolve o código HTTP */
    public function __construct(private Closure $postar, private string $endereco) {}

    public function pedidoFeito(Pedido $pedido): void
    {
        $codigo = ($this->postar)($this->endereco . '/v1/messages', [
            'to' => $pedido->cliente,
            'body' => "Recebemos o pedido {$pedido->numero}. Entrega em {$pedido->entrega->format('d/m')}.",
        ]);

        if ($codigo >= 400) {
            error_log("aviso do pedido {$pedido->numero} não saiu: HTTP $codigo");
        }
    }
}
```

`to` e `body` são nomes **deles**. E o que fazer se o serviço cair? Aqui, a decisão é registrar e seguir, porque o pedido já está feito. Em um pagamento, a decisão seria outra.

## Trocar

```php trocar.php
<?php

require 'vendor/autoload.php';

use Nino\Pedido\Aplicacao\{FazerPedido, NovoPedido};
use Nino\Pedido\Infra\Avisos\{AvisosNoTerminal, AvisosPorMensagem};
use Nino\Testes\EmMemoria;

$loja = new EmMemoria(new DateTimeImmutable('2027-05-05 10:00'));

$bom = function (string $url, array $corpo): int {
    echo "POST $url\n     {$corpo['to']}: {$corpo['body']}\n";

    return 202;
};

foreach ([
    new AvisosNoTerminal(),
    new AvisosPorMensagem($bom, 'https://mensagens.example'),
    new AvisosPorMensagem(fn (): int => 503, 'https://mensagens.example'),
] as $avisos) {
    $fazer = new FazerPedido($loja, $loja, $avisos, $loja, $loja);
    $feito = $fazer(new NovoPedido('marta@example.com', new DateTimeImmutable('2027-05-09'), ['rosa' => 1]));
    echo "pedido {$feito->numero} feito\n\n";
}
```

Rodando com `php trocar.php`:

```text saída
aviso para marta@example.com: recebemos o pedido 42
pedido 42 feito

POST https://mensagens.example/v1/messages
     marta@example.com: Recebemos o pedido 43. Entrega em 09/05.
pedido 43 feito

aviso do pedido 44 não saiu: HTTP 503
pedido 44 feito
```

Três avisos, o mesmo `FazerPedido`. No terceiro, o serviço respondeu 503 e o pedido foi feito mesmo assim.

## Quem liga as peças

Em algum lugar, alguém escreve `new CatalogoPdo`. É um arquivo só, na ponta de fora:

```php config/montar.php
$pedidos = new PedidosPdo($pdo);
$catalogo = new CatalogoPdo($pdo);
$transacao = new TransacaoPdo($pdo);
$relogio = new RelogioDoSistema();

return [
    FazerPedido::class => new FazerPedido($pedidos, $catalogo, new AvisosNoTerminal(), $transacao, $relogio),
    CancelarPedido::class => new CancelarPedido($pedidos, $catalogo, $transacao, $relogio),
];
```

O nome desse lugar é **raiz de composição**. Ele conhece todo mundo, e ninguém o conhece. No Laravel, são os provedores de serviço, e no Symfony, o `services.yaml`.

Repare que os três do banco recebem **a mesma** conexão. Se cada um abrisse a sua, a transação não valeria para todos.

:::nota
O `proximoNumero` desta loja usa `MAX(numero) + 1`. No SQLite funciona, porque só uma transação grava por vez. No PostgreSQL ou no MySQL, duas visitas no mesmo instante pegariam o **mesmo** número: use uma sequência (`nextval`) ou um UUID. A porta não muda, só o adaptador.
:::

## O que fica

- [ ] SQL e endereços de serviços só aparecem aqui.
- [ ] Os erros de fora chegam traduzidos ao caso de uso.
- [ ] Decidi, para cada serviço, o que acontece se ele cair.
- [ ] Um lugar só faz os `new`.

> [!nao] O adaptador pode ter `if`?
>
> Pode, desde que seja sobre o lado de fora: repetir se a rede falhar, escolher entre dois formatos. Se a condição fala de flores, entrega ou cliente, ela fugiu do domínio.

> [!atencao] Lembre assim
>
> O despachante conhece o formulário 7-B. Você, não.
