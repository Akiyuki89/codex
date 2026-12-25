> [!analogia]
>
> Aprender a dirigir no estacionamento foi o projeto anterior. Agora é **estrada, chuva e noite**.

| Projeto | O que constrói | Pronto quando |
| --- | --- | --- |
| **GitOps completo** | Argo CD, dois ambientes, promoção por pull request | Apagou o namespace, e ele voltou sozinho |
| **Entrega progressiva** | Argo Rollouts com análise no Prometheus | Uma versão com 5% de erro volta **sem você** |
| **Workers sob demanda** | KEDA lendo uma fila, de 0 a 30 | 10 mil mensagens, nenhuma perdida ao encolher |
| **O seu operator** | O CRD `Site`, com Kubebuilder | Apagou o Deployment à mão, e ele refez |
| **EKS com Terraform** | VPC, cluster, Karpenter, Pod Identity | Criou e destruiu tudo sem sobras na conta |
| **Dia do caos** | Falhas provocadas, com SLO medido | Um relatório com o que quebrou e o que mudou |

## Dia do caos, em pedaços

- [ ] Apague metade dos pods da API sob carga.
- [ ] Esvazie uma máquina no meio de um deploy.
- [ ] Ponha 3 segundos de atraso no banco.
- [ ] Derrube o CoreDNS por um minuto.
- [ ] Simule uma zona inteira fora, com `cordon` e `drain`.

Para cada um: **o que você esperava**, o que aconteceu e o que vai mudar.

> [!dominio]
>
> Um projeto quebrado e bem explicado vale mais que cinco copiados que funcionam.

> [!nao] EKS sem alerta de gasto
>
> Crie o orçamento com aviso **antes** do cluster. E ponha o `destroy` no calendário.
