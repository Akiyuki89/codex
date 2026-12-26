> [!definicao]
>
> A telemetria de **homologação** serve para descobrir problemas antes. A de **produção** serve para entender o que o cliente viveu. O código é o mesmo, e as **variáveis** mudam.

> [!analogia] Ensaio e estreia
>
> No ensaio, você filma tudo, porque são duas horas e o objetivo é corrigir. Na temporada de cem noites, guarda os melhores momentos e **todos os tombos**.

## O que muda

| | Homologação | Produção |
| --- | --- | --- |
| Ambiente | `homologacao` | `producao` |
| Amostragem | 100% | Erros e lentos, mais uma parte do resto |
| Retenção | Poucos dias | Semanas, ou mais em agregados |
| Dados pessoais | Dados falsos | Limpeza obrigatória no Collector |
| Alertas | Para o canal do time | Para quem está de plantão |

```bash Homologação
export OTEL_RESOURCE_ATTRIBUTES="deployment.environment.name=homologacao,service.version=1.5.0"
export OTEL_TRACES_SAMPLER=always_on
```

```bash Produção
export OTEL_RESOURCE_ATTRIBUTES="deployment.environment.name=producao,service.version=1.5.0"
export OTEL_TRACES_SAMPLER=parentbased_traceidratio
export OTEL_TRACES_SAMPLER_ARG=0.1
```

## A versão é a melhor pista

Com `service.version` em tudo, a pergunta “foi o deploy?” vira uma consulta:

```promql Erros por versão
sum by (service_version) (
  rate(http_server_request_duration_seconds_count{http_response_status_code=~"5.."}[5m])
)
```

**Liberação com telemetria**

```fluxo
Publicar para 5% dos usuários
Comparar erro e duração com a versão anterior
Piorou? Voltar
Igual ou melhor? Liberar para todos
```

> [!atencao] O rótulo precisa existir
>
> `service_version` só aparece na série se o Prometheus promover o atributo do recurso. Acrescente `service.version` em `promote_resource_attributes`.
