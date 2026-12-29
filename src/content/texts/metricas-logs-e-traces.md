> [!definicao]
>
> São os três tipos mais comuns de **telemetria**. **Métrica** é um número medido ao longo do tempo. **Log** é o registro escrito de um acontecimento. ***Trace***, ou rastro, é o caminho que um pedido percorreu, com a duração de cada etapa.

> [!analogia] O caixa, a comanda e o motoboy
>
> No fim da noite, o **caixa** diz: foram 212 pizzas. É a métrica. A **comanda** número 87 diz: calabresa, sem cebola, mesa 4. É o log. E o **aplicativo do motoboy** mostra o trajeto: saiu às 20h10, parou 9 minutos no farol, chegou às 20h31. É o trace. São três retratos da mesma noite.

```animacao
caixa-comanda-e-motoboy
```

## Um pedido, três retratos

Vamos fazer um único pedido e olhar o que a API da Nina deixou de cada tipo:

```bash
curl -d '{"sabor":"calabresa"}' localhost:8000/pedidos
```

```json resposta
{"pedido": 4778, "sabor": "calabresa"}
```

**A métrica.** Um contador que valia 0 agora vale 1:

```text saída
http_requests_total{metodo="POST",rota="/pedidos",status="201"} 1.0
```

O pedido em si sumiu. Não dá para saber quem comprou nem o que pediu. Em troca, o número custa quase nada.

**O log.** Uma linha com os detalhes daquele acontecimento:

```json saída
{"hora": "22:00:57", "nivel": "info", "rota": "/pedidos", "status": 201, "ms": 109, "trace_id": "d79ad3b7b51ae060a2ac8ec238b6aa80"}
```

**O trace.** As etapas, em ordem, com o tempo de cada uma. Cada etapa é chamada de ***span***:

```text saída
POST /pedidos  109 ms
  conferir estoque  9 ms
  cobrar no banco  89 ms
  gravar pedido  10 ms
```

Repare no `trace_id` dentro do log. É o mesmo número que identifica o trace. Por ele você salta de um para o outro.

## Quanto pesa cada um

Um pedido não diz muito. E mil?

```text saída
requisições: 1001
logs:        132033 bytes
traces:      127994 bytes
métrica:     281 bytes
```

Logs e traces crescem **a cada pedido**. A métrica quase não muda de tamanho: com mil ou com um milhão de pedidos, ela é o mesmo punhado de linhas, com números maiores.

É por isso que dá para guardar meses de métricas e só alguns dias de logs.

## O que cada um responde

| Pergunta | Quem responde |
| --- | --- |
| Quantos pedidos falharam na última hora? | métrica |
| Está pior do que na sexta passada? | métrica |
| O que aconteceu com o pedido da dona Marta? | log |
| Qual era a mensagem de erro? | log |
| Por que esse pedido levou 6 segundos? | trace |
| Qual dos cinco serviços atrasou? | trace |

## Qual ferramenta guarda o quê

- **Métricas:** Prometheus. É o centro desta trilha.
- **Logs:** Loki, Elasticsearch e outros.
- **Traces:** Tempo, Jaeger e outros.
- **Para ver os três juntos:** Grafana.

Para emitir os três com a mesma biblioteca existe o [OpenTelemetry](/conceitos/o-que-e-opentelemetry), um padrão aberto que quase todas as ferramentas aceitam.

## Por onde começar

1. **Logs** você já tem: todo programa escreve algo. Troque as frases soltas por campos separados, como no exemplo acima.
2. **Métricas** vêm em seguida. São baratas e são a base dos avisos.
3. **Traces** fazem mais diferença quando um pedido passa por **vários serviços**. Com um só, dá para adiar.

Fala-se também em um quarto tipo, os **perfis**: um retrato de qual função do código gasta mais processador ou memória. É uma lupa para depois que o trace aponta a etapa.

> [!nao] Contar coisas procurando no log
>
> “Quantos erros hoje?” feito com busca em texto lê gigabytes para devolver um número. Se você repete a mesma conta, ela deveria ser uma **métrica**.

> [!nao] Colocar o detalhe do cliente na métrica
>
> Nome, e-mail ou número do pedido como rótulo cria um contador novo para cada pessoa e derruba o Prometheus. Detalhe individual mora no log.

> [!atencao] Log guarda o que você escreve nele
>
> Senha, número de cartão e documento não podem ir para o registro. Ele costuma ser copiado, guardado por meses e lido por muita gente.
