> [!definicao]
>
> **Validar na entrada** é conferir se o que chegou está bem escrito, para responder logo e com gentileza. **Validar no domínio** é impedir que algo contra as regras da loja exista, venha de onde vier.

> [!analogia] A carta e o conteúdo
>
> O carteiro confere o envelope: tem CEP, tem selo, dá para ler o nome. Ele não abre. Quem recebe lê e decide se **aceita** o convite. Um envelope perfeito pode trazer um convite para ontem. E o destinatário não confia no carteiro para saber se a festa é possível.

```animacao
carta-e-conteudo-php
```

## Duas perguntas

| O que veio | Borda | Domínio |
| --- | --- | --- |
| `"entrega": "domingo"` | Não é uma data. 422 | Nem chega |
| `"entrega": "2020-01-01"` | É uma data. Passa | “A partir de amanhã.” 409 |
| `"flores": "rosa"` | Não é uma lista. 422 | Nem chega |
| `"flores": {"lírio": 900}` | É uma lista. Passa | “Não há 900.” 409 |

O corte: a borda responde **sem consultar nada**. Só olha o texto que chegou.

## Na borda, todos de uma vez

```php src/Pedido/Infra/Web/LeNovoPedido.php
<?php

namespace Nino\Pedido\Infra\Web;

use DateTimeImmutable;
use Nino\Pedido\Aplicacao\NovoPedido;

final class LeNovoPedido
{
    /**
     * @param array<string, mixed> $corpo
     * @return NovoPedido|array<string, string> o pedido, ou os erros por campo
     */
    public function __invoke(array $corpo): NovoPedido|array
    {
        $erros = [];

        $cliente = filter_var($corpo['cliente'] ?? null, FILTER_VALIDATE_EMAIL);
        if ($cliente === false) {
            $erros['cliente'] = 'Informe um e-mail, como nome@exemplo.com.';
        }

        $texto = $corpo['entrega'] ?? '';
        $entrega = is_string($texto) ? DateTimeImmutable::createFromFormat('!Y-m-d', $texto) : false;
        if (! $entrega || $entrega->format('Y-m-d') !== $texto) {
            $erros['entrega'] = 'Informe o dia, como 2027-05-09.';
        }

        $flores = $corpo['flores'] ?? null;
        if (! is_array($flores) || $flores === [] || ! array_all($flores, fn ($q, $f): bool => is_int($q) && is_string($f))) {
            $erros['flores'] = 'Informe as flores e as quantidades.';
        }

        return $erros === [] ? new NovoPedido($cliente, $entrega, $flores) : $erros;
    }
}
```

`$entrega->format('Y-m-d') !== $texto` pega o `2027-02-31`: o PHP o aceita e transforma em 3 de março, sem avisar.

O resultado é um `NovoPedido` com tipos certos, ou uma lista de erros por campo. Não existe meio-termo.

```php conferir.php
<?php

require 'vendor/autoload.php';

use Nino\Pedido\Aplicacao\{FazerPedido, NovoPedido};
use Nino\Pedido\Infra\Web\LeNovoPedido;
use Nino\Testes\EmMemoria;

$loja = new EmMemoria(new DateTimeImmutable('2027-05-05 10:00'));
$fazer = new FazerPedido($loja, $loja, $loja, $loja, $loja);
$ler = new LeNovoPedido();

foreach ([
    '{"cliente": "marta", "entrega": "2027-02-31"}',
    '{"cliente": "marta@example.com", "entrega": "2020-01-01", "flores": {"rosa": 12}}',
    '{"cliente": "marta@example.com", "entrega": "2027-05-09", "flores": {"rosa": -3}}',
    '{"cliente": "marta@example.com", "entrega": "2027-05-09", "flores": {"rosa": 12}}',
] as $json) {
    $lido = $ler(json_decode($json, true));

    if (is_array($lido)) {
        echo "422\n", implode("\n", array_map(fn ($c, $m) => "    $c: $m", array_keys($lido), $lido)), "\n";
        continue;
    }

    try {
        $feito = $fazer($lido);
        echo "201 pedido {$feito->numero}\n";
    } catch (DomainException $e) {
        echo '409 ', $e->getMessage(), "\n";
    }
}
```

Rodando com `php conferir.php`:

```text saída
422
    cliente: Informe um e-mail, como nome@exemplo.com.
    entrega: Informe o dia, como 2027-05-09.
    flores: Informe as flores e as quantidades.
409 A entrega é a partir de amanhã.
409 Quantas unidades de rosa?
201 pedido 42
```

Olhe o terceiro caso. A borda deixou passar o `-3`, e a loja não: com quantidade negativa, o estoque **aumentaria**. Quem segura é o `Item`, no domínio. Se a regra só existisse na tela, a API e a fila seriam portas abertas.

## Não é repetição?

Em parte, é. A borda pode conferir `quantidade >= 1` também, para dar uma mensagem melhor, junto com as outras. Tudo bem: ali é **gentileza**, e no domínio é **garantia**. Se as duas discordarem, quem manda é o domínio.

O que não se faz é copiar para a borda a regra que muda: prazo, estoque, limite do cliente.

## A última cerca

O banco também confere: `NOT NULL`, `UNIQUE`, `CHECK (estoque >= 0)`, chave estrangeira. Serve para o dia em que alguém rodar um `UPDATE` à mão. E o `UNIQUE` é a **única** defesa certa contra dois cadastros iguais no mesmo instante: consultar antes não basta.

## No framework

Laravel: um Form Request faz o papel do `LeNovoPedido`. Symfony: `#[MapRequestPayload]` com as restrições em um DTO. As mensagens por campo já vêm prontas.

:::nota
As regras `exists:flores,id` e `unique:clientes,email` do Laravel vão ao banco durante a validação. São cômodas, e dizem respeito ao negócio. Use pela mensagem bonita, e não conte com elas para garantir nada.
:::

## O que fica

- [ ] A borda mostra todos os erros de formato juntos.
- [ ] Do meu DTO para dentro, os tipos são certos.
- [ ] O domínio recusa mesmo que a borda tenha dormido.
- [ ] `UNIQUE` e `CHECK` existem no banco.

> [!nao] E o JavaScript da tela?
>
> É só conforto para quem digita. Qualquer pessoa manda uma requisição sem passar pela sua tela. Nunca conte como validação.

> [!atencao] Lembre assim
>
> O carteiro olha o envelope. Quem abre é que decide se vai à festa.
