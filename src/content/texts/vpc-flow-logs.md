> [!definicao]
>
> **VPC Flow Logs** é um registro das conversas da rede. Cada linha resume um trecho de conversa: quem, com quem, em que porta, quantos bytes e se os filtros deixaram passar.

> [!analogia] O caderno da portaria
>
> O porteiro anota hora, placa do carro, box visitado e peso da carga. E anota também quem foi mandado embora. Ele não sabe o que havia nas caixas. Meses depois, quando falta dinheiro na conta de frete, é o caderno que diz qual fornecedor fez quarenta viagens.

```animacao
caderno-da-portaria-aws
```

## Ligar

Dá para ligar na VPC inteira, numa sub-rede ou numa placa só. O destino pode ser o CloudWatch Logs, o S3 ou o Firehose.

```bash
aws ec2 create-flow-logs --resource-type VPC --resource-ids $VPC --traffic-type ALL \
  --log-destination-type s3 --log-destination arn:aws:s3:::quitanda-rede \
  --max-aggregation-interval 60 --query Unsuccessful

aws ec2 describe-flow-logs \
  --query 'FlowLogs[0].{Estado:FlowLogStatus,Trafego:TrafficType,Destino:LogDestination,JuntaPor:MaxAggregationInterval}'
```

```json
[]
{
    "Estado": "ACTIVE",
    "Trafego": "ALL",
    "Destino": "arn:aws:s3:::quitanda-rede",
    "JuntaPor": 60
}
```

A lista vazia no começo é boa notícia: nada falhou. O campo `JuntaPor` é o intervalo, em segundos, em que os pacotes de uma mesma conversa viram uma linha. O padrão é 600. Nos servidores da geração Nitro, é sempre um minuto ou menos.

Não se edita um flow log. Para mudar campos ou destino, apague e crie outro. Ligar ou desligar não afeta a velocidade da rede.

## Lendo uma linha

```text
2 123456789012 eni-0a1 10.20.16.9 10.20.8.20 49812 5432 6 12 3480 1798790400 1798790460 ACCEPT OK
```

| Pedaço | O que é |
| --- | --- |
| `2` | Versão do formato |
| `123456789012 eni-0a1` | Conta e placa que viu |
| `10.20.16.9 10.20.8.20` | De onde, para onde |
| `49812 5432` | Porta de origem, porta de destino |
| `6` | Protocolo: 6 é TCP, 17 é UDP, 1 é ICMP |
| `12 3480` | Pacotes e bytes |
| `1798790400 1798790460` | Começo e fim, em segundos desde 1970 |
| `ACCEPT OK` | Veredito dos filtros e estado do registro |

`ACCEPT` quer dizer que os filtros deixaram, e não que o programa atendeu.

## Três perguntas, um programa

Um punhado de linhas **de exemplo**, no formato de verdade, e as três perguntas mais úteis:

```py ler.py
from collections import Counter, defaultdict

barrados, banda, portas = Counter(), Counter(), defaultdict(set)
for linha in open("fluxo.log"):
    _, _, placa, de, para, _, porta, _, _, bytes_, _, _, acao, _ = linha.split()
    if acao == "REJECT":
        barrados[(de, para, porta)] += 1
        portas[de].add(porta)
    elif placa == "eni-nat":
        banda[(de, para)] += int(bytes_)

print("Barrado dentro de casa:")
for (de, para, porta), n in barrados.items():
    if de.startswith("10.20."):
        print(f"  {de} -> {para}:{porta}  {n} vezes")
print("Quem gasta o NAT:")
for (de, para), b in banda.most_common(2):
    print(f"  {de} -> {para}  {b/1e6:,.0f} MB".replace(",", "."))
print("Batendo em várias portas:")
for de, p in portas.items():
    if len(p) >= 3:
        print(f"  {de}: {', '.join(sorted(p, key=int))}")
```

```bash
python3 ler.py
```

```text saída
Barrado dentro de casa:
  10.20.33.4 -> 10.20.8.20:5432  2 vezes
Quem gasta o NAT:
  10.20.33.4 -> 203.0.113.80  1.169 MB
  10.20.16.9 -> 198.51.100.7  1 MB
Batendo em várias portas:
  192.0.2.66: 22, 3389, 5432
```

A primeira resposta aponta um servidor que **deveria** falar com o banco e está fora do grupo certo. A segunda mostra para onde vai a conta do [NAT](/conceitos/nat-gateway-na-aws). A terceira é um robô testando portas: rotina da internet, e prova de que os filtros trabalham.

Em volume de verdade, a mesma pergunta se faz em SQL, com o [Athena](/conceitos/eventos-na-aws-consultar-com-athena) lendo direto do S3.

## Passou numa ponta e não na outra

O registro é por placa. Comparar as duas pontas diz onde a mensagem parou:

```ramos
O que aparece para a mesma conversa?
Nada em lugar nenhum -> O programa nem tentou, ou o nome não virou endereço
Saiu com ACCEPT, e o destino não tem linha -> Rota errada, ou rede no meio do caminho
Saiu com ACCEPT, chegou com REJECT -> Filtro do destino
ACCEPT na ida e REJECT na volta -> Network ACL sem as portas altas. Security group nunca faz isso
ACCEPT nos dois sentidos, e mesmo assim falha -> O problema é do programa
```

## Campos extras que valem o pedido

O formato padrão tem 14 campos. Você pode escolher outros, na criação:

- `pkt-srcaddr` e `pkt-dstaddr`: o endereço **de verdade** por trás de um NAT ou de um balanceador. Sem eles, muitas linhas apontam para o intermediário.
- `az-id` e `flow-direction`: para achar tráfego que cruza zonas sem precisar, e paga por isso.
- `traffic-path`: por onde saiu. Internet Gateway, endpoint, peering.
- Nas versões recentes, dados da tarefa do ECS, do pod do EKS e das etiquetas do recurso.

## O que ele não mostra

Perguntas ao DNS da Amazon, o endereço `169.254.169.254` (metadados), DHCP e o relógio da AWS ficam de fora. Para o DNS, ligue o registro de consultas do [Resolver](/conceitos/dns-privado-e-resolver-na-aws). Em horas de aperto, a AWS pode pular linhas e marca isso com `SKIPDATA`.

O atraso é de alguns minutos. Isto é um histórico, e não um alarme em tempo real.

## Quanto custa

Cobra-se por GB gerado. Uma rede movimentada faz dezenas de GB por dia. Com 200 GB por mês no CloudWatch Logs, em São Paulo, em 1º de janeiro de 2027:

```text Conta do mês
CloudWatch Logs, receber  200 GB  US$    180,00
CloudWatch Logs, guardar  200 GB  US$      8,16
-----------------------------------------------
Total do mês                      US$    188,16
```

Para gastar menos: mande para o **S3**, em formato Parquet, com regra que apaga depois de 30 ou 90 dias. Registrar só `REJECT` corta quase tudo, mas aí a pergunta "quem gasta banda" fica sem resposta.

> [!nao] GuardDuty não precisa disto
>
> O [GuardDuty](/conceitos/amazon-guardduty) lê uma cópia própria desses registros. Você não precisa ligar os Flow Logs para ele funcionar.

> [!atencao] Prazo no dia um
>
> Um registro sem prazo cresce para sempre, e ninguém lembra por que existe. E ele revela quem conversa com quem dentro da empresa: o bucket precisa ser tão fechado quanto o dos backups.
