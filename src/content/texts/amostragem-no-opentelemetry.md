> [!definicao]
>
> **Amostrar** é guardar só uma parte dos traces. O desafio é não jogar fora os que explicam os problemas.

> [!analogia] O fiscal da fábrica
>
> **No começo da esteira:** pega 1 em cada 10 produtos, sem saber quais têm defeito. **No fim da esteira:** espera ficar pronto, separa **todos os defeituosos** e uma amostra dos bons. Dá mais trabalho e exige espaço para esperar.

```animacao
fiscal-da-esteira
```

## A conta que motiva

```text
1.000 requisições por segundo × 5 spans = 5.000 spans por segundo
                                        = 432 milhões por dia
Com 10% de amostragem                   =  43 milhões por dia
```

## No começo: head sampling

```bash
export OTEL_TRACES_SAMPLER=parentbased_traceidratio
export OTEL_TRACES_SAMPLER_ARG=0.1
```

`parentbased` quer dizer: **se quem me chamou já decidiu, eu obedeço**. Sem isso, cada serviço sorteia por conta própria, e os traces ficam pela metade.

## No fim: tail sampling

```yaml
processors:
  tail_sampling:
    decision_wait: 10s
    num_traces: 50000
    policies:
      - name: erros
        type: status_code
        status_code:
          status_codes: [ERROR]
      - name: lentos
        type: latency
        latency:
          threshold_ms: 1000
      - name: um-pouco-do-resto
        type: probabilistic
        probabilistic:
          sampling_percentage: 10
```

Basta **uma** política aceitar para o trace ficar. Enviamos 100 traces normais, 1 com erro e 1 lento. Resultado: o erro e o lento ficaram, com 10 dos normais.

## Comparando

| | Head | Tail |
| --- | --- | --- |
| Decide | No primeiro span | Depois de esperar o trace |
| Garante os erros | Não | Sim |
| Onde roda | Na aplicação | No Collector |
| Memória | Quase nada | Guarda todos os traces durante a espera |

> [!atencao] Tail com mais de uma cópia
>
> Se os spans de um trace se espalham por três Collectors, cada um vê um pedaço e decide errado. Use uma camada na frente com `load_balancing` por `traceID`, como em [Escalar o Collector](/conceitos/escalar-o-collector).

> [!nao] Amostrar e contar
>
> Com 10% de amostragem, “tivemos 30 erros” olhando traces está errado. Para **quantidades**, use métricas.
