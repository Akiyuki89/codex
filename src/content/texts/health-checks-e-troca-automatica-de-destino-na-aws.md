> [!definicao]
>
> Um **health check** do Route 53 é um teste repetido: "este endereço responde?". Ligado a um registro de DNS, ele faz a troca sozinho: quando o principal para de responder, o nome passa a dar o endereço da reserva.

> [!analogia] Ligar antes de mandar o cliente
>
> O atendente do disque-entrega telefona para cada loja, o dia todo: "estão atendendo?". Se a loja do centro não atende três vezes seguidas, ele para de indicá-la e manda os clientes para a do norte. Quando ela volta a atender três vezes, retorna à lista. Um toque perdido não conta: pode ter sido a linha.

```animacao
atende-a-loja-aws
```

## Como o veredito é dado

**Do teste à troca**

```fluxo
Mais de dez verificadores, em várias regiões, pedem /saude
Cada um decide por si | 3 falhas seguidas, e para ele o destino caiu
Mais de 18% dizem que está de pé? | então está de pé
Caiu para quase todos | o registro sai das respostas
Quem já tinha o endereço guardado | espera o TTL acabar
```

O limite de 18% parece estranho, e existe para que um problema de internet **num pedaço do mundo** não derrube o site para todos.

## Quanto tempo leva

```py troca.py
def pior_caso(intervalo, falhas, ttl):
    return intervalo * falhas + ttl
for intervalo, falhas, ttl in [(30, 3, 300), (30, 3, 60), (10, 3, 60), (10, 1, 60)]:
    print(f"a cada {intervalo} s, {falhas} falha(s), TTL {ttl:>3}: até {pior_caso(intervalo, falhas, ttl)} s")
```

```bash
python3 troca.py
```

```text saída
a cada 30 s, 3 falha(s), TTL 300: até 390 s
a cada 30 s, 3 falha(s), TTL  60: até 150 s
a cada 10 s, 3 falha(s), TTL  60: até 90 s
a cada 10 s, 1 falha(s), TTL  60: até 70 s
```

O intervalo de 10 segundos custa mais. Uma falha só como limite dispara à toa. O terceiro caso é o equilíbrio comum. Programas que ignoram o TTL demoram mais que isso.

## Principal e reserva

```bash
CHECK=$(aws route53 create-health-check --caller-reference "$(date +%s)" \
  --health-check-config Type=HTTPS,FullyQualifiedDomainName=sp.quitanda.com.br,Port=443,ResourcePath=/saude,RequestInterval=10,FailureThreshold=3 \
  --query HealthCheck.Id --output text)

cat > reserva.json <<J
{"Changes": [
  {"Action": "UPSERT", "ResourceRecordSet": {"Name": "app.quitanda.com.br", "Type": "A", "TTL": 60,
    "SetIdentifier": "sao-paulo", "Failover": "PRIMARY", "HealthCheckId": "$CHECK",
    "ResourceRecords": [{"Value": "198.51.100.20"}]}},
  {"Action": "UPSERT", "ResourceRecordSet": {"Name": "app.quitanda.com.br", "Type": "A", "TTL": 60,
    "SetIdentifier": "virginia", "Failover": "SECONDARY",
    "ResourceRecords": [{"Value": "203.0.113.20"}]}}
]}
J
aws route53 change-resource-record-sets --hosted-zone-id $ZONA --change-batch file://reserva.json > /dev/null

aws route53 list-resource-record-sets --hosted-zone-id $ZONA --output text \
  --query 'ResourceRecordSets[?Failover].[SetIdentifier,Failover,ResourceRecords[0].Value]'
```

```text saída
sao-paulo	PRIMARY	198.51.100.20
virginia	SECONDARY	203.0.113.20
```

A saída vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que guarda a configuração e não testa nada. Se os **dois** estiverem doentes, o Route 53 devolve o principal mesmo assim: uma resposta ruim ainda é melhor que nenhuma.

Com destinos da AWS por [alias](/conceitos/tipos-de-registro-e-alias-na-aws), como um balanceador, não é preciso criar o teste. `EvaluateTargetHealth: true` usa a saúde que o balanceador já conhece.

## O que a página /saude deve dizer

Se ela só devolve "ok", mostra que o servidor web está de pé, mesmo com o banco caído. Se testa o mundo inteiro, uma lentidão num serviço sem importância derruba a região.

```ramos
O que testar em /saude?
O programa responde e consegue usar o banco -> Sim. É o que o cliente precisa para comprar
O serviço de recomendações -> Não. Sem ele, a loja ainda vende
Uma API de outra empresa -> Não. Se ela cair, as duas regiões "caem" juntas
Tempo de resposta alto -> Só com folga. Lento não é morto
```

## Três tipos de teste

| Tipo | O que confere |
| --- | --- |
| **Endpoint** | HTTP, HTTPS ou TCP de um endereço, com opção de procurar um texto nos primeiros 5.120 bytes |
| **Calculado** | Junta vários: "está bem se 2 de 3 estiverem bem" |
| **Alarme** | Segue um alarme do CloudWatch, como fila crescendo |

E uma novidade de novembro de 2026: o teste pode partir de **dentro da sua VPC**, para endereços privados. Antes, quem tinha um sistema interno precisava de um alarme no meio. Você cria a origem do teste em três zonas e a prende ao health check.

## Quanto custa

Em janeiro de 2027, os 50 primeiros testes de destinos da AWS são de graça, e depois custam US$ 0,50 por mês. Fora da AWS, US$ 0,75. Cada extra (HTTPS, intervalo de 10 segundos, procurar texto, medir latência) soma US$ 1,00 na AWS ou US$ 2,00 fora. O teste acima, para um destino na AWS, tem dois extras: US$ 2,00 por mês.

O teste privado paga também a origem, US$ 0,125 por hora em São Paulo.

## Não deixe o filtro matar o teste

Os verificadores chegam da internet. Se o security group só libera alguns endereços, eles são barrados, e o destino "cai" no primeiro minuto. A faixa deles está no [arquivo público da AWS](https://ip-ranges.amazonaws.com/ip-ranges.json), com o nome `ROUTE53_HEALTHCHECKS`, e numa lista de prefixos que dá para citar na regra.

Espere muitos acessos: mais de dez verificadores, a cada 10 segundos, são uns 90 mil pedidos por dia em `/saude`. Deixe-a leve e fora das estatísticas.

> [!nao] A chave manual
>
> Há também o *Routing Control*, do Application Recovery Controller: interruptores com disponibilidade altíssima, para uma pessoa decidir a troca. Custa mais de mil dólares por mês e é para quem não aceita troca automática de região.

> [!atencao] Troca automática de banco é outra história
>
> O DNS muda o caminho das pessoas em um minuto. Os dados não vão junto. Se a reserva tem um banco atrasado, a troca automática pode perder pedidos. Combine com a [estratégia dos dados](/conceitos/duas-regioes-na-aws-dados-e-trafego-nas-duas-regioes) antes de ligar, e ensaie.
