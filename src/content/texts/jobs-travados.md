> [!definicao]
>
> Um job **stalled** está marcado como ativo, mas o worker **parou de dar sinal de vida**.

> [!analogia] O crachá que precisa ser batido
>
> A cada 15 segundos, o cozinheiro bate o ponto: "ainda estou neste prato". Se ele some, o gerente passa a comanda para outro.
>
> Mas talvez ele não tenha ido embora. Só estava com as **duas mãos ocupadas** e não conseguiu bater o ponto. Aí saem dois pratos.

## Como a fila percebe

```animacao
trava-que-vence
```

| Opção | Padrão | Para que serve |
| --- | --- | --- |
| `lockDuration` | 30 s | Quanto vale a trava. É renovada na metade |
| `stalledInterval` | 30 s | De quanto em quanto procurar travados |
| `maxStalledCount` | 1 | Quantas vezes o job pode voltar |

No nosso teste, matamos o worker com `SIGKILL`. O job continuou `active` até a trava vencer; então outro worker assumiu e concluiu.

## As duas causas

1. **O processo morreu.** Falta de memória, `kill -9`, máquina desligada. Um [desligamento cuidadoso](/conceitos/desligar-workers) evita boa parte.
2. **A CPU ficou presa.** Uma conta longa impede o Node de renovar a trava. O worker está vivo, e o job **roda em dois lugares**.

> [!nao] Só aumentar o lockDuration
>
> Esconde o sintoma, e um worker morto de verdade demora mais para ser percebido. Se o problema é CPU, leve o trabalho para um [processo separado](/conceitos/worker-do-bullmq).
