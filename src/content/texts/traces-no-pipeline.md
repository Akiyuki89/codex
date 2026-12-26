> [!definicao]
>
> **CI/CD observável** é aplicar traces e métricas ao próprio pipeline: quanto demora, onde quebra e se está piorando.

> [!analogia] A corrida de revezamento
>
> O time perdeu a prova por dez segundos. Olhar só o tempo final não ajuda. Você precisa do tempo de **cada corredor** e de cada passagem de bastão.

```animacao
revezamento-do-pipeline
```

## Como o pipeline vira trace

| No pipeline | No trace |
| --- | --- |
| A execução inteira | Span raiz |
| Job | Filho |
| Passo | Neto |
| Passo que falhou | Span com erro |

## Com o otel-cli

O `otel-cli` é um programa pequeno que executa um comando e cria um span com a duração dele:

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf

otel-cli exec --service ci --name "npm test" -- npm test
```

Ele devolve o **mesmo código de saída** do comando. Se o teste falha, o passo falha, e o span fica com erro.

Para ligar os passos, o comando de dentro recebe a variável `TRACEPARENT`:

```bash
otel-cli exec --service ci --name pipeline -- bash -c '
  otel-cli exec --service ci --name lint  -- npm run lint
  otel-cli exec --service ci --name teste -- npm test
  otel-cli exec --service ci --name build -- npm run build
'
```

O resultado é uma árvore com `pipeline` na raiz e três filhos.

## O que medir

| Métrica | A pergunta |
| --- | --- |
| Duração, no percentil 95 | Quanto o time espera? |
| Tempo na fila | Faltam máquinas? |
| Taxa de falha por etapa | Onde mais quebra? |
| Testes que passam ao repetir | Quais são instáveis? |
| Do commit até a produção | Quanto demora para entregar? |

> [!sim] Nomes combinados também existem aqui
>
> As convenções trazem `cicd.pipeline.name`, `cicd.pipeline.result` e `cicd.pipeline.task.name`. Ainda são candidatas a estáveis, então podem mudar.
