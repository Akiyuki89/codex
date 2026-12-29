> [!definicao]
>
> O **Symfony** já trabalha com classes PHP comuns e injeção pelo construtor. Por isso a arquitetura limpa encaixa com pouca configuração: dizer onde a loja está, e deixar o contêiner ligar interface e implementação.

> [!analogia] O bufê que cozinha na sua casa
>
> O bufê chega com fogão, garçons e louça. A **receita** é da sua avó. O cozinheiro lê a ficha, vê que precisa de um forno, e usa o que trouxe. No ano que vem você contrata outro bufê, e a receita é a mesma folha de papel.

```animacao
bufe-em-casa-php
```

## Dizer onde está

No Symfony, `src/` já é o `App\`. Poderíamos escrever a loja em `src/Pedido`, com o namespace `App\Pedido`, e é o mais comum. Aqui, para provar que nada muda, ela entra como veio, em outra pasta:

```json
"psr-4": {
    "App\\": "src/",
    "Nino\\": "loja/"
}
```

```yaml config/services.yaml
services:
    _defaults:
        autowire: true
        autoconfigure: true

    App\:
        resource: '../src/'

    Nino\:
        resource: '../loja/'
        exclude: '../loja/*/Dominio/'

    PDO:
        class: PDO
        factory: ['@doctrine.dbal.default_connection', 'getNativeConnection']

    Nino\Pedido\Aplicacao\Transacao: '@Nino\Pedido\Infra\Symfony\TransacaoDoDoctrine'
```

Três decisões:

- `Dominio` fica de **fora**. `Pedido` e `Dinheiro` não são serviços: ninguém quer o mesmo pedido em todo lugar.
- `PDO` sai da conexão que o Doctrine já abriu, e os adaptadores antigos servem.
- `Transacao` tem **duas** implementações na pasta, a do PDO e a do Doctrine. Uma linha escolhe. As outras portas têm uma só, e o Symfony liga sem pedir.

```php loja/Pedido/Infra/Symfony/TransacaoDoDoctrine.php
<?php

namespace Nino\Pedido\Infra\Symfony;

use Doctrine\DBAL\Connection;
use Nino\Pedido\Aplicacao\Transacao;

final readonly class TransacaoDoDoctrine implements Transacao
{
    public function __construct(private Connection $conexao) {}

    public function tudoOuNada(callable $fazer): mixed
    {
        return $this->conexao->transactional(fn (): mixed => $fazer());
    }
}
```

## A borda

```php src/Pedido/PedidoRecebido.php
<?php

namespace App\Pedido;

use DateTimeImmutable;
use Nino\Pedido\Aplicacao\NovoPedido;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class PedidoRecebido
{
    /** @param array<string, int> $flores */
    public function __construct(
        #[Assert\NotBlank, Assert\Email]
        public string $cliente,
        #[Assert\Date]
        public string $entrega,
        #[Assert\Count(min: 1), Assert\All([new Assert\Type('int')])]
        public array $flores,
    ) {}

    public function novoPedido(): NovoPedido
    {
        return new NovoPedido($this->cliente, new DateTimeImmutable($this->entrega), $this->flores);
    }
}
```

```php src/Controller/PedidoController.php
<?php

namespace App\Controller;

use App\Pedido\PedidoRecebido;
use Nino\Pedido\Aplicacao\{CancelarPedido, FazerPedido};
use Symfony\Component\HttpFoundation\{JsonResponse, Response};
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

final readonly class PedidoController
{
    #[Route('/pedidos', methods: ['POST'], format: 'json')]
    public function fazer(#[MapRequestPayload] PedidoRecebido $recebido, FazerPedido $fazer): JsonResponse
    {
        $feito = $fazer($recebido->novoPedido());

        return new JsonResponse(['numero' => $feito->numero, 'total' => $feito->totalEmCentavos], 201);
    }

    #[Route('/pedidos/{numero<\d+>}', methods: ['DELETE'], format: 'json')]
    public function cancelar(int $numero, CancelarPedido $cancelar): Response
    {
        $cancelar($numero);

        return new Response(status: 204);
    }
}
```

O DTO da borda tem atributos do Validator. O da loja, `NovoPedido`, não tem. Por isso são dois.

## Os erros

```php src/Pedido/RespondeRecusas.php
<?php

namespace App\Pedido;

use Nino\Pedido\Aplicacao\PedidoNaoEncontrado;
use Nino\Pedido\Dominio\PedidoRecusado;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;

#[AsEventListener]
final class RespondeRecusas
{
    public function __invoke(ExceptionEvent $evento): void
    {
        $e = $evento->getThrowable();

        $resposta = match (true) {
            $e instanceof PedidoRecusado => new JsonResponse(['erro' => $e->getMessage()], 409),
            $e instanceof PedidoNaoEncontrado => new JsonResponse(['erro' => 'Pedido não encontrado.'], 404),
            default => null,
        };

        if ($resposta !== null) {
            $evento->setResponse($resposta);
        }
    }
}
```

```bash visitas.sh
q() { echo "$ $1 $2 $3"; curl -s -w '\n%{http_code}\n\n' -X "$1" "$U$2" -H 'Content-Type: application/json' ${3:+-d "$3"}; }
DIA=$(date -d '+9 days' +%F)
q POST /pedidos "{\"cliente\":\"marta@example.com\",\"entrega\":\"$DIA\",\"flores\":{\"rosa\":12}}"
q POST /pedidos "{\"cliente\":\"joao@example.com\",\"entrega\":\"$DIA\",\"flores\":{\"rosa\":5,\"lírio\":9}}"
q DELETE /pedidos/42
q DELETE /pedidos/7
```

```bash saída
$ POST /pedidos {"cliente":"marta@example.com","entrega":"2027-01-07","flores":{"rosa":12}}
{"numero":42,"total":6600}
201

$ POST /pedidos {"cliente":"joao@example.com","entrega":"2027-01-07","flores":{"rosa":5,"lírio":9}}
{"erro":"Não há 9 de lírio."}
409

$ DELETE /pedidos/42 

204

$ DELETE /pedidos/7 
{"erro":"Pedido não encontrado."}
404
```

As mesmas quatro respostas do Laravel e do PHP puro.

## Perguntar ao contêiner

```bash saída
$ php bin/console debug:autowiring Nino
 Nino\Pedido\Aplicacao\Avisos → Nino\Pedido\Infra\Avisos\AvisosNoTerminal
 Nino\Pedido\Aplicacao\Catalogo → Nino\Pedido\Infra\Banco\CatalogoPdo
 Nino\Pedido\Aplicacao\Pedidos → Nino\Pedido\Infra\Banco\PedidosPdo
 Nino\Pedido\Aplicacao\Relogio → Nino\Pedido\Infra\RelogioDoSistema
 Nino\Pedido\Aplicacao\Transacao → Nino\Pedido\Infra\Symfony\TransacaoDoDoctrine
```

## Com o Doctrine

A entidade `Pedido` pode ser mapeada direto, com atributos ou com um XML em `Infra`, que deixa a classe intacta. O Doctrine preenche propriedades privadas e `readonly` sem passar pelo construtor. É por isso que, no Symfony, a segunda classe só para a tabela costuma ser dispensável.

## O que fica

- [ ] O domínio está excluído dos serviços.
- [ ] Porta com duas classes tem um alias.
- [ ] As validações de formato estão no DTO da borda.
- [ ] Um ouvinte só traduz as recusas.

> [!nao] `#[AsMessageHandler]` no caso de uso quebra a regra?
>
> É um atributo do Symfony dentro de `Aplicacao`. Muitos aceitam, pelo mesmo motivo dos atributos do Doctrine. Quem não aceita marca a classe no `services.yaml` com a etiqueta `messenger.message_handler`.

> [!atencao] Lembre assim
>
> O bufê é alugado. A receita é da avó.
