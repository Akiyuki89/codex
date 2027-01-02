> [!definicao]
>
> O **AWS Cost Explorer** transforma a fatura em gráfico: por dia, por serviço, por etiqueta. Ele responde a duas perguntas diferentes: "o que é **grande**?" e "o que **mudou**?".

> [!analogia] A mala acima do peso
>
> No aeroporto, a mala passou seis quilos. A Jandira não joga fora meias, uma a uma. Ela abre e procura **o pesado**: o ferro de passar, o pote de doce de leite, o sapato de couro. Três coisas resolvem. E ela se pergunta: "na ida estava no peso. O que **entrou** depois?".

```animacao
mala-acima-do-peso-aws
```

## O que é grande

Na fatura de exemplo da quitanda, somando linha por linha, da maior para a menor:

```text dezembro, da maior para a menor
tipo_de_uso                         dolares  acumulado
----------------------------------  -------  ---------
SAE1-NatGateway-Bytes                232,85  18%
SAE1-Multi-AZUsage:db.t4g.medium     204,60  33%
SAE1-DataProcessing-Bytes            197,37  48%
SAE1-BoxUsage:m7i.large              107,96  56%
SAE1-InstanceUsage:db.t4g.medium     101,93  64%
SAE1-BoxUsage:m7g.large               96,79  71%
SAE1-NatGateway-Hours                 69,19  76%
SAE1-Fargate-ARM-vCPU-Hours:perCPU    62,16  81%
```

Oito linhas explicam mais de três quartos da conta. Otimizar a nona é gastar a tarde com meias.

## O que mudou

Agora a mesma fatura, comparada com novembro. Aqui o culpado salta:

```text novembro contra dezembro
tipo_de_uso                       novembro  dezembro   mudou
--------------------------------  --------  --------  ------
SAE1-NatGateway-Bytes                76,57    232,85  156,28
SAE1-BoxUsage:m7i.large               0,00    107,96  107,96
SAE1-Multi-AZUsage:db.t4g.medium    198,00    204,60    6,60
SAE1-DataProcessing-Bytes           192,67    197,37    4,70
SAE1-InstanceUsage:db.t4g.medium     98,64    101,93    3,29
```

Duas linhas causaram quase todo o aumento. O Cost Explorer tem essa comparação pronta: **Cost Comparison**, que põe dois meses lado a lado e lista os maiores motivos.

Repare que o banco, a segunda maior linha de todas, quase não aparece aqui. Ele subiu US$ 6,60 porque dezembro tem um dia a mais. **Grande e normal** é assunto para planejar. **Pequeno e novo** é assunto para hoje.

## Quando começou

Falta o dia. Filtrando o NAT, por dia:

```text o NAT, dia a dia
dia    dolares  barra
-----  -------  ------------------------------
10/12     2,24  ######
11/12     2,35  ######
12/12     3,01  ########
13/12     3,20  ########
14/12    10,96  ###########################
15/12    10,48  ##########################
16/12    11,16  ############################
17/12    11,83  ##############################
18/12    11,94  ##############################
```

Dia 14. Abra a lista de publicações daquele dia. Era o robô de relatórios, que passou a baixar 95 GB do S3 todo dia **pelo NAT**. Um [endpoint gratuito](/conceitos/gateway-endpoints-na-aws) resolve.

## O caminho no console

**Cost Explorer**

```fluxo
Período | os últimos dois meses, por dia
Agrupar por serviço | qual coluna cresceu
Filtrar o serviço, agrupar por tipo de uso | o que, dentro dele
Agrupar por recurso | qual máquina, qual banco (últimos 14 dias)
Salvar o relatório | o próximo mês começa daqui
```

Ele guarda 13 meses por padrão, e até 38 com a opção de vários anos ligada. O detalhe **por hora** e **por recurso** vale para os últimos 14 dias, precisa ser ligado e pode ter custo.

## Pela linha de comando

```bash
aws ce get-cost-and-usage --granularity MONTHLY --metrics UnblendedCost \
  --time-period Start=2026-11-01,End=2027-01-01 \
  --group-by Type=DIMENSION,Key=USAGE_TYPE \
  --filter '{"Not": {"Dimensions": {"Key": "RECORD_TYPE", "Values": ["Credit", "Refund"]}}}'
```

O `End` **não** entra na conta: até 1º de janeiro significa até 31 de dezembro. O filtro tira créditos e devoluções.

Cuidado com painel que consulta essa API a cada minuto: US$ 0,01 por chamada dá mais de US$ 400 por mês. O comando foi conferido com a definição da API; os números deste artigo vêm de uma fatura de exemplo.

## Depois de achar

| Achou | Próximo passo |
|---|---|
| Linha nova | quem criou, e ainda precisa? |
| Linha que dobrou | o que foi publicado naquele dia? |
| Linha grande e estável | [tamanho certo](/conceitos/achar-maquinas-grandes-demais-na-aws) e depois [compromisso](/conceitos/savings-plans-e-instancias-reservadas-na-aws) |
| Ninguém sabe o que é | falta [etiqueta](/conceitos/etiquetas-de-alocacao-na-aws) |

> [!atencao] O mês ainda não acabou
>
> No dia 10, dezembro mostra US$ 400 e novembro mostra US$ 1.040. "Estamos economizando!". Compare períodos **iguais**: dias 1 a 9 com dias 1 a 9. E lembre que fevereiro tem três dias a menos: uma conta parada no tempo cai 10% sem ninguém fazer nada.
