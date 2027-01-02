> [!definicao]
>
> O **Kinesis Data Streams** recebe uma corrente de eventos (cliques, pedidos, posições de entregador) e os guarda **em ordem**, por um tempo. Vários programas leem essa corrente ao mesmo tempo, cada um no seu ritmo. Um **stream** é dividido em faixas chamadas **shards**.

> [!analogia] A esteira do centro de triagem
>
> No galpão novo, as caixas chegam por **quatro esteiras**. O número do pedido decide a esteira, então as três caixas do pedido 812 vão sempre pela mesma, uma atrás da outra. Ao lado da esteira há uma **câmera** que guarda um dia de gravação. O fiscal pode ver ao vivo, e a contadora pode rever às oito da noite: uma não atrapalha a outra.

```animacao
esteiras-da-triagem-aws
```

## Por que não uma fila

Em uma [fila](/conceitos/filas-standard-e-fifo-no-sqs), quem pega a mensagem a **apaga**. Serve para dividir trabalho. Aqui o evento **fica**, e o painel de vendas, o antifraude e o arquivo histórico leem os mesmos dados. A comparação completa está em [Kinesis, MSK ou SQS](/conceitos/kinesis-msk-ou-sqs).

## Mandar e ver onde caiu

```bash
aws kinesis create-stream --stream-name quitanda-entregas --shard-count 3

for e in "entregador-7 saiu" "entregador-9 saiu" "entregador-7 chegou" "entregador-4 saiu" "entregador-7 voltou"; do
  aws kinesis put-record --stream-name quitanda-entregas \
    --partition-key "${e%% *}" --data "$e" --cli-binary-format raw-in-base64-out \
    --query ShardId --output text | sed "s/$/  $e/"
done
```

```text saída
shardId-000000000000  entregador-7 saiu
shardId-000000000002  entregador-9 saiu
shardId-000000000000  entregador-7 chegou
shardId-000000000001  entregador-4 saiu
shardId-000000000000  entregador-7 voltou
```

As três linhas do entregador 7 caíram **no mesmo shard**. Isso não é sorte. (Exemplo no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que segue a mesma conta da AWS.)

## A conta que escolhe o shard

O Kinesis passa a **chave de partição** por uma função chamada MD5, que transforma qualquer texto em um número enorme e sempre igual. Cada shard é dono de uma fatia dos números possíveis. Dá para prever o resultado sem chamar a AWS:

```py prever.py
import hashlib

def shard(chave, quantos):
    numero = int(hashlib.md5(chave.encode()).hexdigest(), 16)
    return numero * quantos // 2**128

for chave in ("entregador-7", "entregador-9", "entregador-4"):
    print(chave, "-> shard", shard(chave, 3))
```

O resultado:

```text saída
entregador-7 -> shard 0
entregador-9 -> shard 2
entregador-4 -> shard 1
```

Os mesmos lugares da saída anterior.

## A chave errada

Com a chave certa, a carga se espalha. Com a errada, um shard ferve e os outros dormem. Este teste manda 100 mil eventos com três escolhas de chave para quatro shards:

```py quente.py
import random
from collections import Counter
from prever import shard

random.seed(7)
def espalhar(nome, sortear):
    c = Counter(shard(sortear(), 4) for _ in range(100_000))
    print(f"{nome:22}", [f"{c[i]/1000:.0f}%" for i in range(4)])

espalhar("por pedido", lambda: f"pedido-{random.randrange(50_000)}")
espalhar("por estado do país", lambda: random.choices(["SP", "RJ", "MG", "BA"], [70, 15, 10, 5])[0])
espalhar("chave fixa", lambda: "vendas")
```

O resultado:

```text saída
por pedido             ['25%', '25%', '25%', '25%']
por estado do país     ['15%', '75%', '10%', '0%']
chave fixa             ['0%', '0%', '0%', '100%']
```

Dividir por estado parecia organizado. Como 70% das vendas são de São Paulo, **um shard ficou com quase tudo**. Aumentar o número de shards não resolve: a mesma chave cai sempre no mesmo lugar.

O erro que aparece é `ProvisionedThroughputExceededException`. Escolha uma chave com **muitos valores diferentes** e em que a ordem importe só dentro dela: o pedido, o entregador, o aparelho.

## Os números

| O quê | Valor |
|---|---|
| Entrada por shard | 1 MB ou 1.000 registros por segundo |
| Saída por shard, leitura comum | 2 MB por segundo, divididos entre os leitores |
| Saída com *enhanced fan-out* | 2 MB por segundo **para cada leitor** |
| Tamanho de um registro | até 10 MiB, com os grandes sendo exceção |
| Guardar | 24 horas por padrão, até 365 dias |

Dois leitores na leitura comum dividem os 2 MB. O terceiro já sente. O *enhanced fan-out* dá uma saída própria a cada um, e é cobrado à parte no modo padrão.

## Os três modos

| Modo | Quem conta os shards | Bom para |
|---|---|---|
| **Sob demanda, padrão** | a AWS, até o dobro do maior pico dos últimos 30 dias | começar, e tráfego que ninguém prevê |
| **Sob demanda, Advantage** | a AWS, e você pode avisar antes de uma campanha | conta com uso alto: há um mínimo de 25 MiB/s |
| **Provisionado** | você | tráfego constante e conhecido |

No modo sob demanda, a proteção tem um limite: se o tráfego **mais que dobrar** de repente, há recusas por cerca de 15 minutos. Repita com espera entre as tentativas.

Para o provisionado, a conta é esta:

```py shards.py
import math
eventos, kb, leitores = 2500, 2, 2       # por segundo, por evento, programas lendo
entrada = eventos * kb
print("pela entrada em MB: ", math.ceil(entrada / 1024))
print("pela quantidade:    ", math.ceil(eventos / 1000))
print("pela saída em MB:   ", math.ceil(entrada * leitores / 2048))
```

O resultado:

```text saída
pela entrada em MB:  5
pela quantidade:     3
pela saída em MB:    5
```

Vale o **maior** dos três.

## Três jeitos de ler

- **Lambda**: o serviço lê os lotes e chama a sua função. É o começo mais comum.
- **KCL**: biblioteca para programas que ficam ligados. Ela divide os shards entre as suas máquinas e anota até onde leu.
- **Filas do Kinesis**, desde novembro de 2026: cada registro é entregue a uma das suas máquinas e confirmado, como em uma fila. Perde a ordem e dispensa o controle de shards. Só nos modos sob demanda.

Desde agosto de 2026, o stream também pode gravar sozinho em [tabelas Iceberg](/conceitos/tabelas-iceberg-no-athena) ou no S3, sem programa no meio.

## Quanto custa

No sob demanda padrão, há uma taxa por stream ligado e uma por GB que entra e que sai. No provisionado, paga-se por **shard-hora**, com ou sem uso, e por blocos de 25 KB enviados. Os valores de São Paulo não entram nesta página: confira no site do serviço. Um stream parado custa nos dois casos, então apague os de teste.

> [!atencao] Um evento ruim trava a esteira
>
> A Lambda lê o shard em ordem. Se um evento causa erro, ela tenta de novo **o lote inteiro**, e tudo o que vem atrás espera, às vezes por um dia. Configure o número máximo de tentativas, a divisão do lote em caso de erro e um destino para o que falhou. Está em [falhas parciais](/conceitos/processar-lotes-e-falhas-parciais-na-lambda).
