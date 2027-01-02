> [!definicao]
>
> Uma função que passa em todos os testes pode falhar no primeiro cliente grande. O motivo costuma ser um **limite** da plataforma: de tamanho, de tempo, de quantidade. Esta página junta os que mais aparecem na [Lambda](/conceitos/aws-lambda), com o erro que cada um mostra e a saída.

> [!analogia] A placa da ponte
>
> Antes da ponte há três placas: **altura, largura e peso**. O caminhão do dia a dia passa sem ler. No Natal, a carga vai um palmo mais alta, e o teto do baú fica na viga. A ponte não estava com defeito. A placa estava lá o ano todo, e ninguém mediu o caminhão **cheio**.

```animacao
placa-da-ponte-aws
```

## A tabela

| O quê | Limite | Sobe com pedido? |
| --- | --- | --- |
| Pedido e resposta, chamada síncrona | 6 MB cada | não |
| Resposta em [streaming](/conceitos/url-de-funcao-e-resposta-em-streaming-na-lambda) | 200 MB | não |
| Evento assíncrono | 1 MB | não |
| Tempo por execução | 30 minutos | não |
| Pacote aberto, com layers | 250 MB | não; com imagem, 10 GB |
| Variáveis de ambiente, somadas | 4 KB | não |
| `/tmp` | 512 MB, até 10 GB | é uma opção, cobrada |
| Arquivos abertos | 1.024 | não |
| Execuções ao mesmo tempo, na região | 1.000 | **sim**, dezenas de milhares |
| Cópias novas por função | 1.000 a cada 10 segundos | não |
| Código guardado na região | 300 GB | não |

Conta **nova** começa com menos execuções simultâneas e menos memória do que a tabela diz. A AWS sobe sozinha conforme o uso. Confira o seu número antes de qualquer campanha:

```bash
aws lambda get-account-settings --query AccountLimit.ConcurrentExecutions
```

Em volta da função há outros tetos. Na API HTTP do [API Gateway](/conceitos/rest-api-http-api-e-websocket-api-no-api-gateway), a espera máxima é de **30 segundos**, sem aumento. Na REST, são 29 segundos, e dá para pedir mais nas APIs regionais e privadas. O pedido pode ter 10 MB no API Gateway, e a função só aceita 6.

## Três paredes, batendo de verdade

```py funcao.py
def handler(evento, contexto):
    return "x" * int(evento["mb"] * 1024 * 1024)
```

**Resposta grande.** O relatório do mês passou de 6 MB:

```bash
aws lambda invoke --function-name quitanda-relatorio \
  --cli-binary-format raw-in-base64-out --payload '{"mb": 7}' \
  saida.json --query '[StatusCode,FunctionError]' --output text
cat saida.json
```

```text saída
200	Unhandled
{"errorType":"Function.ResponseSizeTooLarge","errorMessage":"Response payload size exceeded maximum allowed payload size (6291556 bytes)."}
```

A função **rodou inteira**, gravou o que tinha de gravar, e o cliente recebeu erro. Uma nova tentativa faz tudo de novo.

**Variáveis demais.** Alguém pôs um certificado em uma variável de ambiente:

```bash
aws lambda update-function-configuration --function-name quitanda-relatorio \
  --environment file://ambiente.json
```

```text saída
aws: [ERROR]: An error occurred (InvalidParameterValueException) when calling the UpdateFunctionConfiguration operation: Lambda was unable to configure your environment variables because the environment variables you have provided exceeded the 4KB limit. …
```

Configuração grande mora no [Parameter Store](/conceitos/parameter-store-na-aws) ou no S3.

**Reservar demais.** A conta exige que sobrem 100 execuções para quem não reservou nada:

```bash
aws lambda put-function-concurrency --function-name quitanda-relatorio \
  --reserved-concurrent-executions 950
```

```text saída
aws: [ERROR]: An error occurred (InvalidParameterValueException) when calling the PutFunctionConcurrency operation: Specified ReservedConcurrentExecutions for function decreases account's UnreservedConcurrentExecution below its minimum value of [100].
```

As três mensagens vieram de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) que imita esses limites. Muitos outros ele **não** imita, como o de 1 MB no evento assíncrono: passou aqui, falharia lá.

## Por baixo da ponte: o arquivo vai pelo S3

A função não precisa carregar o arquivo. Ela entrega um **endereço com prazo**, e o navegador fala direto com o S3:

**Enviar uma foto de 40 MB**

```fluxo
Navegador pede para enviar | um pedido pequeno, com o nome do arquivo
Função | confere quem é e devolve um link que vale 5 minutos
Navegador envia ao S3 | os 40 MB não passam pela função
S3 avisa | outra função trata o arquivo que chegou
```

O link é uma [URL pré-assinada](/conceitos/links-temporarios-presigned-urls-no-s3). O mesmo truque serve para mensagens: o conteúdo vai para o S3, e a fila carrega só o nome do objeto.

## Trinta segundos não bastam

```ramos
O trabalho demora mais que 29 segundos?
O cliente pode voltar depois -> Responda "recebido", com um número, e faça por uma fila
O cliente quer ver o progresso -> WebSocket, ou consulta a cada poucos segundos
São várias etapas com espera -> Step Functions ou função durável
Passa de 30 minutos de processamento -> Fargate ou AWS Batch
```

Quando o API Gateway desiste, a função **continua** até o fim, e o cliente já recebeu o erro 504. Se ele tentar de novo, são duas rodando.

## A velocidade da escala

Mil cópias novas a cada 10 segundos, por função. Uma propaganda na TV não respeita isso:

```py rampa.py
chegam, duracao = 20_000, 0.5            # pedidos por segundo, segundos cada
precisa = int(chegam * duracao)
for segundo in range(0, 101, 20):
    copias = min(precisa, 1000 + segundo * 100)
    recusa = max(0, chegam - int(copias / duracao))
    print(f"{segundo:>3} s: {copias:>6} de {precisa} cópias, {recusa:>6} recusados por segundo")
```

```text Um pico de 20 mil pedidos por segundo
  0 s:   1000 de 10000 cópias,  18000 recusados por segundo
 20 s:   3000 de 10000 cópias,  14000 recusados por segundo
 40 s:   5000 de 10000 cópias,  10000 recusados por segundo
 60 s:   7000 de 10000 cópias,   6000 recusados por segundo
 80 s:   9000 de 10000 cópias,   2000 recusados por segundo
100 s:  10000 de 10000 cópias,      0 recusados por segundo
```

A conta é aproximada e supõe uma cota de 10 mil já aprovada. Com a cota padrão de 1.000, ela pararia na primeira linha. O que ajuda: cache na frente, no [CloudFront](/conceitos/amazon-cloudfront), fila para o que pode esperar, e [concorrência provisionada](/conceitos/concorrencia-reservada-e-provisionada-na-aws) na hora marcada.

## O laço

Uma função que escreve na mesma fila que a chama roda para sempre. A AWS percebe o círculo entre Lambda, SQS, SNS e S3, e corta depois de umas **16 voltas**. A proteção vem ligada. Ela não enxerga um laço que passe pelo DynamoDB ou por uma API de fora.

> [!atencao] O teste usa o caso médio
>
> Limite aparece no caso **maior**: o cliente com 40 mil pedidos, o PDF de 9 MB, o nome com emoji. Guarde um conjunto de eventos feios, e rode-os antes de publicar. E crie alarme para `Throttles`: recusa por limite não conta em `Errors`.
