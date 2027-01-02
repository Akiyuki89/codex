> [!definicao]
>
> **Combinar os modelos** é olhar o seu uso em **camadas** e pagar cada uma do jeito mais barato que ela aguenta. Nenhum modelo sozinho ganha dos três juntos.

> [!analogia] O poço, a torneira e o caminhão
>
> Na chácara, a água de todo dia vem do **poço**: caro de furar, barato de usar, e ele está lá sempre. Nos dias quentes, abre-se a **torneira** da rua e paga-se o que correu. E para encher a piscina, que não tem pressa, a Jandira espera o **caminhão-pipa** que volta meio cheio e vende barato. Encher a piscina com a torneira seria caro. Cozinhar esperando o caminhão seria loucura.

```animacao
poco-torneira-e-pipa-aws
```

## As três camadas

**Do chão ao topo**

```fluxo
Base: nunca desliga | Savings Plan
Meio: sobe de dia, desce à noite | sob demanda
Pressa nenhuma: relatórios, testes, fila | Spot
```

## A conta, com as cinco combinações

A loja usa de 6 a 16 máquinas conforme a hora. Além disso, toda noite há 40 horas-máquina de relatórios, que podem rodar a qualquer momento. Os preços do plano e do uso normal são os de São Paulo. O Spot foi suposto em 60% de desconto, com 5% de trabalho refeito:

```py camadas.py
import math
DEM, PLANO, SPOT = 0.16065, 0.09956, 0.16065 * .4       # m7i.large; Spot: suposição de 60%
FILA, REFAZ = 40, 1.05                                  # horas-máquina por noite; 5% refeito no Spot

def site(dia, hora):
    pico = 16 if dia % 7 < 5 else 12
    return round(6 + (pico - 6) * max(0, math.sin((hora - 6) / 18 * math.pi)) ** 2)

def mes(prometidas, fila):
    total = 0
    for dia in range(30):
        resta = FILA
        for hora in range(24):
            uso = site(dia, hora)
            if fila == "no plano":                       # a fila enche o que já está pago e sobrou
                cabe = min(resta, max(0, prometidas - uso)); uso += cabe; resta -= cabe
            total += prometidas * PLANO + max(0, uso - prometidas) * DEM
        total += resta * (SPOT * REFAZ if fila == "spot" or fila == "no plano" else DEM)
    return total

base = mes(0, "demanda")
for nome, v in (("tudo sob demanda", base), ("plano de 6, resto sob demanda", mes(6, "demanda")),
                ("sem plano, fila em Spot", mes(0, "spot")), ("plano de 6, fila em Spot", mes(6, "spot")),
                ("plano de 8, fila nas sobras e em Spot", mes(8, "no plano"))):
    print(f"{nome:39} US$ {v:6.0f}  {100 * (1 - v / base):4.0f}% a menos")
```

```text simulação de um mês
tudo sob demanda                        US$   1274     0% a menos
plano de 6, resto sob demanda           US$   1010    21% a menos
sem plano, fila em Spot                 US$   1162     9% a menos
plano de 6, fila em Spot                US$    899    29% a menos
plano de 8, fila nas sobras e em Spot   US$    866    32% a menos
```

As duas últimas linhas ensinam coisas diferentes. Juntar plano e Spot soma os dois ganhos. E a fila que roda **dentro das sobras** do plano sai de graça: aquela hora já estava paga.

## Misturar no mesmo grupo

O Auto Scaling monta as camadas com uma política:

```json mistura.json
{
  "LaunchTemplate": {
    "LaunchTemplateSpecification": { "LaunchTemplateName": "quitanda-site", "Version": "$Latest" },
    "Overrides": [
      { "InstanceType": "m7g.large" }, { "InstanceType": "m8g.large" },
      { "InstanceType": "c7g.xlarge" }, { "InstanceType": "r7g.large" }
    ]
  },
  "InstancesDistribution": {
    "OnDemandBaseCapacity": 6,
    "OnDemandPercentageAboveBaseCapacity": 50,
    "SpotAllocationStrategy": "price-capacity-optimized"
  }
}
```

```bash
aws autoscaling create-auto-scaling-group --auto-scaling-group-name quitanda-site \
  --mixed-instances-policy file://mistura.json --min-size 6 --max-size 20 \
  --vpc-zone-identifier "subnet-a,subnet-b,subnet-c"
```

- **Base 6**: as seis primeiras são garantidas. O Savings Plan se aplica a elas sozinho.
- **50% acima da base**: de cada duas máquinas novas, uma garantida e uma Spot.
- Com 14 máquinas, dá 6 + 4 garantidas e 4 Spot. Se **todas** as Spot sumirem, sobram dez.

Quatro tipos é o mínimo para começar; dez é melhor. Todos precisam aguentar o mesmo programa, na mesma arquitetura. A política foi conferida com a definição da API e não executada.

## Qual plano para qual sistema

| Sistema | Base | Variação | Sem pressa |
|---|---|---|---|
| Site em Fargate | Compute Savings Plan | sob demanda | Fargate Spot |
| Servidores m7g que não mudam | EC2 Instance, 1 ano | sob demanda | Spot |
| Banco RDS | Database Savings Plan ou reserva | não varia | não se aplica |
| Lambda | Compute, desconto pequeno | sob demanda | não existe Spot |
| Kubernetes | Compute | [Karpenter](/conceitos/karpenter) escolhe | Karpenter com Spot |

## A ordem de montar

1. Veja um mês de uso por hora no Cost Explorer. Marque o **piso**.
2. Passe a fila para Spot. Ganha-se logo, e dá para voltar atrás.
3. Compre um plano para 70% do piso.
4. Espere três meses. O piso subiu? Compre outra fatia.

O Spot vem antes do plano porque **diminui o piso**. Comprar primeiro é prometer horas que você está prestes a mudar de lugar.

> [!atencao] O desconto que encolheu o outro
>
> O time comprou um plano de três anos para dez máquinas. Seis meses depois, moveu tudo para Spot e ficou pagando os dois. Plano e Spot **não se somam na mesma máquina**: hora de Spot não consome promessa. Antes de qualquer mudança grande, abra o painel de utilização do plano.
