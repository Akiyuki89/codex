> [!definicao]
>
> O **Amazon MemoryDB** é um **banco de dados** que mora na memória e fala a língua do Valkey e do Redis. A diferença para um cache: antes de responder "gravei", ele anota a mudança num **diário** copiado em várias [zonas](/conceitos/zonas-de-disponibilidade-na-aws). Se o servidor queima, nada do que foi confirmado some.

> [!analogia] A comanda em três vias
>
> No restaurante apressado, o garçom guarda o pedido **de cabeça**. É rápido, até ele tropeçar e esquecer. No restaurante cuidadoso, ele escreve numa **comanda em três vias** antes de dizer "anotado". Gasta dois segundos a mais. Se ele for embora, outro garçom pega a via e continua.

```animacao
comanda-em-tres-vias-aws
```

## O que um cache comum perde

No cache comum, o nó principal responde na hora e manda a mudança para a réplica **depois**. Se ele cai nesse meio-tempo, a réplica assume sem saber das últimas gravações.

Este modelo em Python imita os dois jeitos. Ele não é o serviço: serve para ver onde a perda acontece.

```py queda.py
import random
random.seed(7)

def gravar(n, diario_antes):
    confirmados, copia = [], []
    a_caminho = []
    for pedido in range(1, n + 1):
        if diario_antes:
            copia.append(pedido)          # 1º anota no diário de outra zona
        else:
            a_caminho.append(pedido)      # a cópia sai depois
            while a_caminho and random.random() < 0.6:
                copia.append(a_caminho.pop(0))
        confirmados.append(pedido)        # só agora diz "gravei" ao cliente
    return confirmados, copia             # aqui o principal queima

for nome, antes in [("cópia depois", False), ("diário antes", True)]:
    ok, copia = gravar(1000, antes)
    print(f"{nome}: confirmados {len(ok)}, sobraram {len(copia)}, perdidos {len(ok) - len(copia)}")
```

O resultado:

```text saída
cópia depois: confirmados 1000, sobraram 995, perdidos 5
diário antes: confirmados 1000, sobraram 1000, perdidos 0
```

A perda é pequena e **rara**, e por isso enganosa. Para uma vitrine, tanto faz. Para o saldo de pontos do cliente, não.

## Os números

| | ElastiCache comum | MemoryDB |
|---|---|---|
| Ler | microssegundos | microssegundos |
| Gravar | microssegundos | poucos **milissegundos** |
| Queda do principal | pode perder as últimas gravações | não perde o que foi confirmado |
| Papel | cache na frente de um banco | o **próprio** banco |
| Tamanho | o que cabe na memória | o que cabe na memória |

Ler do nó principal dá sempre o valor mais novo. Ler de uma réplica pode dar um valor um pouco atrasado.

## O ElastiCache aprendeu a fazer o mesmo

Por anos, essa garantia foi só do MemoryDB. A partir do **Valkey 9.0**, o ElastiCache tem uma opção de **durabilidade**, com o mesmo tipo de diário em várias zonas:

| Modo | A gravação espera o diário? | Na queda |
|---|---|---|
| síncrono | sim: poucos milissegundos | não perde nada |
| assíncrono | não: microssegundos | pode perder até os **10 últimos segundos** |
| desligado | não há diário | o cache comum |

Há condições: modo cluster ligado, ao menos uma réplica por parte, e não vale na versão sem servidor. Cada nó principal aceita até 100 MB de gravação por segundo.

Nas perguntas frequentes do próprio MemoryDB, a AWS responde que, para **projetos novos**, recomenda o **ElastiCache**. Então:

```ramos
Qual usar?
Só quero aliviar o banco -> ElastiCache sem durabilidade
Projeto novo que precisa guardar na memória -> ElastiCache com Valkey 9 e durabilidade síncrona
Já uso MemoryDB e funciona -> fique onde está
Gravar em várias regiões ao mesmo tempo -> MemoryDB Multi-Region, se a sua região participa
Os dados não cabem na memória -> DynamoDB ou Aurora
```

O MemoryDB Multi-Region não incluía São Paulo em janeiro de 2027.

## Criar

```bash
aws memorydb create-cluster --cluster-name quitanda-pontos \
  --engine valkey --node-type db.t4g.small --acl-name open-access \
  --num-shards 1 --num-replicas-per-shard 1 \
  --query 'Cluster.[Name,Status,NumberOfShards]'
```

```json saída
[
    "quitanda-pontos",
    "available",
    1
]
```

A resposta é de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que só guarda a ficha do cluster: a durabilidade em si não foi testada aqui.

`open-access` deixa qualquer um da rede entrar sem senha. Serve para experimentar. Em produção, crie uma ACL com usuário e senha.

## Para que serve um banco na memória

- **Placar de jogo** e filas de prioridade, com os [conjuntos ordenados](/conceitos/sorted-sets-no-redis).
- **Saldo de pontos** ou limite de uso, que soma e confere milhares de vezes por segundo.
- **Memória de um assistente de IA**, com busca por semelhança.

## Quando não usar

Para pedidos, clientes e notas fiscais da quitanda. Memória é muito mais cara que disco, e não há `JOIN` nem relatório. Um [Aurora](/conceitos/como-o-aurora-guarda-os-dados) responde em poucos milissegundos, e ninguém nota a diferença numa tela de pedido.

O preço do MemoryDB é por hora de nó, mais os gigabytes gravados. Ele não está na tabela que usamos nesta trilha: confira na [página oficial](https://aws.amazon.com/memorydb/pricing/).

> [!atencao] Durável não é o mesmo que backup
>
> O diário protege contra a **máquina** que queima. Um `FLUSHALL` digitado na janela errada também é gravado no diário, com todo o cuidado, em três zonas. Ligue as fotos automáticas e tire do usuário do sistema a permissão de apagar tudo.
