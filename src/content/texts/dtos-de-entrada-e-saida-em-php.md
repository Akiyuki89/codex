> [!definicao]
>
> **DTO**, *data transfer object*, é um objeto que só carrega dados de um lado para o outro. Não tem regra nem conta. É o envelope com que se conversa com o caso de uso.

> [!analogia] A bandeja do self-service
>
> Você não entra na cozinha, e o cozinheiro não vai à mesa. A **bandeja** passa pela abertura: tem lugar para o prato, o copo e o talher. Cabe só aquilo. A cozinha pode trocar o fogão, e a bandeja continua servindo.

```animacao
bandeja-do-self-service-php
```

## Os dois envelopes

```php src/Pedido/Aplicacao/NovoPedido.php
<?php

namespace Nino\Pedido\Aplicacao;

final readonly class NovoPedido
{
    /** @param array<string, int> $flores nome => quantidade */
    public function __construct(
        public string $cliente,
        public \DateTimeImmutable $entrega,
        public array $flores,
    ) {}
}
```

```php src/Pedido/Aplicacao/PedidoFeito.php
<?php

namespace Nino\Pedido\Aplicacao;

final readonly class PedidoFeito
{
    public function __construct(public int $numero, public int $totalEmCentavos) {}
}
```

`readonly` e propriedades no construtor: o PHP moderno resolve um DTO em seis linhas.

## Por que não um array?

```php array.php
<?php

require 'src/Pedido/Aplicacao/NovoPedido.php';

use Nino\Pedido\Aplicacao\NovoPedido;

function comArray(array $dados): void
{
    echo 'com array: ', $dados['cliente'] ?? '(ninguém)', "\n";
}

comArray(['client' => 'marta@example.com', 'entrega' => 'domingo']);

try {
    new NovoPedido(client: 'marta@example.com', entrega: 'domingo', flores: ['rosa' => 12]);
} catch (Error $e) {
    echo 'com DTO:   ', $e->getMessage(), "\n";
}

try {
    new NovoPedido(cliente: 'marta@example.com', entrega: 'domingo', flores: ['rosa' => 12]);
} catch (TypeError $e) {
    echo 'com DTO:   ', strtok($e->getMessage(), ','), "\n";
}
```

Rodando com `php array.php`:

```text saída
com array: (ninguém)
com DTO:   Unknown named parameter $client
com DTO:   Nino\Pedido\Aplicacao\NovoPedido::__construct(): Argument #2 ($entrega) must be of type DateTimeImmutable
```

O array com o nome errado seguiu viagem calado. O DTO acusou o nome e o tipo, na linha em que o erro foi cometido. E o editor completa os campos para você.

## Por que não o `Request`?

Se o caso de uso recebe `Request $request`, então a tarefa da madrugada, que não tem visita nenhuma, precisa **inventar** uma. E ninguém sabe, sem ler o miolo, quais campos ele usa. A borda lê o `Request` e monta o `NovoPedido`.

## Por que não devolver o `Pedido`?

Devolver a entidade é prático, e aceitável em projeto pequeno. Os riscos:

- A tela pode chamar `$pedido->cancelar()`, sem transação e sem guardar.
- Um campo novo na entidade aparece sozinho no JSON. Foi assim que muito `custo` e muito `hash` de senha vazou.
- Mudar o nome de um campo do domínio quebra o aplicativo de celular.

## O que vai dentro

| Pode | Não vai |
| --- | --- |
| `string`, `int`, `bool`, datas | Entidades |
| Listas tipadas no comentário | `Request`, `UploadedFile` |
| Outros DTOs | Regra, conta, acesso a banco |
| Enums e objetos de valor, se o time concordar | Campos “por precaução” |

Datas já chegam como `DateTimeImmutable`. Quem entende `"2027-05-09"` é a borda: em uma planilha, a mesma data viria de outro jeito.

## O nome

`NovoPedido`, `PedidoFeito`, `ResumoDoDia`. Dispense o sufixo `DTO` se o nome já é claro. Há times que usam `FazerPedidoEntrada` e `FazerPedidoSaida`, o que também funciona bem. Escolha um só.

## Um por caso de uso

Resista a um `PedidoDTO` com quinze campos opcionais, usado por seis casos de uso. Em cada um, metade vem `null`, e ninguém sabe qual metade. Os pequenos se repetem um pouco, e cada um conta a verdade.

## O que fica

- [ ] A entrada lista exatamente o que é preciso.
- [ ] A saída não expõe a entidade.
- [ ] As classes são `readonly` e sem métodos.
- [ ] Nenhum DTO é compartilhado por conveniência.

> [!nao] E quando a saída é nada?
>
> Ótimo: `void`. `CancelarPedido` não devolve nada. Se não reclamou, deu certo.

> [!atencao] Lembre assim
>
> Passe a bandeja. Ninguém entra na cozinha.
