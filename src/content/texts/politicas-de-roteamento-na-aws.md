> [!definicao]
>
> Uma **política de roteamento** diz qual resposta dar quando há mais de um destino para o mesmo nome. É o que permite mandar 5% das pessoas para a versão nova, ou quem está em Lisboa para um servidor na Europa.

> [!analogia] O atendente do disque-entrega
>
> A quitanda tem um número só e três lojas. Quem atende pergunta o bairro e diz: "sua loja é a do centro, anote o telefone". Cada regra dele é uma política: a mais perto, a que está menos cheia, a que entrega naquele município. Uma vez anotado, o cliente liga **direto** para a loja. O atendente já não participa.

```animacao
disque-entrega-aws
```

## As oito

| Política | Escolhe por | Exemplo |
| --- | --- | --- |
| **Simples** | Nada: uma resposta | O site de uma região |
| **Ponderada** | Pesos que você define | 95% versão antiga, 5% nova |
| **Latência** | Região mais rápida para quem pergunta | São Paulo ou Virgínia |
| **Failover** | Principal, e reserva se cair | Página de aviso no S3 |
| **Geolocalização** | País, estado (nos EUA) ou continente | Preços e leis por país |
| **Geoproximidade** | Distância, com um empurrão ajustável | Puxar mais gente para uma região |
| **Por faixa de IP** | O endereço da rede de quem pergunta | Uma operadora com caminho ruim |
| **Multivalor** | Até 8 endereços saudáveis, ao acaso | Servidores sem balanceador |

Latência e geolocalização não são a mesma coisa. Latência pergunta "de onde chega mais rápido?", com medições da AWS. Geolocalização pergunta "de onde a pessoa **é**?", e obedece mesmo que fique mais lento.

## Dividindo por peso

Dois registros com o mesmo nome e tipo, e um `SetIdentifier` diferente em cada um:

```json pesos.json
{
  "Changes": [
    { "Action": "UPSERT", "ResourceRecordSet": { "Name": "app.quitanda.com.br", "Type": "A", "TTL": 60,
      "SetIdentifier": "atual", "Weight": 95, "ResourceRecords": [{ "Value": "198.51.100.20" }] } },
    { "Action": "UPSERT", "ResourceRecordSet": { "Name": "app.quitanda.com.br", "Type": "A", "TTL": 60,
      "SetIdentifier": "nova", "Weight": 5, "ResourceRecords": [{ "Value": "198.51.100.40" }] } }
  ]
}
```

```bash
aws route53 change-resource-record-sets --hosted-zone-id $ZONA --change-batch file://pesos.json > /dev/null
aws route53 list-resource-record-sets --hosted-zone-id $ZONA --output text \
  --query 'ResourceRecordSets[?Weight].[Name,SetIdentifier,Weight]'
```

```text saída
app.quitanda.com.br.	atual	95
app.quitanda.com.br.	nova	5
```

O peso é uma proporção: 95 e 5 dão o mesmo que 19 e 1. Peso **zero** tira de circulação sem apagar. As saídas são de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

## Por que 5% não dá 5%

O Route 53 decide **por pergunta**. Mas quem pergunta é a operadora, que guarda a resposta e a repete para milhares de clientes. Uma simulação de um dia inteiro, com três operadoras grandes e cem pequenas:

```py peso.py
import random

random.seed(7)
# clientes de cada operadora; todos recebem a resposta guardada naquele minuto
operadoras = [40_000, 25_000, 15_000] + [200] * 100
total = sum(operadoras)
minutos = []
for _ in range(1440):
    nova = sum(n for n in operadoras if random.random() < 0.05)
    minutos.append(100 * nova / total)
minutos.sort()
print(f"média do dia: {sum(minutos)/1440:.0f}%")
print(f"metade dos minutos ficou abaixo de {minutos[720]:.0f}%")
print(f"pior minuto: {minutos[-1]:.0f}%")
print("minutos acima de 15%:", sum(m > 15 for m in minutos), "de 1440")
```

```bash
python3 peso.py
```

```text saída
média do dia: 5%
metade dos minutos ficou abaixo de 1%
pior minuto: 66%
minutos acima de 15%: 214 de 1440
```

A média do dia chega perto de 5%. Mas a maioria dos minutos fica bem abaixo, e quando a operadora grande cai no sorteio, a versão nova recebe uma multidão de uma vez. Para uma liberação controlada, use os pesos do [balanceador](/conceitos/regras-redirecionamentos-e-login-no-alb), que dividem **por pedido**. O peso no DNS serve para o que o balanceador não alcança: outra região, outra conta, outro provedor.

## Como ele sabe onde a pessoa está

Pelo endereço do resolvedor, que costuma ser da operadora local. Muitos resolvedores públicos mandam também um pedaço do endereço do cliente (EDNS Client Subnet), o que melhora o palpite. Quem usa VPN ou o DNS da matriz aparece no lugar errado.

Por isso, na geolocalização, **sempre** crie um registro padrão (`"CountryCode": "*"`). Sem ele, quem o Route 53 não consegue localizar recebe "não existe", e o site some só para essas pessoas.

## Combinar

As políticas se encaixam como uma árvore: um registro aponta, por alias, para outro registro da mesma zona.

```arvore
app.quitanda.com.br # latência: a região mais rápida
├── sa.app.quitanda.com.br # failover em São Paulo
│   ├── balanceador-sp # principal
│   └── balanceador-va # reserva
└── us.app.quitanda.com.br # failover na Virgínia
    ├── balanceador-va # principal
    └── balanceador-sp # reserva
```

O **Traffic Flow** desenha isso numa tela, com versões, e custa US$ 50 por mês por política aplicada. Em Terraform, a mesma árvore sai de graça.

```ramos
Qual política?
Um destino só -> Simples
Duas regiões, as duas atendendo -> Latência, com health check
Uma região e uma reserva -> Failover
Conteúdo que muda por país, ou exigência de lei -> Geolocalização, com registro padrão
Testar uma versão nova com poucas pessoas -> Pesos no balanceador, e não aqui
Precisa trocar em segundos, sem depender do TTL -> Global Accelerator
```

## Quanto custa

Por milhão de consultas, em janeiro de 2027: simples e ponderada, US$ 0,40; latência, US$ 0,60; geolocalização e geoproximidade, US$ 0,70; por faixa de IP, US$ 0,80. Os [health checks](/conceitos/health-checks-e-troca-automatica-de-destino-na-aws) são à parte.

> [!nao] Duas políticas no mesmo nome, não
>
> Todos os registros com o mesmo nome e tipo precisam usar a mesma política. Misturar dá `InvalidChangeBatch`. Para combinar, use a árvore acima.

> [!atencao] O DNS não é uma torneira
>
> Mudar o peso para zero não corta quem já tem a resposta guardada. Alguns programas ignoram o TTL e ficam no endereço antigo por horas. Mantenha o destino velho de pé até os acessos dele zerarem.
