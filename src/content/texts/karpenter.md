> [!analogia] O motorista de mudança
>
> Em vez de ter uma frota parada, ele olha **o que há para levar** e chama o caminhão do tamanho certo. Se duas cargas cabem em um só, dispensa o outro.

```animacao
caminhao-do-tamanho-certo
```

```yaml
apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: geral
spec:
  template:
    spec:
      nodeClassRef:
        group: karpenter.k8s.aws
        kind: EC2NodeClass
        name: geral
      requirements:
        - key: karpenter.sh/capacity-type
          operator: In
          values: [spot, on-demand]
        - key: karpenter.k8s.aws/instance-category
          operator: In
          values: [c, m, r]
        - key: karpenter.k8s.aws/instance-generation
          operator: Gt
          values: ["5"]
      expireAfter: 336h              # troca a máquina a cada 14 dias
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 5m
    budgets:
      - nodes: "10%"                 # no máximo 10% por vez
  limits:
    cpu: "200"                       # o teto de gasto
---
apiVersion: karpenter.k8s.aws/v1
kind: EC2NodeClass
metadata:
  name: geral
spec:
  role: KarpenterNodeRole-loja
  amiSelectorTerms:
    - alias: al2023@latest           # em produção, fixe uma versão
  subnetSelectorTerms:
    - tags: { karpenter.sh/discovery: loja }
  securityGroupSelectorTerms:
    - tags: { karpenter.sh/discovery: loja }
```

## Por que ele remove a sua máquina

| Motivo | Quer dizer |
| --- | --- |
| **Consolidação** | Os pods cabem em menos, ou em algo mais barato |
| **Drift** | A configuração mudou, e a máquina ficou para trás |
| **Expiração** | Passou do `expireAfter` |
| **Interrupção** | A AWS vai tomar a spot em 2 minutos |

Nos dois primeiros, ele respeita o PDB. Para proteger um trabalho longo, anote o pod com `karpenter.sh/do-not-disrupt: "true"`.

> [!atencao] Só um ou dois tipos de máquina
>
> Com spot, isso é pedir para ficar sem. Quanto **mais opções**, menor a chance de todas acabarem juntas.

> [!nao] Sem `limits`
>
> Um Deployment com 5.000 réplicas por engano vira 5.000 réplicas **pagas**.
