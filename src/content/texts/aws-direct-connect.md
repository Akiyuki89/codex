> [!definicao]
>
> **AWS Direct Connect** é um cabo entre a sua rede e a da AWS, num prédio onde as duas estão. O tráfego não toca a internet.

> [!analogia] O trilho próprio
>
> A fábrica mandava tudo de caminhão pela rodovia. Em dia bom, duas horas. Na véspera de feriado, sete. Ela construiu um **trilho próprio** até o porto: leva sempre o mesmo tempo, e cada tonelada sai mais barata. Mas o trilho levou meses, custa o mesmo cheio ou vazio, e se uma árvore cai nele, a fábrica para. Por isso mantém os caminhões.

```animacao
trilho-da-fabrica-aws
```

## Por onde o cabo passa

**Da sua empresa à VPC**

```fluxo
Seu escritório ou data center
Circuito contratado de uma operadora | até o prédio do ponto de presença
Seu equipamento, ou o de um parceiro, nesse prédio
Um cabo curto dentro do prédio (cross-connect)
Equipamento da AWS | no mesmo prédio
Rede da AWS até São Paulo | e às outras regiões, se você quiser
```

Os pontos no Brasil, em janeiro de 2027: Equinix RJ2, no Rio de Janeiro, e Equinix SP4 e Tivit, em São Paulo. Os três têm portas de 1, 10 e 100 Gbps.

A carta de autorização que a AWS emite (**LOA-CFA**) é o papel que permite ao prédio ligar o cabo. Ela vence em 90 dias se ninguém usar.

## Dedicada ou hospedada

| | Dedicada | Hospedada |
| --- | --- | --- |
| A porta é | Toda sua | Uma fatia da porta de um parceiro |
| Velocidades | 1, 10, 100 ou 400 Gbps | De 50 Mbps a 25 Gbps |
| Com quem se contrata | AWS, mais a operadora | Um parceiro cuida de tudo |
| Para quem | Muito tráfego, time de redes | A maioria das empresas |

## Um cabo, várias conversas

Dentro do cabo, criam-se **interfaces virtuais** (VIF), cada uma com um destino:

| Tipo | Leva até |
| --- | --- |
| **Privada** | Uma ou mais VPCs, pelos endereços internos |
| **De trânsito** | Um [Transit Gateway](/conceitos/aws-transit-gateway), e por ele, muitas VPCs |
| **Pública** | Os endereços públicos da AWS, como o S3, sem passar pela internet |

Entre o cabo e as VPCs costuma ficar um **Direct Connect Gateway**, uma peça gratuita e global. Com ele, o mesmo cabo em São Paulo alcança VPCs na Virgínia.

## Vale a pena? A conta

O preço tem a **porta**, por hora, e a **saída**, por GB, menor que a da internet. Entrar na AWS é de graça. Falta somar o circuito da operadora, que em geral é a parte mais cara e não aparece na fatura da AWS.

Porta dedicada, em janeiro de 2027: US$ 0,30 por hora a de 1 Gbps e US$ 2,25 por hora a de 10 Gbps. A saída por GB depende da região e do ponto; veja na página de preços.

```py porta.py
for nome, hora in [("1 Gbps", 0.30), ("10 Gbps", 2.25)]:
    uma, duas = [f"{hora * horas:,.0f}".replace(",", ".") for horas in (730, 1460)]
    print(f"{nome:>7}, por mês: uma porta US$ {uma:>5}, duas US$ {duas:>5}")
```

```bash
python3 porta.py
```

```text saída
 1 Gbps, por mês: uma porta US$   219, duas US$   438
10 Gbps, por mês: uma porta US$ 1.642, duas US$ 3.285
```

E o tempo para mover dados, que é o outro motivo de contratar:

```py tempo.py
def horas(tb, gbps, uso=0.8):
    return tb * 8_000 / (gbps * uso) / 3600
for tb in (1, 20, 100):
    print(f"{tb:>3} TB: " + " | ".join(f"{g} Gbps {horas(tb, g):>6.1f} h" for g in (0.2, 1, 10)).replace(".", ","))
```

```bash
python3 tempo.py
```

```text saída
  1 TB: 0,2 Gbps   13,9 h | 1 Gbps    2,8 h | 10 Gbps    0,3 h
 20 TB: 0,2 Gbps  277,8 h | 1 Gbps   55,6 h | 10 Gbps    5,6 h
100 TB: 0,2 Gbps 1388,9 h | 1 Gbps  277,8 h | 10 Gbps   27,8 h
```

A conta supõe a linha com 80% de aproveitamento.

## Ele não vem cifrado

O cabo é privado, mas não é secreto: passa por prédios e equipamentos de terceiros. Há duas formas de cifrar: **MACsec**, nas portas dedicadas de 10 Gbps para cima, ou uma [VPN](/conceitos/aws-site-to-site-vpn) por dentro do cabo.

## Um só é pouco

Obra na rua, falha de energia no prédio, manutenção da AWS: o cabo **vai** cair um dia.

```ramos
Quanto a parada custa?
Um dia fora do ar é tolerável -> Um cabo, com VPN pela internet de reserva
Algumas horas por ano -> Dois cabos, em dois prédios diferentes
Minutos por ano -> Quatro: dois em cada um de dois prédios
Não sei responder -> Comece com a VPN, meça, e volte aqui
```

Dois cabos no **mesmo** prédio protegem do defeito do equipamento, e não da queda do prédio. A reserva por VPN é mais lenta: teste se o sistema sobrevive com ela antes de precisar.

## Antes de assinar

1. Confirme que o gargalo é a **rede**. Consulta lenta no banco continua lenta com cabo novo.
2. Meça o tráfego de um mês. Abaixo de alguns TB, a economia por GB não paga nem o circuito.
3. Peça prazo por escrito à operadora. Entre contrato, obra e testes, são semanas ou meses.
4. Se é só uma mudança de dados, uma vez, veja o [Data Transfer Terminal](/conceitos/quando-a-internet-nao-da-conta-no-data-transfer-terminal) ou o [DataSync](/conceitos/copiar-arquivos-em-grande-volume-com-datasync).

> [!nao] Cobrança desde cedo
>
> A porta começa a ser cobrada quando fica disponível, ou 90 dias depois do pedido, o que vier antes. O prazo da operadora corre no mesmo relógio. Peça a porta quando o circuito já tiver data.

> [!atencao] O caminho que ninguém testa
>
> O mais comum é descobrir, no dia da queda, que a VPN de reserva estava com a senha vencida ou com rota errada. Desligue o cabo de propósito, uma vez por trimestre, num domingo, e veja o que acontece.
