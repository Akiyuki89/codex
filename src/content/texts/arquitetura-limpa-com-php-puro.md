> [!definicao]
>
> Montar **sem framework** é escrever à mão o que ele faria: ler a requisição, escolher a rota, criar os objetos e enviar a resposta. São umas quarenta linhas, e depois delas nenhum framework parece mágica.

> [!analogia] O relógio aberto na bancada
>
> O relojoeiro ensina com um relógio desmontado: esta roda empurra aquela, a mola faz força aqui. Depois você usa um fechado, no pulso, e confia. Ninguém sai na rua com as engrenagens na mão. Mas quem já viu por dentro sabe **por que** ele atrasou.

```animacao
relogio-aberto-php
```

## O mapa

```arvore
loja/
  composer.json            # Nino\ → src/
  public/index.php         # a única porta da web
  config/banco.php         # abre a conexão
  config/montar.php        # cria e liga as peças
  src/Pedido/
    Dominio/               # Pedido, Item, Dinheiro, Situacao
    Aplicacao/             # FazerPedido, CancelarPedido e as portas
    Infra/                 # PDO, web, avisos, relógio
  tests/
```

`Dominio`, `Aplicacao` e `Infra` são as classes dos artigos anteriores, sem mudar uma letra.

## A montagem

```php config/montar.php
<?php

use Nino\Pedido\Aplicacao\{CancelarPedido, FazerPedido};
use Nino\Pedido\Infra\Avisos\AvisosNoTerminal;
use Nino\Pedido\Infra\Banco\{CatalogoPdo, PedidosPdo, TransacaoPdo};
use Nino\Pedido\Infra\RelogioDoSistema;
use Nino\Pedido\Infra\Web\FazerPedidoPelaWeb;

$pdo = require __DIR__ . '/banco.php';

$pedidos = new PedidosPdo($pdo);
$catalogo = new CatalogoPdo($pdo);
$transacao = new TransacaoPdo($pdo);
$relogio = new RelogioDoSistema();

return [
    'POST /pedidos' => new FazerPedidoPelaWeb(
        new FazerPedido($pedidos, $catalogo, new AvisosNoTerminal(), $transacao, $relogio),
    ),
    'DELETE /pedidos/{numero}' => function (array $corpo, string $numero) use ($pedidos, $catalogo, $transacao, $relogio): array {
        (new CancelarPedido($pedidos, $catalogo, $transacao, $relogio))((int) $numero);

        return [200, ['situacao' => 'cancelado']];
    },
];
```

Cada `new` à vista. É repetitivo, e com oitenta casos de uso seria penoso. É esse trabalho que o contêiner de um framework faz sozinho, lendo os tipos do construtor.

## A porta da web

```php public/index.php
<?php

require __DIR__ . '/../vendor/autoload.php';

use Nino\Pedido\Aplicacao\PedidoNaoEncontrado;
use Nino\Pedido\Dominio\PedidoRecusado;

$rotas = require __DIR__ . '/../config/montar.php';
$pedido = $_SERVER['REQUEST_METHOD'] . ' ' . parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

try {
    [$codigo, $resposta] = [404, ['erro' => 'Não existe essa página.']];

    foreach ($rotas as $rota => $atender) {
        $regra = '#^' . preg_replace('/\{\w+\}/', '(\d+)', $rota) . '$#';

        if (preg_match($regra, $pedido, $partes)) {
            $corpo = json_decode(file_get_contents('php://input'), true) ?? [];
            [$codigo, $resposta] = $atender($corpo, ...array_slice($partes, 1));
            break;
        }
    }
} catch (PedidoRecusado $e) {
    [$codigo, $resposta] = [409, ['erro' => $e->getMessage()]];
} catch (PedidoNaoEncontrado) {
    [$codigo, $resposta] = [404, ['erro' => 'Pedido não encontrado.']];
} catch (Throwable $e) {
    error_log((string) $e);
    [$codigo, $resposta] = [500, ['erro' => 'Algo quebrou do nosso lado.']];
}

http_response_code($codigo);
header('Content-Type: application/json');
echo json_encode($resposta, JSON_UNESCAPED_UNICODE), "\n";
```

## Usando

```bash visitas.sh
q() { echo "$ $1 $2 $3"; curl -s -w '%{http_code}\n\n' -X "$1" "$U$2" ${3:+-d "$3"}; }
DIA=$(date -d '+9 days' +%F)
q POST /pedidos "{\"cliente\":\"marta@example.com\",\"entrega\":\"$DIA\",\"flores\":{\"rosa\":12}}"
q DELETE /pedidos/42
q DELETE /pedidos/42
q DELETE /pedidos/7
q GET /promocoes
```

```bash saída
$ POST /pedidos {"cliente":"marta@example.com","entrega":"2027-01-07","flores":{"rosa":12}}
{"numero":42,"total":6600}
201

$ DELETE /pedidos/42 
{"situacao":"cancelado"}
200

$ DELETE /pedidos/42 
{"erro":"O pedido 42 já está cancelado."}
409

$ DELETE /pedidos/7 
{"erro":"Pedido não encontrado."}
404

$ GET /promocoes 
{"erro":"Não existe essa página."}
404
```

Fez, cancelou, recusou o segundo cancelamento, não achou o 7 e não conhece `/promocoes`.

## O que um framework acrescenta

| Aqui, à mão | No framework |
| --- | --- |
| `montar.php` | Contêiner, que monta lendo os tipos |
| O `foreach` das rotas | Roteador rápido, com nomes e parâmetros tipados |
| `json_decode` do corpo | Objeto de requisição, validação |
| O `try` com três `catch` | Tratador de erros, páginas, registro |
| *não existe* | Sessão, CSRF, filas, cache, migrações, testes |

A última linha é a razão para não publicar uma loja assim. Faltam proteções que você só notaria depois de um incidente.

## Meio-termo

Dá para juntar peças avulsas: `league/route` ou `nikic/fast-route` para as rotas, `php-di/php-di` para montar, `monolog` para o registro. É o que o **Slim** entrega pronto. O seu `src/` nem percebe.

## O que fica

- [ ] Sei dizer o que cada linha do `index.php` faz.
- [ ] Os `new` da infraestrutura estão em um arquivo.
- [ ] O domínio não mudou para caber aqui.
- [ ] Não vou publicar isto sem sessão, CSRF e testes.

> [!nao] Criar tudo a cada visita não é lento?
>
> São meia dúzia de objetos pequenos: microssegundos. O que pesa é abrir a conexão com o banco. Os contêineres de verdade só criam a peça quando alguém a pede.

> [!atencao] Lembre assim
>
> Veja o relógio aberto uma vez. Depois use o fechado.
