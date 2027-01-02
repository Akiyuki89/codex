> [!definicao]
>
> A AWS mede a CPU da sua função, e não sabe o que é uma cesta. **Métrica própria** é o número que só você pode dar. O **EMF** (*Embedded Metric Format*) é um jeito de mandá-la dentro de uma linha de log em JSON, com um pedaço chamado `_aws` que diz ao CloudWatch: "este campo aqui também é métrica".

> [!analogia] O canhoto da comanda
>
> O garçom escreve a comanda para a cozinha. No rodapé há um **canhoto** com o valor. No fim do dia, o caixa soma os canhotos e sabe quanto vendeu, sem ter pedido nada a mais ao garçom durante o almoço. A comanda inteira continua guardada, para quando alguém reclamar do suco.

```animacao
canhoto-da-comanda-aws
```

## O jeito direto, e o preço dele

A chamada `put-metric-data` funciona, e dentro de uma função que atende clientes ela custa três coisas:

- **tempo**: o cliente espera uma ida e volta a mais;
- **falha**: se ela der erro, o que fazer com a venda que já foi feita?
- **dinheiro**: cada mil chamadas têm preço, além da métrica.

No EMF, a função só escreve uma linha, o que ela já faria.

## A linha por dentro

```py emf.py
import json, time

def metrica(nome, valor, unidade="Count", dimensoes=None, **detalhes):
    dimensoes = dimensoes or {}
    print(json.dumps({
        "_aws": {
            "Timestamp": int(time.time() * 1000),
            "CloudWatchMetrics": [{
                "Namespace": "Quitanda",
                "Dimensions": [list(dimensoes)],
                "Metrics": [{"Name": nome, "Unit": unidade}],
            }],
        },
        nome: valor, **dimensoes, **detalhes,
    }, ensure_ascii=False))

metrica("CestasVendidas", 2, dimensoes={"Loja": "centro"}, pedido=1482, cupom="VERAO")
```

```json a linha, aberta para leitura
{
  "_aws": {
    "Timestamp": 1798884000000,
    "CloudWatchMetrics": [
      {
        "Namespace": "Quitanda",
        "Dimensions": [
          [
            "Loja"
          ]
        ],
        "Metrics": [
          {
            "Name": "CestasVendidas",
            "Unit": "Count"
          }
        ]
      }
    ]
  },
  "CestasVendidas": 2,
  "Loja": "centro",
  "pedido": 1482,
  "cupom": "VERAO"
}
```

Na função real ela sai em uma linha só. Três papéis convivem ali:

| Campo | Vira |
|---|---|
| `CestasVendidas` | a métrica |
| `Loja` | a dimensão |
| `pedido`, `cupom` | só texto no log, pesquisável no [Logs Insights](/conceitos/logs-e-logs-insights-no-cloudwatch) |

O `pedido` tem um valor diferente a cada venda. Como dimensão, criaria milhares de métricas. Como campo solto, não custa nada além da própria linha. Essa é a melhor parte do formato.

## Com a biblioteca pronta

Em Python, TypeScript, Java e .NET, o [Powertools](/conceitos/powertools-for-aws-lambda) escreve esse JSON por você e junta várias métricas em uma linha:

```py funcao.py
from aws_lambda_powertools import Metrics
from aws_lambda_powertools.metrics import MetricUnit

metrics = Metrics(namespace="Quitanda", service="loja")

@metrics.log_metrics
def handler(evento, contexto):
    metrics.add_metric(name="CestasVendidas", unit=MetricUnit.Count, value=evento["cestas"])
    metrics.add_metadata(key="pedido", value=evento["pedido"])
    return {"ok": True}
```

```json a linha que ela escreveu
{"_aws": {"Timestamp": 1798884000000, "CloudWatchMetrics": [{"Namespace": "Quitanda", "Dimensions": [["service"]], "Metrics": [{"Name": "CestasVendidas", "Unit": "Count"}]}]}, "service": "loja", "pedido": 1482, "CestasVendidas": [2.0]}
```

Repare que o valor saiu entre colchetes. O formato aceita uma lista de até 100 valores, e a biblioteca a usa sempre.

## Onde funciona

```ramos
Quem lê o EMF?
Lambda -> Nada a fazer. Um print já chega ao CloudWatch Logs
ECS ou EC2 -> Os registros precisam ir para o CloudWatch Logs, pelo agente ou pelo driver de log
Grupo da classe Essentials -> Não funciona. Nenhuma métrica é criada
```

Um JSON inválido, ou com `Dimensions` citando um campo que não existe, **não dá erro**: a linha entra no log, e a métrica não nasce. Se o gráfico não aparece em alguns minutos, comece por aí.

## Limites e custo

- até 100 métricas por linha e até 30 dimensões por conjunto;
- a linha inteira com no máximo 1 MB;
- um campo `"StorageResolution": 1` na métrica a torna de alta resolução, de segundo em segundo.

Você paga a linha de log e a métrica criada. Doze métricas de negócio, com três milhões de linhas de 400 bytes:

```text um mês
CloudWatch, métricas próprias  12 métricas  US$      3,60
as linhas do EMF                   1,20 GB  US$      1,08
---------------------------------------------------------
Total do mês                                US$      4,68
```

Preços de São Paulo em janeiro de 2027.

## Quais métricas criar

Comece com três, e pense em quem vai olhar:

1. **Vendas concluídas.** Se cair a zero em um horário de movimento, algo quebrou, mesmo com todos os servidores verdes.
2. **Recusas, por motivo.** Poucos motivos, fixos, como dimensão.
3. **Idade do trabalho mais velho na fila.** Diz se o sistema está dando conta.

Uma métrica que ninguém olha nem usa em alarme é só custo.

> [!nao] E o OpenTelemetry?
>
> Para métricas novas, a documentação já recomenda o envio por [OpenTelemetry](/conceitos/instrumentar-com-opentelemetry-na-aws). O EMF continua mantido e segue sendo o caminho mais curto dentro da Lambda.

> [!atencao] Contar duas vezes
>
> Uma função pode rodar de novo com a mesma mensagem, e "cestas vendidas" conta a venda duas vezes. Para um gráfico, a diferença não importa. Para o **fechamento do caixa**, importa muito. Métrica serve para ver tendência. Dinheiro se soma no banco de dados.
