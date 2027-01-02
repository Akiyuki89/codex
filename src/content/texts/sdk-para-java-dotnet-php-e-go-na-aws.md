> [!definicao]
>
> A AWS mantém um **SDK** para cada linguagem popular. Todos saem da mesma descrição dos serviços, e por isso o que você aprende em um vale no outro. Mudam o nome do pacote, o jeito de tratar erro e a versão mínima da linguagem.

> [!analogia] O controle de quatro marcas
>
> Quatro televisões, quatro controles. Um tem o botão redondo, outro o quadrado. Todos têm **volume, canal e desligar**. Quem sabe usar um acha o volume do outro em cinco segundos. Ninguém precisa reaprender a ver televisão.

```animacao
controle-de-quatro-marcas-aws
```

## Qual versão usar

| Linguagem | Versão viva | Precisa de | Encerrada |
|---|---|---|---|
| Java | 2.x | Java 8 ou mais novo | 1.x |
| .NET | 4.x | .NET 8 ou mais novo, ou .NET Framework 4.7.2 | 3.x, em 1º de junho de 2026 |
| PHP | 3.x | PHP 8.1 ou mais novo | 2.x |
| Go | v2 | Go 1.23 ou mais novo | v1 |

"Encerrada" quer dizer que nem falha de segurança é corrigida. Versão viva em janeiro de 2027; a AWS publica a tabela e avisa antes de cada mudança.

## O mesmo pedido, quatro vezes

Mandar um recibo para a fila `quitanda-recibos`. Os trechos seguem a documentação de cada SDK e são para rodar na sua máquina: aqui eles não foram executados.

```java Recibo.java
import software.amazon.awssdk.services.sqs.SqsClient;
import software.amazon.awssdk.services.sqs.model.SqsException;

public class Recibo {
    private static final SqsClient SQS = SqsClient.create();

    static String mandar(String fila, String corpo) {
        try {
            return SQS.sendMessage(m -> m.queueUrl(fila).messageBody(corpo)).messageId();
        } catch (SqsException e) {
            System.err.println(e.awsErrorDetails().errorCode() + " " + e.requestId());
            throw e;
        }
    }
}
```

```csharp Recibo.cs
using Amazon.SQS;

public class Recibo(IAmazonSQS sqs)
{
    public async Task<string> Mandar(string fila, string corpo)
    {
        try
        {
            var r = await sqs.SendMessageAsync(fila, corpo);
            return r.MessageId;
        }
        catch (AmazonSQSException e)
        {
            Console.Error.WriteLine($"{e.ErrorCode} {e.RequestId}");
            throw;
        }
    }
}
```

```php recibo.php
<?php
require 'vendor/autoload.php';

use Aws\Exception\AwsException;
use Aws\Sqs\SqsClient;

$sqs = new SqsClient(['region' => 'sa-east-1']);

function mandar(SqsClient $sqs, string $fila, string $corpo): string
{
    try {
        $r = $sqs->sendMessage(['QueueUrl' => $fila, 'MessageBody' => $corpo]);
        return $r['MessageId'];
    } catch (AwsException $e) {
        error_log($e->getAwsErrorCode() . ' ' . $e->getAwsRequestId());
        throw $e;
    }
}
```

```go recibo.go
package recibo

import (
	"context"
	"fmt"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/service/sqs"
)

func Novo(ctx context.Context) (*sqs.Client, error) {
	cfg, err := config.LoadDefaultConfig(ctx)
	if err != nil {
		return nil, err
	}
	return sqs.NewFromConfig(cfg), nil
}

func Mandar(ctx context.Context, c *sqs.Client, fila, corpo string) (string, error) {
	r, err := c.SendMessage(ctx, &sqs.SendMessageInput{
		QueueUrl: aws.String(fila), MessageBody: aws.String(corpo),
	})
	if err != nil {
		return "", fmt.Errorf("mandar recibo: %w", err)
	}
	return *r.MessageId, nil
}
```

## O que sai na rede

Por baixo, os quatro preparam o mesmo pedido. Dá para ver com um SDK que mostra o envio:

```text o pedido, com a assinatura cortada
POST /
X-Amz-Target: AmazonSQS.SendMessage
Authorization: AWS4-HMAC-SHA256 …
{
 "QueueUrl": "https://sqs.sa-east-1.amazonaws.com/123456789012/quitanda-recibos",
 "MessageBody": "{\"pedido\": 812}"
}
```

A `Authorization` é a [assinatura](/conceitos/assinatura-sigv4-passo-a-passo). Calcular isso à mão é o trabalho que o SDK poupa. Algumas versões mandam o corpo em um formato binário, o CBOR, no lugar do JSON. O conteúdo é o mesmo.

## Os tropeços de cada uma

| Linguagem | Erro típico | Conserto |
|---|---|---|
| Java | misturar versões dos módulos; aparece `NoSuchMethodError` | importar o **BOM**, que fixa todas de uma vez |
| Java | criar o cliente em cada pedido | um cliente estático, reutilizado |
| .NET | depois de ir para a 4, `NullReferenceException` em lista vazia | na 4, lista sem itens vem `null`. Use `r.Messages ?? []` |
| .NET | `.Result` travando a aplicação | `await` até o fim |
| PHP | `SimpleXML` desligado | habilitar a extensão |
| PHP | cliente novo a cada visita | é o normal do PHP; mantenha o OPcache ligado |
| Go | ponteiro nulo ao ler `*r.Campo` | `aws.ToString(r.Campo)` devolve vazio se for nulo |
| Go | ignorar o `ctx` | passe um contexto com prazo |

## Em todas

- **Credencial**: nenhuma no código. A [ordem de busca](/conceitos/credenciais-a-ordem-de-busca-na-aws) é parecida nas quatro. O Java olha antes as propriedades da máquina virtual.
- **Repetição**: as [regras de novembro de 2026](/conceitos/novas-tentativas-e-paginacao-na-aws) valem para as quatro, nas versões recentes.
- **Lista**: use o paginador. Java `listObjectsV2Paginator`, .NET `Paginators`, PHP `getPaginator`, Go `NewListObjectsV2Paginator`.
- **Custo**: nenhum. Você paga os pedidos.

## Kotlin, Rust, Ruby, Swift, C++

Também têm SDK mantido pela AWS. Linguagem sem SDK chama a API por HTTP assinado, ou usa a CLI como ajudante. Para uma rotina pequena, às vezes é mais barato escrevê-la em Python numa [função Lambda](/conceitos/estrutura-de-uma-funcao-que-da-para-testar-na-lambda) do que ensinar a AWS a um sistema antigo.

> [!atencao] A migração que ficou para depois
>
> Java 1 e .NET 3 continuam **funcionando**, e é isso que engana. Um serviço novo não aparece, uma falha de segurança não é corrigida, e a auditoria aponta. Em Java, as versões 1 e 2 convivem no mesmo projeto: migre um serviço por vez.
