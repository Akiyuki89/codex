> [!definicao]
>
> Todo serviço da AWS tem limites. **Throttling** é ser freado por **pedir rápido demais**: daqui a um segundo, o mesmo pedido passa. **Cota estourada** é já **ter coisas demais**: esperar não muda nada.

> [!analogia] A senha do correio
>
> Na agência, a atendente chama uma pessoa por minuto. Entraram sessenta, e ela diz "**aguarde a sua vez**". Quem volta ao balcão a cada dez segundos só atrapalha. Outra história é o aviso "**máximo de cinco caixas por pessoa**". Com a sexta na mão, esperar até amanhã não ajuda.

```animacao
senha-do-correio-aws
```

## Qual dos dois é o seu?

| Mensagem | Tipo | O que fazer |
|---|---|---|
| `ThrottlingException: Rate exceeded` | rápido demais | esperar, guardar em memória, juntar chamadas |
| `TooManyRequestsException` (Lambda) | simultâneas demais | concorrência; veja quem está usando |
| `ProvisionedThroughputExceededException` (DynamoDB) | rápido demais, às vezes em uma só chave | capacidade, ou [partição quente](/conceitos/particao-quente-e-como-espalhar-no-dynamodb) |
| `SlowDown`, código 503 (S3) | rápido demais em um prefixo | tentar de novo; espalhar os nomes |
| `RequestLimitExceeded` (EC2) | rápido demais | algum robô consulta sem parar |
| `LimitExceededException`, `VcpuLimitExceeded` | coisas demais | apagar ou [pedir aumento](/conceitos/pedir-aumento-de-limite-na-aws) |
| `InsufficientInstanceCapacity` (EC2) | nenhum: **a AWS** está sem aquela máquina ali | outro tamanho ou outra zona |

A última não é limite seu. Pedir aumento de cota não resolve.

## Um caso real: a configuração no Parameter Store

A quitanda guarda a configuração no Parameter Store, e cada função busca o valor **a cada chamada**. O limite padrão é de **40 leituras por segundo** para a conta inteira. Em dia comum, ninguém nota. Na promoção, 200 chamadas chegam juntas.

Montamos um serviço de mentira, no próprio computador, com esse mesmo limite. Quem chama é a **biblioteca verdadeira** da AWS:

```py promocao.py
import time
from concurrent.futures import ThreadPoolExecutor
import boto3
from botocore.config import Config
from falso import URL, estado, zera          # o serviço de mentira: 40 por segundo

def promocao(nome, tentativas):
    zera()
    cfg = Config(retries=tentativas, max_pool_connections=50)
    ssm = boto3.client("ssm", endpoint_url=URL, config=cfg)
    erros = []
    def chamada(_):
        try:
            ssm.get_parameter(Name="/quitanda/frete")
        except Exception as e:
            erros.append(str(e))
    t = time.time()
    with ThreadPoolExecutor(50) as p:
        list(p.map(chamada, range(200)))
    print(f"{nome:24} deram certo {200 - len(erros):>3} de 200   pedidos enviados {estado['pedidos']:>3}   {time.time() - t:4.1f} s")
    return erros

erros = promocao("sem tentar de novo", {"total_max_attempts": 1})
promocao("padrão, 3 tentativas", {"mode": "standard", "total_max_attempts": 3})
promocao("adaptativo, 10", {"mode": "adaptive", "total_max_attempts": 10})
print("\n" + erros[0])
```

O resultado:

```text saída
sem tentar de novo       deram certo  48 de 200   pedidos enviados 200    0.3 s
padrão, 3 tentativas     deram certo 150 de 200   pedidos enviados 353    4.1 s
adaptativo, 10           deram certo 200 de 200   pedidos enviados 229    7.7 s

An error occurred (ThrottlingException) when calling the GetParameter operation (reached max retries: 0): Rate exceeded
```

Olhe a coluna de **pedidos enviados**. O modo padrão manda muito mais do que os 200 necessários, e ainda assim alguns falham. Tentar de novo ajuda em um soluço. Não cria capacidade.

O modo **adaptativo** aprende o ritmo e se segura antes de pedir. Ele serve para robôs e cargas em lote. A documentação não o recomenda como padrão geral, porque ele também atrasa o primeiro pedido, e em uma tela com gente esperando isso aparece.

## A cura de verdade: pedir menos

```py cache.py
import time
import boto3
from falso import URL, estado, zera

ssm = boto3.client("ssm", endpoint_url=URL)
guardado, vence = None, 0

def frete():
    global guardado, vence
    if time.time() > vence:                                   # busca uma vez e vale por 60 segundos
        guardado = ssm.get_parameter(Name="/quitanda/frete")["Parameter"]["Value"]
        vence = time.time() + 60
    return guardado

zera()
for _ in range(200):
    frete()
print("200 usos, pedidos enviados:", estado["pedidos"])
```

O resultado:

```text saída
200 usos, pedidos enviados: 1
```

Na Lambda, essas variáveis ficam **fora** do handler, e cada ambiente aquecido reusa. A AWS oferece isso pronto, em uma extensão para Parameter Store e Secrets Manager.

```ramos
Por que peço tanto?
Busco o mesmo valor várias vezes -> guarde em memória por um minuto
Pergunto "já terminou?" em laço -> troque por um evento, ou espere com intervalo crescente
Mando um por um -> use a versão em lote, como SendMessageBatch
Mil funções acordam no mesmo segundo -> ponha uma fila na frente e limite a concorrência
Já fiz tudo isso -> peça aumento, com o número que mediu
```

## Achar quem está pedindo

O limite é da **conta e da região**. Quem sofre o erro nem sempre é quem o causa: um painel de monitoramento que consulta tudo a cada cinco segundos pode derrubar a sua publicação.

- **CloudTrail**: filtre por `errorCode` igual a `ThrottlingException` ou `Client.RequestLimitExceeded` e agrupe por quem chamou.
- **CloudWatch**: cada serviço tem a sua métrica: `Throttles` na Lambda, `ThrottledRequests` no DynamoDB.
- **Service Quotas**: mostra o limite atual e, para vários deles, o uso. Crie um alarme em 80%.

## Sobre as novas tentativas

Os SDKs da AWS já tentam de novo sozinhos. Duas consequências:

1. **Não ponha outro laço por cima.** Três tentativas suas vezes três do SDK são nove pedidos.
2. Os SDKs têm um **orçamento de tentativas**: quando quase tudo falha, eles param de insistir.

Em 2026 a AWS revisou esse comportamento, com esperas diferentes para throttling e para soluço de rede. Ele ainda precisa ser ligado, com `AWS_NEW_RETRIES_2026=true`, até virar o padrão. O [porquê do sorteio](/conceitos/retry-backoff-e-jitter-segundo-a-aws) tem artigo próprio.

> [!atencao] O aumento que esconde o defeito
>
> Um laço infinito chama o DynamoDB mil vezes por segundo, o limite freia, e alguém pede aumento. O freio sai, e a fatura entra. Antes de pedir, responda: **quantas chamadas por pedido de cliente** eu faço? Se o número é 40, o problema não é o limite.
