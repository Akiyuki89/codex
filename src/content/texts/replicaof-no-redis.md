> [!definicao]
>
> **Replicação** é manter **outro servidor com os mesmos dados**. O que recebe as escritas é o **principal** (nos comandos, *master*). O que copia é a **réplica** (nas respostas antigas, *slave*). Se o principal quebrar, há outro igual.

> [!analogia] O segundo quadro
>
> O Beto abriu um **segundo balcão** no salão dos fundos, com um quadro igual. Um ajudante fica de olho no primeiro e **copia cada mudança**. Quem quer **mudar** algo vai ao primeiro balcão. Quem só quer **olhar** pode ir a qualquer um. E, se o primeiro cair na chuva, o segundo já está com tudo escrito.

```animacao
segundo-quadro-redis
```

## Ligando

Aqui os dois rodam na mesma máquina, em portas diferentes. Na vida real, cada um fica em uma máquina:

```bash
redis-server --port 6380 --daemonize yes
redis-server --port 6381 --replicaof 127.0.0.1 6380 --daemonize yes
```

Em um servidor já ligado, o comando é `REPLICAOF 127.0.0.1 6380`. Cuidado: ao virar réplica, ele **apaga o que tinha** e fica com os dados do outro.

## Escrever aqui, ler lá

```bash
redis-cli -p 6380 SET mesa:4 calabresa
sleep 0.1
redis-cli -p 6381 GET mesa:4
redis-cli -p 6381 SET mesa:5 atum
```

```text saída
OK
calabresa
READONLY You can't write against a read only replica.
```

A réplica tem a mesa 4 e **recusou** a escrita. Isso é o `replica-read-only yes`, de fábrica. Não desligue: o que fosse escrito nela não existiria no principal e sumiria na próxima cópia.

## Está tudo bem?

```bash
redis-cli -p 6381 INFO replication | grep -E '^(role|master_host|master_link|master_last_io)'
redis-cli -p 6380 INFO replication | grep -E '^(role|connected|slave0)'
```

```text saída
role:slave
master_host:127.0.0.1
master_link_status:up
master_last_io_seconds_ago:0
master_link_up_since_seconds:1
role:master
connected_slaves:1
slave0:ip=127.0.0.1,port=6381,state=online,offset=0,lag=1,io-thread=0
```

| Linha | O que observar |
| --- | --- |
| `master_link_status` | Tem de ser `up` |
| `connected_slaves` | Quantas réplicas o principal enxerga |
| `offset` | Até que ponto cada uma chegou |
| `lag` | Há quantos segundos ela deu notícia. O normal é 0 ou 1 |

## Como a cópia acontece

**Uma réplica nova**

```fluxo
Ela se apresenta ao principal | PSYNC
O principal tira uma foto e a envia | A cópia completa
Enquanto isso, ele anota as mudanças | Para não perder nada
Ela carrega a foto e recebe as anotações | Ficaram iguais
Cada escrita passa a ser enviada na hora | Por essa mesma conexão
```

O principal **não espera** a réplica para responder ao cliente. Por isso a cópia é chamada de **assíncrona**, e por isso existe um atraso, quase sempre de milissegundos.

## Com senha

Se o principal pede senha, a réplica precisa dela:

```ini
replicaof 10.0.0.5 6379
masterauth a-senha-do-principal
requirepass a-mesma-senha
```

Com ACL, use também `masteruser`, com um usuário que só tenha `+psync +replconf +ping`.

## Quantas réplicas?

| Quantas | Serve para |
| --- | --- |
| 1 | Ter para onde ir se o principal cair |
| 2 | Continuar com uma de reserva durante uma troca. É o mais comum |
| Várias | Dividir muita leitura |

Cada réplica é uma máquina com **a mesma memória** do principal. Com muitas, ligue uma à outra (réplica de réplica), para o principal não enviar tudo para todas.

## Três enganos comuns

- **"Tenho réplica, não preciso de cópia de segurança."** Um `DEL` por engano chega à réplica em milissegundos.
- **"Se o principal cair, a réplica assume."** Sozinha, não. Alguém precisa mandar: [você](/conceitos/failover-manual-no-redis) ou o [Sentinel](/conceitos/sentinel-no-redis).
- **"Duas réplicas dobram a escrita."** Não. Toda escrita passa pelo principal. Para dividir escrita existe o [cluster](/conceitos/slots-no-redis-cluster).

> [!atencao] O principal sem disco que religa vazio
>
> Se o principal não grava em disco e um programa o **religa sozinho** depois de uma queda, ele volta **vazio**, e as réplicas copiam o vazio. Perdeu-se tudo, com duas réplicas em pé. Ligue a gravação em disco no principal ou desligue o religamento automático.
