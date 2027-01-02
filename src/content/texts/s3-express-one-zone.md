> [!definicao]
>
> O **S3 Express One Zone** é uma classe do S3 feita para responder **rápido**: menos de dez milésimos de segundo, de forma constante. Em troca, guarda os dados em **uma** zona de disponibilidade e usa um tipo próprio de bucket, o *directory bucket*. Serve para dados de trabalho, lidos milhões de vezes por máquinas vizinhas.

> [!analogia] O tempero ao lado do fogão
>
> A despensa fica no fim do corredor e guarda tudo. Para cozinhar, o sal e o alho ficam em um **potinho ao lado do fogão**. A mão alcança sem olhar. O potinho é pequeno, e se cair, paciência: a despensa tem mais. Ninguém guarda o estoque do ano em cima do fogão.

```animacao
tempero-ao-lado-do-fogao-aws
```

## Quando a demora pesa

O S3 comum leva dezenas de milésimos até o primeiro byte. Para um arquivo de 1 GB, não faz diferença. Para cem mil pedacinhos, faz:

```py espera.py
pedidos, maquinas = 2_000_000, 64
for nome, ms in [("S3 Standard, a 40 ms", 40), ("Express One Zone, a 5 ms", 5)]:
    minutos = pedidos * ms / 1000 / maquinas / 60
    print(f"{nome:<26} {minutos:>5.1f} minutos só esperando".replace(".", ","))
```

```text Estimativa: 2 milhões de leituras, 64 de cada vez
S3 Standard, a 40 ms        20,8 minutos só esperando
Express One Zone, a 5 ms     2,6 minutos só esperando
```

Os 40 e os 5 ms são valores supostos para a conta. Meça os seus. Se as 64 máquinas são placas de vídeo alugadas por hora, essa espera é dinheiro parado.

## O que muda

| | S3 comum | Express One Zone |
| --- | --- | --- |
| Cópias | três zonas ou mais | vários discos, **uma** zona |
| Nome do bucket | `quitanda-treino` | `quitanda-treino--sae1-az1--x-s3` |
| Autenticação | em cada pedido | uma **sessão** de 5 minutos, que o SDK renova |
| Versões, Object Lock, replicação | sim | **não** |
| Notificação de evento, etiquetas | sim | não |
| Ciclo de vida | move e apaga | só apaga |
| Lista em ordem alfabética | sim | não |
| Acrescentar ao fim do arquivo | não | **sim** |
| ETag é MD5 | no envio simples | nunca |

Os pedidos custam menos que no Standard, e guardar custa mais. Compare na página de preços, na linha de São Paulo.

## Criar e usar

Em São Paulo, só a zona `sae1-az1` oferece o serviço. Esse é o **identificador** da zona, igual para todas as contas. Já o nome `sa-east-1a` pode apontar para zonas diferentes em contas diferentes. Descubra qual é a sua:

```bash
aws ec2 describe-availability-zones --query 'AvailabilityZones[].[ZoneName,ZoneId]' --output text
```

Com isso, crie o bucket e use os comandos de sempre:

```bash
aws s3api create-bucket --bucket quitanda-treino--sae1-az1--x-s3 \
  --create-bucket-configuration \
  'Location={Type=AvailabilityZone,Name=sae1-az1},Bucket={DataRedundancy=SingleAvailabilityZone,Type=Directory}'

aws s3 cp dados/ s3://quitanda-treino--sae1-az1--x-s3/dados/ --recursive
```

O laboratório deste guia não emula esse tipo de bucket, então os comandos vêm da documentação e são para a sua conta. Use `cp --recursive`: o `aws s3 sync` **não funciona** com ele.

No código, só muda o nome. O SDK percebe o final `--x-s3` e abre a sessão sozinho:

```py
s3.put_object(Bucket="quitanda-treino--sae1-az1--x-s3", Key="lote-1.bin", Body=dados)
```

A permissão também é outra. Em vez de `s3:GetObject`, a política libera `s3express:CreateSession` no bucket.

## Perto das máquinas

Ganho de verdade só existe com as máquinas **na mesma zona**. Da zona vizinha funciona, mais devagar. Crie também o [endpoint de gateway](/conceitos/gateway-endpoints-na-aws) do S3 Express na VPC, que não tem custo e evita o NAT.

**Um treino por noite**

```fluxo
S3 Standard | guarda a coleção inteira, em várias zonas
Cópia | só o lote de hoje vai para o Express
64 máquinas | leem milhões de pedaços, na mesma zona
Resultado | volta para o S3 Standard
Regra de 2 dias | apaga o lote do Express
```

## Cuidados do dia a dia

- **Dorme sem uso.** Depois de 90 dias sem nenhum pedido, o bucket fica inativo. O primeiro acesso recebe `503` por alguns minutos, até ele acordar. Os dados ficam, e a cobrança também.
- **Prefixo termina em barra.** Listar `dados/lo` não funciona, só `dados/`.
- **Nada de eventos.** Para reagir a um arquivo novo, quem grava precisa avisar.

## Serve para mim?

```ramos
Como são as leituras?
Muitos arquivos pequenos, lidos por várias máquinas juntas -> Express, na mesma zona
Poucos arquivos grandes -> S3 Standard, em partes paralelas
Leitura repetida por uma máquina só -> Instance store, ou memória
O programa precisa de pasta -> S3 Files ou EFS
São fotos do site -> CloudFront na frente do S3 comum
É a única cópia -> Não: uma zona só
```

> [!atencao] Rápido e frágil
>
> "Uma zona" não é detalhe. Um incêndio ou uma enchente naquele conjunto de prédios leva os dados, e não há versão nem réplica para buscar. Tudo o que estiver no Express precisa existir em outro lugar, ou poder ser **refeito**. Escreva de onde ele se refaz antes de criar o bucket.
