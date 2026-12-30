> [!definicao]
>
> **Federação** é um Prometheus coletar **outro** Prometheus. Cada loja tem o seu, com todo o detalhe. Um “global”, na matriz, busca de cada um **alguns totais**.

> [!analogia] O caixa de cada loja e a matriz
>
> No fim do dia, a loja não manda as **notinhas** para a matriz. Manda uma linha: vendeu tanto, em tantos pedidos. Se a matriz quiser saber de uma nota, liga para a loja. Se todas mandassem todas as notas, a matriz se afogaria em papel.

```animacao
fechamento-de-caixa
```

## Preparar o resumo

Em cada loja, uma [recording rule](/conceitos/recording-rules) calcula os totais:

```yaml resumo.yml
groups:
  - name: resumo
    rules:
      - record: loja:pedidos:rate1m
        expr: sum(rate(http_requests_total{rota="/pedidos"}[1m]))
      - record: loja:erros:rate1m
        expr: sum(rate(http_requests_total{rota="/pedidos", status=~"5.."}[1m])) or vector(0)
```

E cada uma se identifica:

```yaml
global:
  external_labels:
    loja: centro
```

## O que sai dali

O endereço `/federate` mostra o **último valor** das séries que você pedir:

```bash
curl -G http://localhost:9091/federate --data-urlencode 'match[]={__name__=~"loja:.*"}'
```

```text saída
# TYPE loja:erros:rate1m untyped
loja:erros:rate1m{instance="",loja="centro"} 0 1798597150861
# TYPE loja:pedidos:rate1m untyped
loja:pedidos:rate1m{instance="",loja="centro"} 0.8292007753947972 1798597150861
```

É uma página de métricas comum, com a **hora** ao lado. O label `loja` veio do `external_labels`, sem ninguém pedir. O `instance` vazio é de propósito: diz ao servidor de cima para não pôr o endereço da loja no lugar.

## O Prometheus de cima

```yaml
global:
  scrape_interval: 2s

scrape_configs:
  - job_name: lojas
    honor_labels: true
    metrics_path: /federate
    params:
      "match[]":
        - '{__name__=~"loja:.*"}'
    static_configs:
      - targets: ["localhost:9091", "localhost:9092"]
```

Lá em cima, as duas lojas juntas, e a soma:

```text saída
loja:pedidos:rate1m{job="lojas", loja="centro"} => 1.1630722828913154
loja:pedidos:rate1m{job="lojas", loja="praia"} => 0.6016412983339596
{} => 1.764713581225275
```

Quantas séries cada um guarda:

```text saída
loja centro   31
loja praia    31
global        14
```

O de cima ficou minúsculo. É esse o objetivo.

## Para que serve o honor_labels

Sem ele, o Prometheus de cima acha que os labels **dele** mandam, e renomeia os originais em caso de conflito. No nosso caso, a mesma consulta daria:

```text saída
loja:pedidos:rate1m{instance="localhost:9091", job="lojas", loja="centro"} => 1.5960306757063805
loja:pedidos:rate1m{instance="localhost:9092", job="lojas", loja="praia"} => 0.8181335284004805
```

Repare no `instance`: é o endereço do Prometheus da loja, e não de quem produziu o número. Com métricas que já têm `job` e `instance`, sem o `honor_labels` os originais viram `exported_job` e `exported_instance`.

## Quando usar, quando não

| Situação | Caminho |
| --- | --- |
| totais de várias regiões em um painel | **federação** |
| levar **todas** as séries para um lugar | [remote write](/conceitos/remote-write) |
| consultar o detalhe de qualquer lugar | [Thanos](/conceitos/thanos) |
| duas ou três lojas, sem somar entre elas | dois data sources no Grafana |

O último é o mais esquecido. O Grafana já mostra vários Prometheus lado a lado, sem peça nova.

## Armadilhas

- `match[]={__name__!=""}` pede **tudo**. A página fica com megabytes, a coleta estoura o tempo, e os dois servidores sofrem.
- Só vem o **último** valor. Com a coleta de cima mais lenta que a de baixo, o detalhe se perde. Por isso levam-se taxas prontas, e não contadores.
- Se a ligação cai, o global tem um **buraco** que não se preenche. A loja continua com tudo.
- Alerta de loja se avalia **na loja**. O global fica para os alertas do conjunto.

> [!nao] Atraso somado
>
> O número passa por duas coletas e uma regra. Com 30 segundos em cada etapa, o de cima está mais de um minuto atrás. Não compare os dois na mesma tela durante um incidente.

> [!atencao] Um passo intermediário bom
>
> Federação não exige instalar nada. É um ótimo começo, e as mesmas recording rules continuam úteis se um dia você mudar para outra solução.
