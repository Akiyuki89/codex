> [!definicao]
>
> No Kubernetes, a pergunta é **quantos Collectors e perto de quem**: um por **pod**, um por **nó** ou alguns **centrais**.

> [!analogia] Onde fica a portaria
>
> **Sidecar:** um porteiro na porta de cada apartamento. **DaemonSet:** um porteiro por prédio. **Deployment:** uma central de segurança do bairro.

```animacao
porteiros-do-cluster
```

## Fazendo a conta

Cluster com 10 nós e 200 pods, cada Collector usando 100 MB:

| Topologia | Collectors | Memória |
| --- | --- | --- |
| Sidecar | 200 | 20 GB |
| DaemonSet | 10 | 1 GB |
| Deployment com 3 cópias | 3 | 300 MB |

## Escolhendo

| Situação | Topologia |
| --- | --- |
| Ler logs dos contêineres | DaemonSet |
| Medir os nós | DaemonSet |
| Amostragem pela cauda | Deployment ou StatefulSet |
| Um pod com regra ou credencial própria | Sidecar |
| Nós sem acesso, como em plataformas sem servidor | Sidecar |

## Pedindo um sidecar ao Operator

Crie um `OpenTelemetryCollector` com `mode: sidecar` no mesmo namespace e anote o pod:

```yaml
spec:
  template:
    metadata:
      annotations:
        sidecar.opentelemetry.io/inject: "true"
```

O contêiner `otc-container` aparece dentro do pod. A aplicação passa a enviar para `localhost`. No teste, ele entrou como **init container que continua rodando**: por isso, sobe antes da aplicação e termina depois dela.

> [!atencao] A anotação vai no modelo do pod
>
> Ela fica em `spec.template.metadata`, e não no `metadata` do Deployment. No lugar errado, **nada acontece e nenhum erro aparece**.
