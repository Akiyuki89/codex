> [!definicao]
>
> **Powertools for AWS Lambda** é uma biblioteca aberta, mantida pela AWS, com as peças que toda função [Lambda](/conceitos/aws-lambda) acaba precisando: registro organizado, métricas, rastreio, rotas, segredos com cache, proteção contra repetição. Você importa só o que usar.

> [!analogia] O avental com bolsos
>
> O feirante poderia andar até a gaveta a cada troco. Ele usa um **avental com bolsos**: um para moedas, um para a caneta, um para as etiquetas. Nenhum bolso vende fruta por ele. Mas a mão sabe onde cada coisa está, e todos os ajudantes usam o avental **igual**.

```animacao
avental-com-bolsos-aws
```

## O que há em cada bolso

| Ferramenta | Problema que tira da frente |
| --- | --- |
| **Logger** | `print` solto, sem saber de qual pedido é |
| **Metrics** | métrica própria sem esperar uma chamada de rede |
| **Tracer** | em qual trecho o tempo foi embora |
| **Event Handler** | um `if` para cada rota da API |
| **Parameters** | ler segredo a cada chamada e pagar por isso |
| **Parser** e **Validation** | evento torto que quebra lá na frente |
| **Batch** | [um item ruim que devolve o lote](/conceitos/processar-lotes-e-falhas-parciais-na-lambda) |
| **Idempotency** | [o mesmo pedido cobrado duas vezes](/conceitos/idempotencia-em-funcoes-na-lambda) |
| **Feature Flags** | ligar um recurso sem publicar |

Esta lista é a do Python, a mais completa. TypeScript, Java e .NET têm a maioria, com os mesmos nomes.

## Instalar

```bash
pip install aws-lambda-powertools -t pacote/
```

Há também uma [layer](/conceitos/layers-e-imagens-de-conteiner-na-lambda) pública da AWS, com o nome `AWSLambdaPowertoolsPythonV3-python313-arm64`. Ela é por região e por versão, e o endereço do dia está na página de instalação da biblioteca. Com a layer, o seu zip continua pequeno.

## Registro que dá para procurar

```py funcao.py
from aws_lambda_powertools import Logger

logger = Logger(service="entregas")

@logger.inject_lambda_context(correlation_id_path='headers."x-pedido"')
def handler(evento, contexto):
    logger.append_keys(bairro=evento["bairro"])
    logger.info("rota calculada", extra={"km": 7})
    try:
        1 / evento["entregadores"]
    except ZeroDivisionError:
        logger.exception("ninguém para entregar")
    return "ok"
```

```json Duas linhas do registro, abertas para leitura
{
  "level": "INFO",
  "location": "handler:8",
  "message": "rota calculada",
  "timestamp": "2027-01-02 04:41:12,278-0300",
  "service": "entregas",
  "cold_start": true,
  "function_name": "quitanda-entregas",
  "function_memory_size": 512,
  "function_request_id": "8f3c1d2e-0000-4000-8000-000000000812",
  "correlation_id": "P812",
  "bairro": "Centro",
  "km": 7
}
{
  "level": "ERROR",
  "location": "handler:12",
  "message": "ninguém para entregar",
  "timestamp": "2027-01-02 04:41:12,278-0300",
  "service": "entregas",
  "cold_start": true,
  "function_name": "quitanda-entregas",
  "function_memory_size": 512,
  "function_request_id": "8f3c1d2e-0000-4000-8000-000000000812",
  "correlation_id": "P812",
  "bairro": "Centro",
  "exception": "Traceback (most recent call last): …",
  "exception_name": "ZeroDivisionError"
}
```

Cada linha sai em JSON, com o mesmo `correlation_id`. No [Logs Insights](/conceitos/logs-e-logs-insights-no-cloudwatch), achar tudo sobre um pedido vira uma consulta, mesmo passando por cinco funções:

```sql
fields @timestamp, service, message
| filter correlation_id = "P812"
| sort @timestamp
```

`append_keys` cola um campo em todas as linhas seguintes. Ele **continua valendo na próxima chamada** da mesma cópia. Para limpar sozinho, use `inject_lambda_context(clear_state=True)`.

## Métrica sem chamada de rede

```py metricas.py
from aws_lambda_powertools import Metrics
from aws_lambda_powertools.metrics import MetricUnit

metrics = Metrics(namespace="Quitanda", service="entregas")

@metrics.log_metrics(capture_cold_start_metric=True)
def handler(evento, contexto):
    metrics.add_metric(name="EntregasFeitas", unit=MetricUnit.Count, value=3)
    return "ok"
```

```json O que a função escreve no registro
{
  "_aws": {
    "Timestamp": 1798875672337,
    "CloudWatchMetrics": [
      {
        "Namespace": "Quitanda",
        "Dimensions": [
          [
            "service"
          ]
        ],
        "Metrics": [
          {
            "Name": "EntregasFeitas",
            "Unit": "Count"
          }
        ]
      }
    ]
  },
  "service": "entregas",
  "EntregasFeitas": [
    3.0
  ]
}
```

Parece só uma linha de log. O [CloudWatch](/conceitos/metricas-proprias-e-formato-emf-no-cloudwatch) lê o bloco `_aws` e **cria a métrica** a partir dele. A função não espera resposta de ninguém. `capture_cold_start_metric` ainda conta as [partidas a frio](/conceitos/cold-start-da-lambda).

Cuidado com a conta. Cada combinação de nome e dimensão é **uma métrica cobrada**. Pôr o número do cliente como dimensão, com 2 mil clientes, faz isto:

```text Três métricas contra duas mil
Por serviço                     3 métricas  US$      0,90
Por cliente, um erro comum  2.000 métricas  US$    600,00
---------------------------------------------------------
Total do mês                                US$    600,90
```

Preços de São Paulo em 1º de janeiro de 2027. Identificador vai como **metadado** (`add_metadata`) ou no log, e nunca como dimensão.

## Rotas de uma API

```py api.py
from aws_lambda_powertools.event_handler import APIGatewayHttpResolver
from aws_lambda_powertools.event_handler.exceptions import NotFoundError

app = APIGatewayHttpResolver()
CESTAS = {"media": 6490, "pequena": 3990}

@app.get("/cestas/<id>")
def ver(id: str):
    if id not in CESTAS:
        raise NotFoundError("cesta não encontrada")
    return {"id": id, "centavos": CESTAS[id]}

def handler(evento, contexto):
    return app.resolve(evento, contexto)
```

```text Três pedidos
GET /cestas/media -> 200 {"id":"media","centavos":6490}
GET /cestas/gigante -> 404 {"statusCode":404,"message":"cesta n\u00e3o encontrada"}
GET /frutas -> 404 {"statusCode":404,"message":"Not found"}
```

Os dois 404 vieram de graça, com corpo em JSON. Uma função com várias rotas é um bom começo. Quando uma rota precisa de mais memória ou de outra permissão, [separe só ela](/conceitos/padroes-e-armadilhas-de-serverless-na-aws).

## Segredo com cache

```py
from aws_lambda_powertools.utilities import parameters

def handler(evento, contexto):
    senha = parameters.get_secret("quitanda/banco", max_age=300)
```

Ele busca no [Secrets Manager](/conceitos/aws-secrets-manager) e guarda por 300 segundos na memória da cópia. O padrão é 5 segundos. Sem cache, um milhão de chamadas são um milhão de leituras cobradas.

## Quando não usar

- Função de dez linhas que só repassa um evento: o `print` basta.
- Partida a frio apertada: meça antes e depois. O Tracer puxa o SDK do X-Ray, e o Parser puxa o Pydantic, que pesa.

O rastreio mudou de rumo: a AWS passou a recomendar o [OpenTelemetry](/conceitos/instrumentar-com-opentelemetry-na-aws) em projeto novo.

> [!atencao] Não registre o evento inteiro
>
> Há uma opção, `log_event=True`, que grava tudo o que chegou. Ela é ótima na primeira semana. Em produção, o evento traz nome, endereço e às vezes o token de quem entrou, e isso fica guardado no log. Registre campos escolhidos.
