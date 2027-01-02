> [!definicao]
>
> As instâncias da família **T** vendem uma **linha de base**: uma fração do processador garantida o tempo todo. Abaixo dela, a máquina **acumula créditos**. Acima dela, **gasta**. É barato porque a AWS conta com um fato: quase todo servidor pequeno passa o dia esperando.

> [!analogia] A caixa d'água
>
> O cano da rua é fino e pinga sem parar. A caixa no telhado vai enchendo. Na hora do banho, a água sai **forte**, muito mais do que o cano daria. Se cinco pessoas tomam banho em seguida, a caixa esvazia, e do chuveiro sai só o que **o cano fino** entrega.

```animacao
caixa-dagua-aws
```

## Os números

| Tipo | Memória | Linha de base por vCPU | Créditos por hora | Máximo guardado |
| --- | --- | --- | --- | --- |
| `t4g.nano` | 0,5 GB | 5% | 6 | 144 |
| `t4g.micro` | 1 GB | 10% | 12 | 288 |
| `t4g.small` | 2 GB | 20% | 24 | 576 |
| `t4g.medium` | 4 GB | 20% | 24 | 576 |
| `t4g.large` | 8 GB | 30% | 36 | 864 |
| `t4g.xlarge` | 16 GB | 40% | 96 | 2.304 |

T3, T8i e T9g têm os mesmos números nos tamanhos em comum. As duas novas, lançadas em 2026, vão só até `medium`. O máximo guardado equivale a **24 horas** de água pingando.

**Um crédito** é uma vCPU trabalhando a 100% por **um minuto**. Com duas vCPUs a toda, somem dois créditos por minuto.

## Um dia na vida de uma t4g.small

A quitanda passa a madrugada parada. Às 8 h, um relatório mal escrito ocupa as duas vCPUs e não termina. Este programa refaz a conta da documentação, hora a hora:

```py creditos.py
GANHO, MAXIMO, VCPUS = 24, 576, 2        # t4g.small
saldo = 300.0                             # o que sobrou de ontem

for hora in range(6, 18):
    pedido = 0.02 if hora < 8 else 1.00   # 2% de uso; depois, 100%
    gasto = VCPUS * 60 * pedido
    if saldo + GANHO >= gasto:
        entregue = pedido
        saldo = min(MAXIMO, saldo + GANHO - gasto)
    else:
        entregue = (saldo + GANHO) / (VCPUS * 60)
        saldo = 0.0
    print(f"{hora:02d}h  pediu {pedido:4.0%}  recebeu {entregue:4.0%}  saldo {saldo:5.0f}")
```

O resultado:

```text saída
06h  pediu   2%  recebeu   2%  saldo   322
07h  pediu   2%  recebeu   2%  saldo   343
08h  pediu 100%  recebeu 100%  saldo   247
09h  pediu 100%  recebeu 100%  saldo   151
10h  pediu 100%  recebeu 100%  saldo    55
11h  pediu 100%  recebeu  66%  saldo     0
12h  pediu 100%  recebeu  20%  saldo     0
13h  pediu 100%  recebeu  20%  saldo     0
14h  pediu 100%  recebeu  20%  saldo     0
15h  pediu 100%  recebeu  20%  saldo     0
16h  pediu 100%  recebeu  20%  saldo     0
17h  pediu 100%  recebeu  20%  saldo     0
```

Veja a queda no fim da manhã: de 100% para **20%**, e dali não sai. Ninguém publicou nada, nenhum erro apareceu. O site ficou cinco vezes mais lento porque a caixa secou.

É esse o chamado "a máquina enlouqueceu de tarde". No CloudWatch, o processador fica **reto** em 20%. Gráfico reto em um número redondo é assinatura de limite.

## Padrão ou ilimitado

| | Modo padrão | Modo ilimitado |
| --- | --- | --- |
| Créditos acabaram | Cai para a linha de base | Continua a 100% |
| Conta no fim do mês | Fixa | Pode crescer |
| Risco | Lentidão | Fatura |

T3, T4g, T8i e T9g nascem em **ilimitado**. Então, na configuração de fábrica, a máquina do exemplo não ficaria lenta: ela cobraria o excesso. Em São Paulo, no Linux, são US$ 0,04 por vCPU-hora na T4g e US$ 0,05 na T3 e na T9g, na lista de 1º de janeiro de 2027.

E se o relatório rodar **o mês inteiro** a 100%? O excesso é de 80% das duas vCPUs:

```py excesso.py
maquina = 730 * 0.0268
excesso = 2 * 0.80 * 730 * 0.04
print(f"t4g.small     US$ {maquina:6.2f}")
print(f"CPU excedente US$ {excesso:6.2f}")
print(f"total         US$ {maquina + excesso:6.2f}")
```

O resultado:

```text saída
t4g.small     US$  19,56
CPU excedente US$  46,72
total         US$  66,28
```

A "máquina de 20 dólares" passou de 66. Uma `c7g.large`, com processador garantido, sai por volta de US$ 81 no mês e tem o dobro da memória. A documentação mostra a mesma ideia com a `t3.large`: passando de uns 42% de uso médio, a família M já empata.

## Vigiar o saldo

```bash alarme.sh
ID=$(aws ec2 describe-instances --query 'Reservations[0].Instances[0].InstanceId' --output text)
aws cloudwatch put-metric-alarm --alarm-name quitanda-caixa-secando \
  --namespace AWS/EC2 --metric-name CPUCreditBalance \
  --dimensions Name=InstanceId,Value=$ID \
  --statistic Minimum --period 300 --evaluation-periods 2 \
  --threshold 60 --comparison-operator LessThanThreshold
aws cloudwatch describe-alarms --alarm-names quitanda-caixa-secando \
  --query 'MetricAlarms[0].[MetricName,ComparisonOperator,Threshold]' --output text
```

```text saída
CPUCreditBalance	LessThanThreshold	60.0
```

O [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) guardou o alarme. Na AWS, `CPUCreditBalance` mostra a caixa, e `CPUSurplusCreditsCharged` mostra o que já virou dinheiro. Sessenta créditos são meia hora de duas vCPUs a toda: dá tempo de agir.

Para preferir lentidão a surpresa na fatura: `aws ec2 modify-instance-credit-specification`, com `CpuCredits=standard`.

```ramos
Família T serve?
Uso médio abaixo da linha de base, com picos curtos -> Sim
Uso médio perto ou acima dela -> M ou C
Precisa de resposta constante, sem variação -> M ou C
Ambiente de teste, ligado de dia -> Sim, e no modo padrão
```

> [!nao] Parar a máquina não esvazia na hora
>
> Na T3, T4g, T8i e T9g, os créditos ficam guardados por sete dias com a instância parada. Na antiga T2, sumiam.

> [!atencao] Escala automática e família T brigam
>
> O Auto Scaling mede a média de processador. Uma máquina sem créditos presa em 20% parece **tranquila** para ele, e reforço nenhum chega. Vigie também o saldo ou a fila de pedidos.
