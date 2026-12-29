> [!definicao]
>
> **gRPC** é um jeito de um programa chamar funções de outro pela rede. Os dois lados partem de um contrato, escrito em **Protocol Buffers** (*protobuf*), que também define um formato binário compacto para os dados.

> [!analogia] O formulário carbonado
>
> A loja e a transportadora usam o mesmo **bloco de formulários**, impresso na mesma gráfica. Os campos têm número e lugar. Ninguém escreve “prezados senhores”: preenche-se o quadradinho 1 e o 2. É rápido e sem dúvida. Em troca, quem não tem o bloco não consegue ler.

```animacao
formulario-carbonado-php
```

## O contrato

```proto estoque.proto
syntax = "proto3";

package nino.estoque.v1;

option php_namespace = "Nino\\Estoque\\V1";
option php_metadata_namespace = "Nino\\Estoque\\V1\\Meta";

service Estoque {
  rpc Quantas (Pergunta) returns (Resposta);
}

message Pergunta {
  string flor = 1;
}

message Resposta {
  string flor = 1;
  int32 quantas = 2;
  int64 centavos = 3;
}
```

Os números são o que viaja, e não os nomes. Por isso, **nunca** reaproveite um número. Campo aposentado vira `reserved 2;`.

## Gerar

```bash
protoc --php_out=src --php-grpc_out=src estoque.proto
```

```bash saída
$ find src -name "*.php"
src/Nino/Estoque/V1/EstoqueInterface.php
src/Nino/Estoque/V1/Meta/Estoque.php
src/Nino/Estoque/V1/Pergunta.php
src/Nino/Estoque/V1/Resposta.php

interface EstoqueInterface extends GRPC\ServiceInterface
{
    // GRPC specific service name.
    public const NAME = "nino.estoque.v1.Estoque";

    /**
    * @param GRPC\ContextInterface $ctx
    * @param Pergunta $in
    * @return Resposta
    *
    * @throws GRPC\Exception\InvokeException
    */
    public function Quantas(GRPC\ContextInterface $ctx, Pergunta $in): Resposta;
}
```

Quatro arquivos que você não edita. Se o contrato mudar, gere de novo.

## Binário

```php tamanho.php
<?php

require 'vendor/autoload.php';

use Nino\Estoque\V1\Resposta;

$resposta = new Resposta(['flor' => 'rosa', 'quantas' => 28, 'centavos' => 550]);

$binario = $resposta->serializeToString();
$json = $resposta->serializeToJsonString();

echo strlen($binario), ' bytes: ', bin2hex($binario), "\n";
echo strlen($json), " bytes: $json\n";

$volta = new Resposta();
$volta->mergeFromString($binario);
echo $volta->getFlor(), ' ', $volta->getQuantas(), "\n";
```

Rodando com `php tamanho.php`:

```text saída
11 bytes: 0a04726f7361101c18a604
45 bytes: {"flor":"rosa","quantas":28,"centavos":"550"}
rosa 28
```

Olhe o começo: `0a` diz “campo 1, texto”, `04` é o tamanho, e `726f7361` é “rosa”. Nenhum nome de campo viaja.

## O servidor

O PHP-FPM não serve aqui: gRPC pede uma conexão HTTP/2 que fica aberta. Quem faz isso é o **RoadRunner**, um servidor em Go que mantém processos PHP ligados e entrega a eles cada chamada.

```php servidor.php
<?php

require 'vendor/autoload.php';

use Nino\Estoque\V1\{EstoqueInterface, Pergunta, Resposta};
use Spiral\RoadRunner\GRPC\{ContextInterface, Server, StatusCode};
use Spiral\RoadRunner\GRPC\Exception\GRPCException;
use Spiral\RoadRunner\Worker;

final class Estoque implements EstoqueInterface
{
    private const array BALDES = ['rosa' => [28, 550], 'cravo' => [31, 200]];

    public function Quantas(ContextInterface $ctx, Pergunta $in): Resposta
    {
        [$quantas, $centavos] = self::BALDES[$in->getFlor()]
            ?? throw new GRPCException("Não trabalhamos com {$in->getFlor()}.", StatusCode::NOT_FOUND);

        return new Resposta(['flor' => $in->getFlor(), 'quantas' => $quantas, 'centavos' => $centavos]);
    }
}

$servidor = new Server();
$servidor->registerService(EstoqueInterface::class, new Estoque());
$servidor->serve(Worker::create());
```

```yaml .rr.yaml
version: '3'

server:
    command: php servidor.php

grpc:
    listen: tcp://127.0.0.1:9001
    proto: [estoque.proto]
    pool:
        num_workers: 2

logs:
    level: error
```

```bash
vendor/bin/rr get-binary
./rr serve
```

Do lado de fora, uma ferramenta que fala gRPC, o `buf curl`:

```bash saída
$ buf curl --protocol grpc --http2-prior-knowledge --schema estoque.proto \
    -d '{"flor":"rosa"}' http://127.0.0.1:9001/nino.estoque.v1.Estoque/Quantas
{
  "flor": "rosa",
  "quantas": 28,
  "centavos": "550"
}

$ buf curl --protocol grpc --http2-prior-knowledge --schema estoque.proto \
    -d '{"flor":"orquídea"}' http://127.0.0.1:9001/nino.estoque.v1.Estoque/Quantas
{
   "code": "not_found",
   "message": "Não trabalhamos com orquídea."
}
```

O erro volta com um **código** próprio do gRPC, `not_found`, e não com um 404.

Este PHP fica ligado entre uma chamada e outra. Uma variável estática guardada em uma continua lá na próxima.

## O cliente em PHP

```php
$estoque = new Nino\Estoque\V1\EstoqueClient('estoque.interno:9001', [
    'credentials' => Grpc\ChannelCredentials::createSsl(),
]);

[$resposta, $situacao] = $estoque->Quantas(
    new Pergunta(['flor' => 'rosa']),
    [],
    ['timeout' => 500_000],              // microssegundos
)->wait();

if ($situacao->code !== Grpc\STATUS_OK) {
    throw new RuntimeException($situacao->details);
}
```

Este exige a extensão `grpc`, escrita em C++. A compilação é longa, de muitos minutos e bastante memória: faça uma vez, na imagem do Docker. A classe `EstoqueClient` sai do `protoc` com o plugin `grpc_php_plugin`. Este trecho segue a documentação oficial, e não foi executado aqui.

Repare no erro: ele **não** vira exceção sozinho. Esquecer de olhar `$situacao` é o deslize clássico.

## gRPC ou REST?

| Use gRPC | Use REST |
| --- | --- |
| Entre serviços seus, com muito volume | Para o navegador e para terceiros |
| Times em linguagens diferentes, contrato rígido | Quando depurar com `curl` importa |
| Fluxos contínuos nos dois sentidos | Quando o cache HTTP ajuda |

Navegadores não falam gRPC direto. E, em PHP, o custo de instalar e manter é maior que em Go ou Java. Se **outro** time já oferece um serviço assim, seja cliente dele. Criar o primeiro serviço gRPC da empresa em PHP raramente é a melhor porta de entrada.

## O que fica

- [ ] O `.proto` está em um repositório que os dois lados usam.
- [ ] Nenhum número de campo foi reaproveitado.
- [ ] Toda chamada tem tempo limite.
- [ ] O código de situação é conferido.

> [!nao] Dá para usar só o protobuf, sem gRPC?
>
> Dá, e é comum: mensagens binárias no Kafka ou em arquivos. O pacote `google/protobuf` funciona em PHP puro, e há uma extensão com o mesmo nome que o acelera.

> [!atencao] Lembre assim
>
> Mesmo bloco dos dois lados, quadradinhos numerados.
