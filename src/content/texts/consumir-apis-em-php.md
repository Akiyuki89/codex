> [!definicao]
>
> **Consumir uma API** é o seu programa fazer o papel do navegador: mandar uma requisição HTTP a outro sistema e ler a resposta. **Guzzle** e **HttpClient**, do Symfony, são as bibliotecas que cuidam disso em PHP.

> [!analogia] O telefonema para o fornecedor
>
> Você liga e pergunta: “tem rosa?” Pode ouvir “tenho, 3,20”. Pode ouvir “não trabalhamos com isso”. Pode ninguém atender. E pode ficar ouvindo **musiquinha** para sempre, se não decidir antes quanto tempo espera. Com cinco fornecedores, ponha cinco pessoas para ligar juntas.

```animacao
telefonema-ao-fornecedor-php
```

## Com Guzzle

```bash
composer require guzzlehttp/guzzle
```

```php guzzle.php
<?php

require 'vendor/autoload.php';

use GuzzleHttp\Client;
use GuzzleHttp\Exception\{ClientException, NetworkException, ServerException};

$atacado = new Client([
    'base_uri' => getenv('U'),
    'connect_timeout' => 1,         // segundos até alguém atender
    'timeout' => 2,                 // segundos para a conversa toda
    'headers' => ['Accept' => 'application/json'],
]);

$rosa = json_decode((string) $atacado->get('/flores/rosa')->getBody(), flags: JSON_THROW_ON_ERROR);
echo "{$rosa->flor}: {$rosa->centavos}\n";

$resposta = $atacado->post('/encomendas', [
    'json' => ['flor' => 'rosa', 'quantidade' => 48],
    'headers' => ['Authorization' => 'Bearer ' . getenv('CHAVE')],
]);
echo $resposta->getStatusCode(), ' ', $resposta->getBody(), "\n";

foreach (['/flores/orquidea', '/quebrada', '/demora'] as $caminho) {
    try {
        $atacado->get($caminho);
    } catch (ClientException $e) {
        echo "$caminho: eles recusaram, {$e->getResponse()->getStatusCode()}\n";
    } catch (ServerException $e) {
        echo "$caminho: eles quebraram, {$e->getResponse()->getStatusCode()}\n";
    } catch (NetworkException) {
        echo "$caminho: ninguém respondeu a tempo\n";
    }
}
```

```bash saída
rosa: 320
201 {"protocolo":"A-948"}
/flores/orquidea: eles recusaram, 404
/quebrada: eles quebraram, 500
/demora: ninguém respondeu a tempo
```

Três famílias de problema, três exceções. **4xx**: o erro é seu, e repetir não adianta. **5xx** e **sem resposta**: o problema é do outro lado, e talvez valha tentar de novo.

`NetworkException` é do Guzzle 8. No 7, quem não atende e quem demora demais caem os dois em `ConnectException`.

`json` monta o corpo e o cabeçalho. A chave vem do ambiente, nunca do código.

## Com o HttpClient do Symfony

```php symfony.php
<?php

require 'vendor/autoload.php';

use Symfony\Component\HttpClient\HttpClient;
use Symfony\Contracts\HttpClient\Exception\HttpExceptionInterface;

$atacado = HttpClient::createForBaseUri(getenv('U'), ['timeout' => 1, 'max_duration' => 2]);

$inicio = microtime(true);

$respostas = [];
foreach (['rosa', 'lirio', 'cravo', 'orquidea'] as $flor) {
    $respostas[$flor] = $atacado->request('GET', "/flores/$flor");   // não espera
}

foreach ($respostas as $flor => $resposta) {
    try {
        $centavos = $resposta->toArray()['centavos'];                 // agora espera
        echo "$flor: $centavos\n";
    } catch (HttpExceptionInterface $e) {
        echo $flor, ': ', $e->getResponse()->getStatusCode(), "\n";
    }
}

printf("%.1f s para 4 perguntas de 0,3 s\n", microtime(true) - $inicio);
```

```bash saída
rosa: 320
lirio: 710
cravo: 150
orquidea: 404
0.3 s para 4 perguntas de 0,3 s
```

`request` só **dispara**. A espera acontece quando você lê. Em fila, as quatro perguntas somariam 1,2 s. No Guzzle, o mesmo se faz com `getAsync` e `Utils::settle`.

`toArray()` já confere o código, o tipo do conteúdo e o JSON.

## No Laravel

`Http::timeout(2)->get(...)` é o Guzzle com outra roupa. Lá, um 404 **não** lança exceção, a menos que você chame `->throw()`. `Http::pool()` dispara várias.

## E o `file_get_contents`?

Funciona para uma leitura simples, com `file_get_contents('https://...')`. O tempo limite padrão é de 60 segundos, os erros viram avisos, e muita hospedagem desliga. Serve para um script de terminal.

## Atrás de uma classe

O resto da loja não deve saber que existe Guzzle:

```php
final readonly class PrecosDoAtacado
{
    public function __construct(private Client $http) {}

    public function de(string $flor): ?Dinheiro { /* a chamada, a tradução e os erros */ }
}
```

Nome da API, chaves, formatos e exceções ficam ali. No teste, `new Client(['handler' => new MockHandler([...])])` devolve respostas gravadas, sem rede.

## Cuidados

- Nunca desligue a verificação do certificado (`'verify' => false`), nem “só para testar”.
- Endereço digitado por uma pessoa é perigo: ela pode apontar para dentro da sua rede. Aceite só os da sua lista.
- Registre o código e o tempo de cada chamada, e **não** a chave nem o corpo com dados pessoais.
- Resposta gigante: leia em partes, com `'stream' => true`.

## O que fica

- [ ] Todo cliente tem tempo de conexão e tempo total.
- [ ] Sei o que fazer com 4xx, com 5xx e com silêncio.
- [ ] Perguntas independentes saem juntas.
- [ ] Há uma classe minha em volta.

> [!nao] Guzzle ou HttpClient?
>
> Se o projeto é Laravel, você já tem o Guzzle. Se é Symfony, o HttpClient. Em uma biblioteca para outras pessoas, peça a interface da **PSR-18**, e cada um usa o seu.

> [!atencao] Lembre assim
>
> Decida quanto tempo aguenta a musiquinha **antes** de ligar.
