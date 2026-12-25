> [!analogia] A ambulância
>
> No trânsito parado, todos abrem caminho para ela. Se **todo carro** ligar a sirene, ninguém anda.

```yaml
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: critico
value: 100000
description: Pagamento e login
---
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: lote
value: -10
preemptionPolicy: Never        # espera a vez, não derruba ninguém
description: Relatórios e importações
```

No pod: `priorityClassName: critico`.

## A cadeira reservada

Um truque para picos: suba pods que não fazem **nada**, com prioridade negativa, só ocupando lugar.

```fluxo
Pods de reserva ocupam uma máquina
Chega um pico de verdade
Os de reserva são expulsos na hora
O autoscaler cria outra máquina com calma
```

> [!atencao] Prioridade não é QoS
>
> **Prioridade** decide quem entra quando falta lugar. **QoS** pesa quando falta memória na máquina. São duas filas diferentes.

> [!nao] `system-cluster-critical` na sua API
>
> É para peças do cluster, como o CoreDNS. A sua API não pode expulsar o DNS de que ela depende.
