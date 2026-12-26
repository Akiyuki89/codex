> [!definicao]
>
> Um **processor** trata os dados entre a entrada e a saída: limita, enriquece, filtra, apaga e agrupa.

> [!analogia] A esteira do aeroporto
>
> Primeiro, o segurança controla **quanta gente entra**. Depois, alguém confere documentos e retira o que é proibido. Só no fim, todos sobem no mesmo ônibus.
>
> Colocar o ônibus antes da revista obriga a descer todo mundo de novo.

```animacao
ordem-dos-processors
```

## Os três que quase todo mundo usa

```yaml
processors:
  memory_limiter:
    check_interval: 1s
    limit_percentage: 80
    spike_limit_percentage: 20

  resource:
    attributes:
      - key: deployment.environment.name
        value: producao
        action: upsert

  batch:
    timeout: 5s
    send_batch_size: 8192
```

| Processor | O que faz | Sem ele |
| --- | --- | --- |
| `memory_limiter` | Recusa dados quando a memória aperta | O processo morre e leva a fila junto |
| `resource` | Acrescenta ou corrige quem enviou | Ninguém sabe de que ambiente veio |
| `batch` | Junta em lotes | Uma requisição de rede para cada punhado |

## A ordem recomendada

```fluxo
memory_limiter
Amostragem e filtros
Enriquecer e limpar atributos
batch
```

## Quando o memory_limiter recusa

Ele responde ao SDK “agora não”. O SDK espera e tenta de novo por alguns segundos. É melhor atrasar um pouco do que derrubar o Collector inteiro.

> [!atencao] O limite é da memória do contêiner
>
> `limit_percentage` olha o limite definido no contêiner. Sem limite definido, ele calcula sobre a **máquina inteira**. Defina o limite de memória no Compose ou no Kubernetes.
