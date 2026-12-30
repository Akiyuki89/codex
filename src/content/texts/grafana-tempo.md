> [!definicao]
>
> Um **trace** (rastro) é o registro do caminho de **um** pedido pelo sistema. Cada etapa é um **span**, com nome, começo e duração. O **Tempo** é o banco de dados do Grafana que guarda esses rastros.

> [!analogia] O comprovante de cada balcão
>
> Você foi tirar um documento e levou três horas. Em cada balcão carimbaram **a hora de entrada e a de saída**. Olhando os carimbos: cinco minutos na triagem, dez na foto e **duas horas e meia** na assinatura. Agora se sabe com quem reclamar.

```animacao
carimbo-de-cada-balcao
```

## Ler um trace

Um pedido rápido na pizzaria:

```text saída
POST /pedidos           ████████████████████████████████████     95 ms
  conferir estoque      █████                                    12 ms
  cobrar no banco            █████████████████████████████       76 ms
  gravar pedido                                          ███      7 ms
```

E um lento:

```text saída
POST /pedidos           ████████████████████████████████████    764 ms
  conferir estoque      █                                        10 ms
  cobrar no banco       ███████████████████████████████████     744 ms
  gravar pedido                                            █     10 ms
```

A primeira linha é o pedido inteiro. As outras são as etapas, recuadas. A posição da barra diz **quando** começou, e o comprimento, **quanto** durou.

No lento, quase tudo está em `cobrar no banco`. A métrica dizia “está lento”. O trace diz **onde**. E a culpa nem é da pizzaria.

O que mais olhar:

- **Espaço vazio** entre barras: o programa fez algo que ninguém mediu.
- **Escadinha** de dezenas de barras iguais: uma consulta ao banco para cada item, o famoso N+1.
- **Barras lado a lado**: etapas em paralelo.

## Como chega ao Tempo

O programa cria os spans com a biblioteca do [OpenTelemetry](/conceitos/opentelemetry-em-cada-linguagem) e os envia pelo protocolo **OTLP**, nas portas 4317 ou 4318. Em muitas linguagens, HTTP e banco de dados são medidos sem escrever nada.

Quando um serviço chama outro, o número do trace vai junto, em um cabeçalho chamado `traceparent`. É isso que junta as etapas de dez programas em um rastro só.

## Uma configuração pequena

```yaml tempo.yaml
server:
  http_listen_port: 3200

distributor:
  receivers:
    otlp:
      protocols:
        http:
          endpoint: "0.0.0.0:4318"
        grpc:
          endpoint: "0.0.0.0:4317"

storage:
  trace:
    backend: local
    wal:
      path: /var/tempo/wal
    local:
      path: /var/tempo/blocks
```

O Tempo não tem índice de texto nem banco ao lado. Em produção, `backend: s3` guarda os blocos em armazenamento barato.

## Procurar com TraceQL

A consulta descreve um **span** entre chaves:

```promql
{ status = error && duration > 600ms }
```

```text saída
5a0f2f3262ed4e451f3008ccfe780e89  POST /pedidos  758 ms
39537a90cfb50d113b769e3fd3408a1e  POST /pedidos  755 ms
53cbde94c599ecf8b1493fa2eced1ac3  POST /pedidos  780 ms
```

A primeira coluna é o número do trace. Outras perguntas:

| TraceQL | Procura |
| --- | --- |
| `{ span.http.route = "/pedidos" }` | uma rota |
| `{ span.pizzaria.sabor = "portuguesa" }` | um atributo seu |
| `{ name = "cobrar no banco" && duration > 1s }` | uma etapa lenta |
| `{ resource.service.name = "pizzaria" }` | um serviço |
| `{ } \| count() > 20` | rastros com muitas etapas |

O segundo exemplo só funciona porque o programa **anotou** o sabor. Atributos do negócio valem ouro: plano do cliente, tipo de entrega, quantidade de itens. Só não ponha nome, e-mail ou CPF.

## Guardar tudo?

Uma API com 500 pedidos por segundo produz 43 milhões de traces por dia, quase todos iguais e sem graça. Por isso se faz **amostragem** (*sampling*):

- **No começo** (*head*): sorteia 5% dos pedidos. É simples e barato, e perde a maioria dos erros.
- **No fim** (*tail*): o coletor espera o pedido terminar e decide: **todos os erros, todos os lentos** e 5% do resto. É o melhor, e gasta memória no coletor.

Se usar amostragem, **não conte** pedidos pelos traces. Para contar, existe a métrica.

## Ligar com o resto

O número do trace também está no log. No Grafana, configure as fontes para que ele vire um **link**: da linha do log ao trace, e do trace aos logs daquele pedido. E o gráfico de demora pode apontar para um trace, com [exemplars](/conceitos/exemplars).

> [!nao] Demora alguns segundos para achar
>
> Um trace novo pode ser aberto na hora pelo número. Na **busca**, ele leva alguns segundos até aparecer. Não conclua que se perdeu.

> [!atencao] Comece pela borda
>
> Meça primeiro a entrada do pedido e as chamadas para fora: banco, pagamento, outra API. Quase sempre a resposta está aí, e são poucas linhas de código.
