> [!analogia] O apartamento com síndico
>
> A AWS cuida do elevador, da portaria e da caixa-d'água (**control plane**). Dentro do apartamento, é com você. No **Auto Mode**, vem também a faxineira.

```ramos
Quem cuida das máquinas?
Você escolhe o tipo, a AWS troca: managed node groups
A AWS cuida de tudo, com regras dela: Auto Mode
Não existe máquina, só o pod: Fargate
```

| | Grupos gerenciados | Auto Mode | Fargate |
| --- | --- | --- | --- |
| **Escolha da máquina** | Você | Automática | Não há |
| **Autoscaler, disco, balanceador** | Você instala | Já vem | Em parte |
| **Entrar na máquina** | Sim | Não | Não |
| **DaemonSet** | Sim | Sim | Não |
| **GPU** | Sim | Sim | Não |
| **Preço** | EC2 | EC2 e uma taxa | Por pod |

## Criar para aprender

```yaml cluster.yaml
apiVersion: eksctl.io/v1alpha5
kind: ClusterConfig
metadata:
  name: loja
  region: sa-east-1
  version: "1.36"
autoModeConfig:
  enabled: true
```

```bash
eksctl create cluster -f cluster.yaml
aws eks update-kubeconfig --name loja --region sa-east-1
kubectl get nodes
eksctl delete cluster -f cluster.yaml     # não esqueça
```

> [!atencao] Suporte estendido vem ligado
>
> Passou dos 14 meses, o cluster **continua**, e o preço por hora do control plane sobe bastante. Quem não quer a surpresa muda a política de upgrade para `STANDARD`. Aí a AWS atualiza sozinha no fim do prazo.

> [!sim] Dá para voltar, por 7 dias
>
> Depois de atualizar a versão do control plane, o EKS permite voltar à anterior por até 7 dias, se as condições forem atendidas. Não substitui testar antes.

> [!nao] Esquecer o cluster de teste ligado
>
> Control plane, NAT Gateway e balanceador cobram por hora, mesmo sem nenhum acesso.
