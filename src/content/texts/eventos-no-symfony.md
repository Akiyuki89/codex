> [!definicao]
>
> O **EventDispatcher** entrega avisos. O próprio Symfony avisa a cada passo de uma requisição: chegou, vai chamar o controlador, deu erro, vai responder. Uma classe sua pode ouvir e agir. Você também pode criar os seus avisos.

> [!analogia] A linha de montagem com janelas
>
> O carro passa por estações. Em cada uma, há uma **janela** aberta para o corredor. O inspetor de pintura fica na da pintura, o de freio, na dos freios. Ninguém parou a linha para construir um lugar para eles: a janela já estava lá. E, se um carro sai com defeito, há uma janela **só para isso**.

```animacao
linha-de-montagem-com-janelas-php
```

## As janelas da requisição

**Uma visita no Symfony**

```fluxo
kernel.request | Chegou. Dá para responder já, sem ir adiante
kernel.controller | O controlador foi escolhido
kernel.view | Ele devolveu algo que não é Response
kernel.response | A resposta está pronta. Dá para mudar cabeçalhos
kernel.terminate | Já foi enviada. Hora do que pode esperar
```

E `kernel.exception`, quando algo quebra em qualquer ponto. As rotas, a segurança e até a barra de depuração são ouvintes dessas mesmas janelas.

## Traduzir erros em um lugar só

O domínio lança `DomainException`. Sem ajuda, ela vira um erro 500. Com um ouvinte, vira uma resposta decente, e nenhum controlador precisa de `try`:

```php src/EventListener/ErroDeNegocio.php
<?php

namespace App\EventListener;

use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;

#[AsEventListener]
final class ErroDeNegocio
{
    public function __invoke(ExceptionEvent $evento): void
    {
        $erro = $evento->getThrowable();

        if (! $erro instanceof \DomainException) {
            return;                                  // não é comigo
        }

        $evento->setResponse(new JsonResponse(['erro' => $erro->getMessage()], 409));
    }
}
```

O tipo do parâmetro diz qual evento ele quer.

## Um número para cada visita

```php src/EventListener/NumeroDaVisita.php
<?php

namespace App\EventListener;

use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\Event\ResponseEvent;

final class NumeroDaVisita
{
    #[AsEventListener(priority: 100)]
    public function chegou(RequestEvent $evento): void
    {
        if ($evento->isMainRequest()) {
            $evento->getRequest()->attributes->set('visita', bin2hex(random_bytes(4)));
        }
    }

    #[AsEventListener]
    public function vaiResponder(ResponseEvent $evento): void
    {
        $evento->getResponse()->headers->set('X-Visita', $evento->getRequest()->attributes->get('visita', '-'));
    }
}
```

`priority` maior roda antes. O 100 garante que o número exista quando a segurança e as rotas trabalharem.

## O seu evento

```php src/Pedido/PedidoPago.php
<?php

namespace App\Pedido;

final readonly class PedidoPago
{
    public function __construct(public int $id, public int $centavos) {}
}
```

```php src/EventListener/DarPontos.php
<?php

namespace App\EventListener;

use App\Pedido\PedidoPago;
use Psr\Log\LoggerInterface;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;

#[AsEventListener]
final readonly class DarPontos
{
    public function __construct(private LoggerInterface $log) {}

    public function __invoke(PedidoPago $evento): void
    {
        $this->log->info('pontos', ['pedido' => $evento->id, 'pontos' => intdiv($evento->centavos, 1000)]);
    }
}
```

```php src/Controller/PagarController.php
<?php

namespace App\Controller;

use App\Pedido\PedidoPago;
use Psr\EventDispatcher\EventDispatcherInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

final readonly class PagarController
{
    public function __construct(private EventDispatcherInterface $eventos) {}

    #[Route('/pedidos/{id}/pagar', methods: ['POST'])]
    public function __invoke(int $id): JsonResponse
    {
        if ($id === 13) {
            throw new \DomainException('Este pedido já foi pago.');
        }

        $this->eventos->dispatch(new PedidoPago($id, 6600));

        return new JsonResponse(['pago' => true]);
    }
}
```

```bash saída
$ curl -i -X POST /pedidos/42/pagar
HTTP/1.1 200 OK
X-Visita: (oito letras)
{"pago":true}

$ curl -i -X POST /pedidos/13/pagar
HTTP/1.1 409 Conflict
X-Visita: (oito letras)
{"erro":"Este pedido já foi pago."}

$ php bin/console debug:event-dispatcher "App\Pedido\PedidoPago"
Registered Listeners for "App\Pedido\PedidoPago" Event
======================================================
 ------- ----------------------------------------- ----------
  Order   Callable                                  Priority
 ------- ----------------------------------------- ----------
  #1      App\EventListener\DarPontos::__invoke()   0
 ------- ----------------------------------------- ----------
```

## Ouvinte ou assinante

O *subscriber* é a forma mais antiga: uma classe que lista, em um método, tudo que ouve. O atributo faz o mesmo com menos texto. Você encontrará os dois.

## É na hora

Aqui, ao contrário do que muita gente pensa, **não há fila**. O `dispatch` só termina quando o último ouvinte acabar. Um que lance exceção derruba quem anunciou.

| Precisa | Use |
| --- | --- |
| Reagir já, rápido, no mesmo processo | Evento |
| Trabalho demorado ou que fala com fora | [Messenger](/conceitos/messenger-no-symfony) |
| Os dois | Um ouvinte que manda uma mensagem |

## Quando não usar

Se a ação **faz parte** da operação, chame. Baixar o estoque não é uma reação ao pagamento. Escondido em um ouvinte, alguém o remove um dia achando que era enfeite.

E um ouvinte em `kernel.request` roda em **toda** visita. Uma consulta ali é uma consulta a mais em cada página.

## O que fica

- [ ] Os erros do domínio são traduzidos em um lugar só.
- [ ] Nada demorado em ouvintes.
- [ ] As prioridades têm um motivo escrito.
- [ ] `debug:event-dispatcher` me mostra quem ouve.

> [!nao] O ouvinte rodou duas vezes na mesma página
>
> O Symfony pode fazer requisições internas para montar um pedaço da tela. `isMainRequest()` separa a principal.

> [!atencao] Lembre assim
>
> As janelas já estão na linha. Escolha a certa, e não pare os carros.
