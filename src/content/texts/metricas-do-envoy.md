> [!definicao]
>
> Além das métricas padrão, o Envoy mantém contas **internas**: conexões abertas, tentativas repetidas, filas cheias, trocas de configuração. O Istio desliga a maior parte delas, porque são milhares por pod.

> [!analogia] O prontuário e a pulseira
>
> Na pulseira do paciente há nome, sala e alergia: o que **todos** precisam ver. No prontuário há duzentas páginas. Ninguém gruda o prontuário na pulseira. Quando algo não se explica, o médico **pede o exame certo**, daquele paciente.

```animacao
prontuario-e-pulseira-istio
```

## O que já vem ligado

```bash
kubectl exec deploy/site -c istio-proxy -- pilot-agent request GET stats/prometheus |
  grep '^# TYPE envoy_' | awk '{print $3}' | sed -E 's/_[^_]+$//' | cut -d_ -f1-3 | sort | uniq -c
```

```text famílias de métricas do Envoy, de fábrica
    162 envoy_cluster
     21 envoy_listener
     25 envoy_server
      9 envoy_workload
```

São as que interessam ao próprio Istio: o estado do proxy e a conversa dele com o istiod. Sobre a conversa com o `pedidos` não há nada em `envoy_`.

## Ligar o exame certo

Queremos saber, no `site`, quantas conexões ele abre com cada destino e quantas repetições faz:

```bash
kubectl patch deployment site -p '{"spec":{"template":{"metadata":{"annotations":{
  "proxy.istio.io/config": "proxyStatsMatcher:\n  inclusionRegexps:\n  - \"cluster\\\\.outbound.*(upstream_cx_total|upstream_rq_retry|pending_overflow).*\""
}}}}}'
```

É mais legível em um arquivo, dentro do molde do pod:

```yaml trecho
metadata:
  annotations:
    proxy.istio.io/config: |
      proxyStatsMatcher:
        inclusionRegexps:
          - "cluster\\.outbound.*(upstream_cx_total|upstream_rq_retry|pending_overflow).*"
```

O pod precisa **renascer**: essa lista é lida quando o proxy sobe. Depois de alguns pedidos ao `pedidos`, metade deles com erro 503:

```bash
kubectl exec deploy/site -c istio-proxy -- pilot-agent request GET stats/prometheus |
  grep '^envoy_cluster_upstream' | grep 'pedidos'
```

```text saída
envoy_cluster_upstream_cx_total{... pedidos ...} 2
envoy_cluster_upstream_rq_pending_overflow{... pedidos ...} 0
envoy_cluster_upstream_rq_retry{... pedidos ...} 0
envoy_cluster_upstream_rq_retry_backoff_exponential{... pedidos ...} 0
envoy_cluster_upstream_rq_retry_backoff_ratelimited{... pedidos ...} 0
envoy_cluster_upstream_rq_retry_limit_exceeded{... pedidos ...} 0
envoy_cluster_upstream_rq_retry_overflow{... pedidos ...} 0
envoy_cluster_upstream_rq_retry_success{... pedidos ...} 0
```

Há também o comando `istioctl experimental envoy-stats deploy/site`, que traz a mesma página sem o `kubectl exec`.

## As que mais ajudam

| Métrica | Pergunta que responde |
| --- | --- |
| `envoy_cluster_upstream_rq_pending_overflow` | O limite de fila está recusando? |
| `envoy_cluster_upstream_cx_connect_fail` | A conexão nem abre? |
| `envoy_cluster_upstream_rq_retry` | Quantas repetições o proxy fez? |
| `envoy_cluster_outlier_detection_ejections_active` | Há cópia fora por doença? |
| `envoy_server_memory_allocated` | Quanto o proxy usa de memória? |
| `envoy_cluster_manager_cds_update_success` | Ele está recebendo configuração? |

As duas últimas já vêm ligadas. Os nomes completos estão na documentação do Envoy, que é longa: procure pela palavra depois de `cluster.`.

## Para o mesh inteiro?

```ramos
Vale ligar para todos?
Investigando um serviço -> anotação só nele, e tire depois
Um número que virou alerta fixo -> no meshConfig, com uma expressão bem estreita
"Tudo, por garantia" -> não: multiplica memória do proxy e do Prometheus
```

A conta: cada métrica de *cluster* existe **uma vez por destino conhecido**. Um proxy que enxerga 300 serviços e liga vinte métricas cria 6 mil linhas, e isso em **cada pod**. Outra saída é diminuir o que o proxy enxerga, com o recurso [Sidecar](/conceitos/limitar-o-que-o-sidecar-enxerga).

> [!nao] Ligar com `.*` para achar alguma coisa
>
> O Prometheus passa a coletar megabytes por pod a cada quinze segundos, e o primeiro a cair é ele, no meio da sua investigação. Para uma olhada geral, use a [interface de administração](/conceitos/interface-de-administracao-do-envoy), que não guarda nada.

> [!atencao] A pulseira e o prontuário
>
> `istio_*` para o dia a dia, `envoy_*` para investigar. Ligue por `proxyStatsMatcher` no serviço certo, reinicie o pod e desligue quando achar a causa.
