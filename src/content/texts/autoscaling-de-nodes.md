> [!analogia] As mesas do restaurante
>
> O **HPA** chama mais garçons. O **autoscaler de nodes** aluga o salão ao lado quando não há mais onde colocar mesa, e devolve quando esvazia.

```animacao
salao-ao-lado
```

## Os dois conhecidos

| | Cluster Autoscaler | Karpenter |
| --- | --- | --- |
| **Como cria** | Aumenta um grupo que já existe | Escolhe a máquina certa na hora |
| **Tipos de máquina** | Os que você definiu antes | Uma faixa inteira, com spot |
| **Arruma a casa** | Remove as vazias | Junta pods em menos máquinas |
| **Onde** | Quase toda nuvem | AWS, Azure e outras, por provedor |

## O que impede de remover

- Um PDB que não deixa ninguém sair.
- Pod sem controller, criado à mão.
- Pod com a anotação `cluster-autoscaler.kubernetes.io/safe-to-evict: "false"`, ou `karpenter.sh/do-not-disrupt: "true"`.
- Réplicas espalhadas, uma em cada máquina quase vazia.

> [!atencao] Pod em Pending e nenhuma máquina nova?
>
> Nem todo `Pending` é falta de lugar. Se o motivo é um taint, um disco preso a outra zona ou uma exigência que nenhuma máquina atende, criar mais não resolve, e ele sabe disso.

> [!sim] Spot para o que aguenta cair
>
> Máquina spot custa bem menos e pode ser retomada com 2 minutos de aviso. Ótima para workers e réplicas sem estado. Péssima para o banco.
