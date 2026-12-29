> [!definicao]
>
> Um erro nasce em uma camada e precisa chegar à pessoa como algo que ela entenda. **Traduzir** um erro é trocar a exceção de um mundo pela do outro, sem perder a causa original.

> [!analogia] O laudo do mecânico
>
> O mecânico anota “junta homocinética com folga”. A atendente diz ao cliente: “a peça que faz a roda virar gastou, fica pronto na quinta”. É a **mesma** notícia. Se o cliente lesse o laudo cru, não entenderia. E, se a atendente jogasse o laudo fora, o mecânico de amanhã não saberia o que foi feito.

```animacao
laudo-do-mecanico-php
```

## Três famílias

| | Exceção | Web | Registrar? |
| --- | --- | --- | --- |
| Recusa | `PedidoRecusado` | 409 ou 422, com a mensagem | Não |
| Não achei | `PedidoNaoEncontrado` | 404 | Não |
| Defeito | qualquer outra | 500, sem detalhes | **Sim** |

A primeira é a loja funcionando como devia. Encher o registro de erros com “a entrega é a partir de amanhã” esconde o defeito de verdade no meio.

## As exceções da loja

```php src/Pedido/Dominio/PedidoRecusado.php
<?php

namespace Nino\Pedido\Dominio;

/** Uma regra do negócio disse não. A mensagem pode ser mostrada à pessoa. */
class PedidoRecusado extends \DomainException {}
```

O comentário é um **contrato**: quem lança `PedidoRecusado` escreve uma frase para a cliente, em português, sem nome de tabela. Por isso a borda pode mostrar a mensagem sem medo.

## Traduzir na saída

O adaptador do banco conhece os erros do banco. Alguns têm significado para a loja:

```php src/Pedido/Infra/Banco/PedidosComRepeticao.php
<?php

namespace Nino\Pedido\Infra\Banco;

use Nino\Pedido\Dominio\PedidoRecusado;
use PDO;
use PDOException;

final readonly class PedidosComRepeticao
{
    public function __construct(private PDO $pdo) {}

    public function registrar(int $numero, string $cliente): void
    {
        try {
            $this->pdo->prepare('INSERT INTO pedidos (numero, cliente, entrega, situacao) VALUES (?, ?, ?, ?)')
                ->execute([$numero, $cliente, '2027-05-09', 'aberto']);
        } catch (PDOException $e) {
            if ($e->errorInfo[0] === '23000') {                  // chave repetida, no SQLite e no MySQL
                throw new PedidoRecusado("O pedido $numero já existe.", previous: $e);
            }

            throw $e;                                            // o resto é defeito, e segue
        }
    }
}
```

No PostgreSQL, o código é `23505`. É mais um detalhe que só este arquivo precisa conhecer.

`previous: $e` guarda o laudo original. E só se traduz o que tem **significado**. Banco fora do ar não vira `PedidoRecusado`: não é a cliente que errou.

## Traduzir na entrada

Um lugar só, na ponta da web:

```php src/Pedido/Infra/Web/TraduzErros.php
<?php

namespace Nino\Pedido\Infra\Web;

use Nino\Pedido\Aplicacao\PedidoNaoEncontrado;
use Nino\Pedido\Dominio\PedidoRecusado;
use Throwable;

final class TraduzErros
{
    /** @return array{int, array<string, string>} */
    public function __invoke(Throwable $e): array
    {
        if ($e instanceof PedidoRecusado) {
            return [409, ['erro' => $e->getMessage()]];
        }

        if ($e instanceof PedidoNaoEncontrado) {
            return [404, ['erro' => 'Pedido não encontrado.']];
        }

        $codigo = bin2hex(random_bytes(4));
        error_log("[$codigo] " . $e::class . ': ' . $e->getMessage());

        return [500, ['erro' => "Algo quebrou do nosso lado. Informe o código $codigo."]];
    }
}
```

```php tentar.php
<?php

require 'vendor/autoload.php';

use Nino\Pedido\Aplicacao\CancelarPedido;
use Nino\Pedido\Infra\Banco\PedidosComRepeticao;
use Nino\Pedido\Infra\Web\TraduzErros;

$pecas = require 'config/montar.php';
$traduz = new TraduzErros();
$pedidos = new PedidosComRepeticao($pdo);
$pedidos->registrar(42, 'marta@example.com');

$casos = [
    'repetido' => fn () => $pedidos->registrar(42, 'joao@example.com'),
    'não existe' => fn () => $pecas[CancelarPedido::class](99),
    'banco sem a tabela' => function () use ($pdo, $pedidos) {
        $pdo->exec('DROP TABLE itens; DROP TABLE pedidos');
        $pedidos->registrar(43, 'bia@example.com');
    },
];

foreach ($casos as $qual => $tentar) {
    try {
        $tentar();
    } catch (Throwable $e) {
        [$codigo, $corpo] = $traduz($e);
        echo "$qual → $codigo {$corpo['erro']}\n";
    }
}
```

Rodando com `php tentar.php`:

```text saída
repetido → 409 O pedido 42 já existe.
não existe → 404 Pedido não encontrado.
[339b64b8] PDOException: SQLSTATE[HY000]: General error: 1 no such table: pedidos
banco sem a tabela → 500 Algo quebrou do nosso lado. Informe o código 339b64b8.
```

A linha com os colchetes foi para o registro. A pessoa viu só o código, e com ele você acha a linha.

## Os erros mais comuns

- `throw new HttpException(404)` dentro do caso de uso. No terminal, não há 404.
- `catch (Exception $e) { return null; }`. A notícia foi para o lixo.
- Mostrar `$e->getMessage()` de **qualquer** exceção. `SQLSTATE[HY000]: no such table` conta a um estranho como o seu banco é.
- Traduzir em cada controlador. Em um deles, alguém esquece.

## Exceção ou valor de retorno?

Há quem prefira devolver um `Resultado`, de sucesso ou recusa, para obrigar quem chama a olhar. Os dois jeitos convivem bem com camadas. O que não convém é misturar os dois no mesmo projeto.

## O que fica

- [ ] Sei em qual das três famílias cada exceção está.
- [ ] A tradução para HTTP está em um arquivo só.
- [ ] A causa original vai em `previous`.
- [ ] Defeito gera código para a pessoa, e detalhe no registro.

> [!nao] 409 ou 422?
>
> 422 para “o que você mandou não faz sentido”, com o campo indicado. 409 para “faz sentido, mas agora não dá”: faltou flor, já foi entregue. Escolha e documente. Ser constante importa mais que a escolha.

> [!atencao] Lembre assim
>
> O laudo fica na oficina. A frase clara vai para o balcão.
