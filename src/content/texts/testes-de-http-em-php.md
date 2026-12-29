> [!definicao]
>
> Um **teste de HTTP** faz um pedido ao seu sistema e confere a **resposta**: o código, os cabeçalhos e o corpo. Ele passa por tudo o que um visitante passaria, menos o navegador.

> [!analogia] O cliente misterioso
>
> A rede de lojas manda alguém fingir que é cliente. Ele entra pela porta da frente, pede, paga, anota. Não olha o estoque nem conversa com o gerente. Descobre o que nenhuma inspeção da cozinha descobre: que a porta **emperra**, que o cardápio está sem preço, que não pediram a senha para abrir o caixa.

```animacao
cliente-misterioso-php
```

## Uma API pequena

```php public/index.php
<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

function responder(int $codigo, array $dados): never
{
    http_response_code($codigo);
    echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}

$metodo = $_SERVER['REQUEST_METHOD'];
$caminho = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if ($caminho === '/flores' && $metodo === 'GET') {
    responder(200, [['flor' => 'rosa', 'centavos' => 550]]);
}

if ($caminho === '/pedidos' && $metodo === 'POST') {
    if (($_SERVER['HTTP_AUTHORIZATION'] ?? '') !== 'Bearer ficha-de-teste') {
        responder(401, ['erro' => 'Entre na sua conta']);
    }

    $corpo = json_decode(file_get_contents('php://input'), true);

    if (!is_array($corpo) || !is_int($corpo['quantidade'] ?? null) || $corpo['quantidade'] < 1) {
        responder(422, ['erros' => ['quantidade' => 'Informe pelo menos 1']]);
    }

    header('Location: /pedidos/1042');
    responder(201, ['id' => 1042, 'quantidade' => $corpo['quantidade']]);
}

responder(404, ['erro' => 'Não encontrado']);
```

## Sem framework

O teste liga o servidor embutido, pergunta com o **Guzzle**, um cliente HTTP, e desliga:

```php tests/PedidosTest.php
<?php
declare(strict_types=1);

namespace Testes;

use GuzzleHttp\Client;
use PHPUnit\Framework\Attributes\TestWith;
use PHPUnit\Framework\TestCase;

final class PedidosTest extends TestCase
{
    /** @var resource */
    private static $servidor;
    private static Client $web;

    public static function setUpBeforeClass(): void
    {
        $porta = random_int(20000, 40000);
        self::$servidor = proc_open(
            [PHP_BINARY, '-S', "127.0.0.1:$porta", '-t', 'public', 'public/index.php'],
            [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']],
            $canos,
        );
        self::$web = new Client(['base_uri' => "http://127.0.0.1:$porta", 'http_errors' => false, 'timeout' => 5]);

        for ($i = 0; $i < 50 && !@fsockopen('127.0.0.1', $porta); $i++) {
            usleep(50_000);
        }
    }

    public static function tearDownAfterClass(): void
    {
        proc_terminate(self::$servidor);
    }

    public function testListaAsFlores(): void
    {
        $r = self::$web->get('/flores');

        $this->assertSame(200, $r->getStatusCode());
        $this->assertStringStartsWith('application/json', $r->getHeaderLine('Content-Type'));
        $this->assertSame('rosa', json_decode((string) $r->getBody(), true)[0]['flor']);
    }

    public function testCriaPedido(): void
    {
        $r = $this->pedir(['quantidade' => 12]);

        $this->assertSame(201, $r->getStatusCode());
        $this->assertSame('/pedidos/1042', $r->getHeaderLine('Location'));
    }

    #[TestWith([[]])]
    #[TestWith([['quantidade' => 0]])]
    #[TestWith([['quantidade' => 'doze']])]
    public function testRecusaQuantidadeRuim(array $corpo): void
    {
        $r = $this->pedir($corpo);

        $this->assertSame(422, $r->getStatusCode());
        $this->assertStringContainsString('quantidade', (string) $r->getBody());
    }

    public function testSemContaNaoEntra(): void
    {
        $r = self::$web->post('/pedidos', ['json' => ['quantidade' => 12]]);

        $this->assertSame(401, $r->getStatusCode());
    }

    private function pedir(array $corpo): \Psr\Http\Message\ResponseInterface
    {
        return self::$web->post('/pedidos', [
            'json' => $corpo,
            'headers' => ['Authorization' => 'Bearer ficha-de-teste'],
        ]);
    }
}
```

Rodando com `php tests/PedidosTest.php`:

```text saída
......                                                              6 / 6 (100%)

Pedidos (Testes\Pedidos)
 ✔ Lista as flores
 ✔ Cria pedido
 ✔ Recusa quantidade ruim with data set #0
 ✔ Recusa quantidade ruim with data set #1
 ✔ Recusa quantidade ruim with data set #2
 ✔ Sem conta nao entra

OK (6 tests, 12 assertions)
```

`http_errors: false` impede o Guzzle de lançar exceção em 401 e 422: aqui essas respostas são o que **queremos** ver.

## Com framework, bem mais curto

Laravel e Symfony não precisam de servidor: entregam o pedido direto ao programa, na memória. É mais rápido, e o banco pode ser desfeito no fim.

```php
// Laravel
$this->actingAs($marta)
    ->postJson('/pedidos', ['quantidade' => 0])
    ->assertStatus(422)
    ->assertJsonValidationErrors('quantidade');
```

```php
// Symfony, dentro de uma WebTestCase
$navegador = static::createClient();
$navegador->request('GET', '/flores');
$this->assertResponseIsSuccessful();
$this->assertSelectorTextContains('h1', 'Vitrine');
```

## O que conferir em cada rota

- [ ] O caminho feliz.
- [ ] Sem entrar na conta: 401 ou ida ao login.
- [ ] Com a conta **de outra pessoa**: 403 ou 404.
- [ ] Dado ruim: 422, com o nome do campo.
- [ ] O que não existe: 404.

O terceiro é o mais esquecido e o que mais vaza dados. A Marta não pode abrir o pedido do João trocando o número no endereço.

## O que não conferir

Não compare a página inteira, letra por letra: qualquer ajuste de texto derruba o teste. Confira o que **importa**: o nome da cliente está lá, a senha não está.

> [!nao] Chamar a API dos outros
>
> O teste não deve ligar para o Correio de verdade. O Guzzle tem um `MockHandler`, e o Laravel tem `Http::fake()`. Programe a resposta e também o **defeito**: demora, erro 500, texto que não é JSON.

> [!atencao] Lembre assim
>
> Entre pela porta da frente, peça e anote. Sem olhar a cozinha.
