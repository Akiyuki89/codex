> [!definicao]
>
> A fatura do [EKS](/conceitos/criar-um-cluster-no-eks) diz "três máquinas m8g.xlarge". Quem gastou? O time da loja, o do estoque e o de dados rodam **juntos** nelas. Para responder, é preciso dividir o preço de cada máquina pelos pods que passaram por ela. A AWS faz essa conta com o **split cost allocation data**.

> [!analogia] A conta de luz da república
>
> Quatro estudantes dividem a casa, e a conta vem em **um** papel só. Dividir por quatro parece justo, até alguém comprar um aquecedor. O combinado melhor: cada um paga pelo que **reservou** ou pelo que **gastou**, o que for maior. Quem pediu uma tomada de chuveiro e nunca usou também paga, porque ocupou o lugar. Falta decidir quem paga a luz do **corredor**.

```animacao
conta-de-luz-da-republica-aws
```

## A conta, passo a passo

Uma máquina tem CPU e memória, e um preço só. A AWS separa usando a proporção de preços do Fargate: um vCPU vale **nove** vezes um gigabyte. Depois, para cada pod, toma o **maior** entre reserva e uso.

```py rateio.py
from collections import defaultdict
PRECO, VCPU, GB = 0.28612, 4, 16                  # m8g.xlarge em São Paulo, por hora
unidade = PRECO / (9 * VCPU + 1 * GB)
por_vcpu, por_gb = 9 * unidade, unidade

pods = [  # namespace, vCPU reservado, usado, GB reservado, usado
    ("loja",    1.0, 0.3, 2, 1.5),
    ("loja",    1.0, 0.2, 2, 1.0),
    ("estoque", 0.5, 0.9, 1, 1.2),
    ("dados",   0.2, 0.1, 6, 2.0),
]
conta = defaultdict(float); cpu = mem = 0
for nome, rc, uc, rm, um in pods:
    c, m = max(rc, uc), max(rm, um)
    conta[nome] += c * por_vcpu + m * por_gb
    cpu += c; mem += m
conta["(sobra)"] = (VCPU - cpu) * por_vcpu + (GB - mem) * por_gb

print(f"1 vCPU: {por_vcpu:.4f}   1 GB: {por_gb:.4f} por hora")
for nome, v in conta.items():
    print(f"{nome:<9}{730 * v:>8.2f} por mês {v / PRECO:>6.0%}")
```

```text Uma máquina, um mês, em dólares
1 vCPU: 0.0495   1 GB: 0.0055 por hora
loja        88.37 por mês    42%
estoque     37.36 por mês    18%
dados       31.33 por mês    15%
(sobra)     51.82 por mês    25%
```

A loja paga pelos 2 vCPUs que **reservou** e quase não usa. Essa é a graça do método: o valor cai no dia em que ela corrigir o [request](/conceitos/requests-e-limits). O estoque usa mais do que pediu, e paga pelo que usou.

## Ligar na AWS

Não há o que instalar no cluster para a forma básica.

**Até o primeiro número**

```fluxo
Preferências | na conta principal, ligar split cost allocation para o EKS
Medida | só reservas, ou reservas e uso real
Exportação | um relatório CUR 2.0 com IDs de recurso, gravado no S3
Espera | até 24 horas
Consulta | Athena ou uma planilha
```

| Medida escolhida | O pod paga por | Precisa de |
| --- | --- | --- |
| *Resource requests* | O que reservou | Nada |
| Prometheus gerenciado | O maior entre reserva e uso | Um coletor, cobrado à parte |
| Container Insights | O maior entre reserva e uso | O agente do CloudWatch, cobrado à parte |

Na primeira opção, **pod sem request não aparece**. É o primeiro buraco a fechar. O relatório vem com etiquetas prontas, como `aws:eks:namespace`, `aws:eks:deployment` e `aws:eks:cluster-name`. Só a conta principal da organização liga o recurso.

Uma consulta no [Athena](/conceitos/particoes-parquet-e-custo-no-athena), com as colunas do CUR 2.0:

```sql por-time.sql
SELECT resource_tags['aws_eks_namespace'] AS time,
       ROUND(SUM(split_line_item_split_cost), 2)  AS usado,
       ROUND(SUM(split_line_item_unused_cost), 2) AS parte_da_sobra
FROM cur
WHERE billing_period = '2026-12'
  AND split_line_item_parent_resource_id <> ''
GROUP BY 1
ORDER BY 2 DESC
```

Ela não foi executada aqui. Confira nomes de colunas e de etiquetas na sua exportação, porque mudam entre a versão antiga e a nova do relatório.

## A sobra

A AWS reparte o que ficou vazio na proporção do que cada um usou, na coluna de *unused cost*. É uma escolha, e não a única:

| | Efeito |
| --- | --- |
| Repartir entre os times | A soma fecha com a fatura. O time paga por decisão que não é dele |
| Deixar com a plataforma | Quem cuida dos nós tem motivo para apertar |
| Mostrar à parte | Todos enxergam o desperdício. Bom começo |

O mesmo vale para o preço fixo do cluster, os balanceadores, o NAT, os registros e os pods de sistema. Nenhum deles cabe em um namespace. Use [etiquetas](/conceitos/etiquetas-de-alocacao-na-aws) onde der, e uma regra combinada para o resto.

## As regras no cluster

Sem nome e sem reserva, não há rateio. Um `LimitRange` dá um valor padrão a quem esquece, e uma `ResourceQuota` põe um teto por time:

```yaml time-loja.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: loja
  labels:
    time: loja
    centro-de-custo: "1042"
---
apiVersion: v1
kind: LimitRange
metadata:
  name: padrao
  namespace: loja
spec:
  limits:
    - type: Container
      defaultRequest: { cpu: 100m, memory: 128Mi }
      default: { memory: 256Mi }
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: teto
  namespace: loja
spec:
  hard:
    requests.cpu: "8"
    requests.memory: 16Gi
```

Passou do teto, a criação é recusada: `exceeded quota: teto, requested: requests.cpu=2, used: requests.cpu=7, limited: requests.cpu=8`.

## Outras ferramentas

```ramos
O que eu preciso?
Um número por time, uma vez por mês -> O split cost allocation da AWS
Ver agora, com sugestões de ajuste -> Kubecost ou OpenCost, dentro do cluster
Pods no Fargate -> Já vêm separados na fatura, sem rateio
Contabilidade por cliente, e não por time -> Medir no programa
```

O OpenCost é de código aberto e dá estimativas pelo preço de tabela. O relatório da AWS usa o preço que você **pagou**, já com reservas e *Savings Plans*. Os dois não batem, e está certo.

## Mostrar antes de cobrar

Comece só **mostrando** (*showback*), por dois ou três meses. Os números terão buracos, e cobrar cedo demais transforma a conversa em briga. Depois, com os buracos fechados, a cobrança interna (*chargeback*) faz sentido, se a empresa trabalhar assim.

Três números por time, todo mês, bastam: quanto custou, quanto do que reservou foi usado, e quanto custou **por pedido** vendido. O terceiro separa crescimento de desperdício.

> [!nao] Um cluster por time não resolve
>
> Parece mais claro, e multiplica o preço fixo, as sobras e o trabalho de atualizar. Separe clusters por risco, e não por contabilidade.

> [!atencao] Cuidado com a média
>
> Um time pode ter 20% de uso médio e 95% no pico do sábado. Antes de cortar a reserva dele, olhe o pior dia do mês, e não só a média.
