> [!definicao]
>
> O cluster encheu. Você liga um **quarto servidor**, e ele fica... parado. Ele só trabalha quando recebe **gavetas**. Passar gavetas de um nó para outro, com o sistema no ar, chama-se *resharding*.

> [!analogia] Chegou o quarto balcão
>
> O Beto instala um balcão novo. Os três antigos continuam lotados, e ele, às moscas: **ninguém foi avisado** de que alguma letra é dele. Então cada balcão antigo **entrega algumas gavetas**, com as fichas dentro. Só depois a placa muda: "**de A a C, no balcão 4**".

```animacao
quarto-balcao-redis
```

## Entra o nó novo

Um cluster com três principais e 900 chaves. Há um sétimo Redis ligado, vazio, na porta 7007:

```bash
redis-cli --cluster add-node 127.0.0.1:7007 127.0.0.1:7001 | tail -1
sleep 2
redis-cli --cluster info 127.0.0.1:7001 | grep -v '^\[' | sed -E 's/\([^)]*\) //'
```

```text saída
[OK] New node added correctly.
127.0.0.1:7001 -> 295 keys | 5461 slots | 1 slaves.
127.0.0.1:7007 -> 0 keys | 0 slots | 0 slaves.
127.0.0.1:7003 -> 307 keys | 5461 slots | 1 slaves.
127.0.0.1:7002 -> 298 keys | 5462 slots | 1 slaves.
```

(O segundo endereço é qualquer nó que já faça parte.) O 7007 entrou com **0 slots**.

## O jeito novo: CLUSTER MIGRATION

Desde o Redis 8.4, o nó que **recebe** pede uma faixa inteira:

```text conversa
> CLUSTER MIGRATION IMPORT 0 1364
"59e500f51fd681e6fa43731b3ea367806cb0cdcc"
```

```bash
redis-cli -p 7007 CLUSTER MIGRATION STATUS ALL | grep -A1 -E '^(slots|state|write_pause_ms)$' | grep -v '^--' | paste -sd' '
```

```text saída
slots 0-1364 state completed write_pause_ms 0
```

O que ele fez: copiou as chaves dessas gavetas como uma réplica copiaria, acompanhou as mudanças e, no fim, **trocou o dono de uma vez**. `write_pause_ms` é quanto as escritas ficaram paradas.

Cada pedido aceita gavetas de **um dono só**. Para equilibrar, pedimos mais duas faixas, uma a cada vez:

```bash
redis-cli -p 7007 CLUSTER MIGRATION IMPORT 5461 6826 > /dev/null; sleep 2
redis-cli -p 7007 CLUSTER MIGRATION IMPORT 10923 12287 > /dev/null; sleep 2
redis-cli --cluster info 127.0.0.1:7001 | grep slots | sed -E 's/\([^)]*\) //'
```

```text saída
127.0.0.1:7001 -> 226 keys | 4096 slots | 1 slaves.
127.0.0.1:7007 -> 219 keys | 4096 slots | 0 slaves.
127.0.0.1:7003 -> 224 keys | 4096 slots | 1 slaves.
127.0.0.1:7002 -> 231 keys | 4096 slots | 1 slaves.
```

Os quatro com 4.096. Nenhuma chave se perdeu: somam 900.

## O jeito de sempre: redis-cli --cluster

Em versões anteriores, e no Valkey até a 8, use estas ferramentas. Elas movem **chave por chave**:

| Comando | Faz |
| --- | --- |
| `--cluster rebalance host:porta --cluster-use-empty-masters` | Divide tudo por igual, inclusive com os novos |
| `--cluster reshard host:porta` | Pergunta quantas gavetas, de onde e para onde |
| `--cluster check host:porta` | Procura gavetas paradas no meio do caminho |
| `--cluster fix host:porta` | Conserta uma mudança interrompida |

Durante essa mudança, os clientes veem `ASK`, e comandos com várias chaves podem receber `TRYAGAIN`. Uma chave **gigante** trava os dois nós enquanto passa.

## Uma réplica para o novo

O 7007 está sozinho: se cair, um quarto dos dados some. Ligue mais um Redis e diga de quem ele é ajudante:

```text
redis-cli --cluster add-node 127.0.0.1:7008 127.0.0.1:7001 \
  --cluster-slave --cluster-master-id <id do 7007>
```

## Diminuir

Para um nó sair, primeiro ele **entrega** as gavetas. Os outros as pedem de volta, e só então ele é esquecido:

```bash
redis-cli -p 7001 CLUSTER MIGRATION IMPORT 0 1364 > /dev/null; sleep 1.5
redis-cli -p 7002 CLUSTER MIGRATION IMPORT 5461 6826 > /dev/null; sleep 1.5
redis-cli -p 7003 CLUSTER MIGRATION IMPORT 10923 12287 > /dev/null; sleep 2.5
id=$(redis-cli -p 7007 CLUSTER MYID)
redis-cli --cluster del-node 127.0.0.1:7001 $id | tail -1
redis-cli --cluster info 127.0.0.1:7001 | grep -c slots
```

```text saída
>>> Sending CLUSTER RESET SOFT to the deleted node.
3
```

Três principais outra vez. Um nó com gavetas não pode ser removido: o comando recusa.

## Achar o que está pesado

Gavetas iguais em número podem ser desiguais em trabalho. Desde a 8.2, cada nó conta quanto cada uma ocupa:

```text conversa
> CLUSTER SLOT-STATS ORDERBY KEY-COUNT LIMIT 2
1) 1) (integer) 5
   2) 1) "key-count"
      2) (integer) 1
2) 1) (integer) 19
   2) 1) "key-count"
      2) (integer) 1
```

Para medir também processador e rede por gaveta, ligue `cluster-slot-stats-enabled yes`.

> [!atencao] Mova antes de encher
>
> Com a memória em 95%, mover gavetas é perigoso: copiar também gasta memória dos dois lados. Cresça quando chegar a uns 70%, fora do horário de pico, e acompanhe a latência durante a mudança.
