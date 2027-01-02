> [!definicao]
>
> O **Amazon MSK** (*Managed Streaming for Apache Kafka*) é o **Kafka** mantido pela AWS. O Kafka é um programa aberto que guarda correntes de eventos em **tópicos**, divididos em **partições**, para vários leitores. As máquinas que fazem isso se chamam **brokers**.

> [!analogia] O barco alugado com mecânico
>
> A Jandira entrega em ilhas. Comprar um barco exige entender de motor, casco e marina. Ela aluga um **barco com manutenção incluída**: se o motor quebra, trocam. Mas quem **pilota** é ela. Precisa saber ler a maré e decidir quantas caixas cabem. Para quem nunca navegou, pegar a balsa pronta dá menos dor de cabeça.

```animacao
barco-com-mecanico-aws
```

## O que fica com quem

| Tarefa | AWS | Você |
|---|---|---|
| Ligar, trocar e atualizar as máquinas | sim | escolhe a hora |
| Espalhar cópias em três zonas | sim | |
| Criar tópicos e escolher partições | | sim |
| Chaves, grupos de leitores, atraso | | sim |
| Quem pode ler e escrever | | sim, com IAM ou senha |

O Kafka em si se comporta como em qualquer lugar. Isso é a maior qualidade do MSK, e também o aviso: **os problemas de quem usa Kafka continuam seus**.

## Partições e leitores

Cada partição é lida por **um leitor por grupo**. Por isso o número de partições é o teto de máquinas trabalhando juntas:

```py grupos.py
def dividir(particoes, leitores):
    donos = {f"leitor {i+1}": [] for i in range(leitores)}
    nomes = list(donos)
    for p in range(particoes):
        donos[nomes[p % leitores]].append(p)
    return donos

for leitores in (2, 6, 8):
    d = dividir(6, leitores)
    parados = sum(not v for v in d.values())
    print(f"6 partições, {leitores} leitores: até {max(map(len, d.values()))} por leitor, {parados} parados")
```

O resultado:

```text saída
6 partições, 2 leitores: até 3 por leitor, 0 parados
6 partições, 6 leitores: até 1 por leitor, 0 parados
6 partições, 8 leitores: até 1 por leitor, 2 parados
```

Os leitores 7 e 8 não fazem nada. Aumentar partições depois é possível, e muda o destino das chaves: eventos do mesmo pedido passam a cair em outra partição, e a ordem se quebra na virada. Comece com folga, como 12 ou 24.

## Três tipos de cluster

| | Standard | Express | Serverless |
|---|---|---|---|
| Disco | você calcula e aumenta | a AWS cuida | a AWS cuida |
| Máquinas | escolhe tipo e quantidade | escolhe tipo e quantidade | não aparecem |
| Versões | a lista inteira | a partir da 3.8 | a AWS decide |
| Configuração do Kafka | quase toda | menor, mais protegida | mínima |
| Em São Paulo | sim | confira na página do serviço | **não**, pela lista de janeiro de 2027 |

Não dá para transformar Standard em Express: é preciso criar outro cluster e copiar, com o **MSK Replicator**.

Cada máquina Express tem uma entrada recomendada. Com ela, a conta de quantas pedir fica curta:

```py express.py
import math
RECOMENDADO = {"express.m7g.large": 15.6, "express.m7g.xlarge": 31.2, "express.m7g.2xlarge": 62.5}   # MB/s de entrada
pico = 80                                       # MB/s no dia de maior venda
for tipo, mbs in RECOMENDADO.items():
    n = max(3, math.ceil(pico / mbs / 3) * 3)   # múltiplo de 3: uma por zona
    print(f"{tipo:20} {n} máquinas")
```

O resultado:

```text saída
express.m7g.large    6 máquinas
express.m7g.xlarge   3 máquinas
express.m7g.2xlarge  3 máquinas
```

Prefira várias médias a poucas grandes: quando uma para, você perde uma fatia menor.

## Versões

Em janeiro de 2027, as versões aceitas vão da 3.8 à **4.2**, e a recomendada na documentação é a **3.9**. As versões 3.7 e anteriores saíram do suporte. A partir da 4.0, o ZooKeeper, que guardava a organização do cluster, deixou de existir: o próprio Kafka faz isso com o **KRaft**. Cluster novo já nasce com ele.

## Criar

```bash
aws kafka create-cluster-v2 --cluster-name quitanda-eventos --provisioned '{
  "KafkaVersion": "3.9.x",
  "NumberOfBrokerNodes": 3,
  "BrokerNodeGroupInfo": {
    "InstanceType": "express.m7g.large",
    "ClientSubnets": ["subnet-aaa111", "subnet-bbb222", "subnet-ccc333"]
  },
  "ClientAuthentication": { "Sasl": { "Iam": { "Enabled": true } } }
}' --query '[ClusterName, State]' --output text
```

Este comando é para a sua conta: a criação leva perto de meia hora, e a cobrança começa quando ele fica pronto.

Com a autenticação por IAM, o programa usa o [papel](/conceitos/papeis-para-ec2-ecs-e-lambda) que já tem, na porta **9098**, e não há senha de Kafka para guardar. É o caminho recomendado para quem está dentro da AWS.

## Ferramentas em volta

- **MSK Connect** roda conectores: banco para tópico, tópico para S3.
- **MSK Replicator** copia tópicos entre clusters, na mesma região ou em outra.
- **Glue Schema Registry** guarda o formato de cada evento e recusa o que quebraria os leitores.

## Quanto custa

Três máquinas ligadas o mês inteiro, mais o GB guardado e, no Express, o GB que entra. Não existe "pausar": o menor cluster custa o mesmo à noite. Veja os valores na página do serviço e compare com o [Kinesis](/conceitos/amazon-kinesis-data-streams) sob demanda no **seu** volume. Para poucos MB por segundo, o Kafka quase sempre sai mais caro.

> [!atencao] Falhou na conexão, e a culpa é da rede
>
> O MSK mora dentro da VPC. O programa fica tentando por minutos e termina em tempo esgotado, sem dizer o motivo. Nove em cada dez vezes, o [grupo de segurança](/conceitos/security-groups-e-network-acls-na-aws) do cluster não aceita a porta 9098 vinda do programa.
