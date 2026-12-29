> [!definicao]
>
> Um **microframework** cuida do essencial da web: receber o pedido, achar a rota e devolver a resposta. O resto fica por sua conta. O **Slim** é o mais usado em PHP, e segue as **PSRs**, os acordos que permitem trocar peças entre projetos.

> [!analogia] A bicicleta
>
> Para ir à padaria, bicicleta. Sem documento, sem posto, sem vaga. Ninguém reclama que ela não tem ar-condicionado. O problema começa quando a pessoa amarra uma cadeirinha, um reboque, um guarda-chuva e um rádio. Nessa hora, **já era para ser um carro**.

```animacao
bicicleta-php
```

## Uma API inteira

```bash
composer require slim/slim slim/psr7
```

```php public/index.php
<?php

use Psr\Http\Message\ResponseInterface as Resposta;
use Psr\Http\Message\ServerRequestInterface as Pedido;
use Slim\Factory\AppFactory;

require __DIR__ . '/../vendor/autoload.php';

$app = AppFactory::create();
$app->addBodyParsingMiddleware();
$app->addRoutingMiddleware();

$json = function (Resposta $r, mixed $dados, int $codigo = 200): Resposta {
    $r->getBody()->write(json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

    return $r->withHeader('Content-Type', 'application/json')->withStatus($codigo);
};

$flores = ['rosa' => 650, 'lirio' => 1200];

$app->get('/flores', fn (Pedido $p, Resposta $r) => $json($r, $flores));

$app->get('/flores/{nome:[a-z]+}', function (Pedido $p, Resposta $r, array $a) use ($json, $flores) {
    return isset($flores[$a['nome']])
        ? $json($r, ['nome' => $a['nome'], 'centavos' => $flores[$a['nome']]])
        : $json($r, ['erro' => 'flor não encontrada'], 404);
});

$app->post('/orcamentos', function (Pedido $p, Resposta $r) use ($json, $flores) {
    $dados = (array) $p->getParsedBody();
    $flor = $dados['flor'] ?? '';
    $quantas = filter_var($dados['quantas'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

    if (! is_string($flor) || ! isset($flores[$flor]) || $quantas === false) {
        return $json($r, ['erro' => 'informe uma flor e uma quantidade'], 422);
    }

    return $json($r, ['total' => $flores[$flor] * $quantas], 201);
});

$app->addErrorMiddleware(displayErrorDetails: false, logErrors: true, logErrorDetails: true)
    ->getDefaultErrorHandler()
    ->forceContentType('application/json');

$app->run();
```

Rodando com `php public/index.php`:

```text saída
GET /flores/rosa 
{"nome":"rosa","centavos":650} 200
GET /flores/cacto 
{"erro":"flor não encontrada"} 404
POST /orcamentos {"flor":"rosa","quantas":12}
{"total":7800} 201
POST /orcamentos {"flor":"rosa","quantas":0}
{"erro":"informe uma flor e uma quantidade"} 422
DELETE /flores 
{ "message": "405 Method Not Allowed"} 405
```

O último é interessante: a rota existe, e o método não. O Slim respondeu 405, “método não permitido”, sem você escrever nada.

## As peças

- **`{nome:[a-z]+}`** é um parâmetro com regra. O que não combina nem chega à função.
- **`$p` e `$r`** seguem a PSR-7: são imutáveis. `withStatus` devolve uma resposta **nova**, por isso o `return`.
- **Middleware** é uma camada por onde o pedido passa antes e depois da rota. É onde entram login, CORS e log.

```php camada.php
<?php

use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\MiddlewareInterface;
use Psr\Http\Server\RequestHandlerInterface;

final readonly class ExigeChave implements MiddlewareInterface
{
    public function __construct(private string $chave) {}

    public function process(ServerRequestInterface $p, RequestHandlerInterface $proximo): ResponseInterface
    {
        if (! hash_equals($this->chave, $p->getHeaderLine('X-Chave'))) {
            return new Slim\Psr7\Response(401);
        }

        return $proximo->handle($p);
    }
}

// $app->post('/orcamentos', ...)->add(new ExigeChave(getenv('CHAVE_DA_API')));
```

Esta classe usa apenas interfaces da PSR-15 e uma resposta. Com pouca mudança, funciona em outro framework que siga os padrões. É a vantagem de construir sobre acordos.

## Organizar antes de crescer

Um arquivo serve até umas dez rotas. Depois:

```arvore
api
  public
    index.php
  src
    Rotas
    Orcamento
    Banco
  config
    servicos.php
```

Use um container de injeção, como o PHP-DI, e deixe a regra em classes que não conhecem o Slim. Se um dia mudar de framework, só `Rotas` é refeito.

## Outras opções pequenas

| Opção | Característica |
| --- | --- |
| Slim | o mais usado, sobre as PSRs |
| Mezzio | parecido, da família Laminas |
| FlightPHP, Leaf | menores ainda, fora ou em parte dos padrões |
| Symfony, instalação mínima | começa pequeno e cresce no mesmo lugar |
| Laravel, só com API | mais pesado, com tudo pronto |

O **Lumen**, a versão pequena do Laravel, não é mais recomendado para projetos novos pelos próprios autores.

## A hora de trocar

```ramos
O que o projeto vai ter?
Um webhook, uma API de cinco rotas | microframework
Login, telas, fila, e-mail, painel | Laravel ou Symfony
Já juntei oito pacotes no Slim | você está refazendo um framework
Um programa que roda a cada hora | nenhum: um script com Composer
```

Sobre velocidade: o Slim se prepara mais rápido, e a diferença é de poucos milissegundos. Se a página consulta o banco, ela some. Escolha pelo **tamanho do projeto**.

> [!nao] Menos pronto, mais dever
>
> O framework grande já trata de CSRF, limite de tentativas, senhas e sessão segura. No pequeno, você precisa lembrar de cada um. Um projeto pequeno não é menos atacado.

> [!atencao] O que fica
>
> Rotas, middleware e padrões, em um arquivo. Ótimo para o que é pequeno de verdade. Quando começar a montar um framework com peças soltas, pegue um pronto.
