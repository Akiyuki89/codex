> [!definicao]
>
> **Thread** é uma linha de trabalho dentro de um programa, como um funcionário. O Redis tem **um só** funcionário para executar os comandos. Milhares de clientes podem estar conectados, mas as ordens deles entram em **uma fila** e saem **uma por vez**.

> [!analogia] Só a Ana escreve no quadro
>
> No balcão do Beto, várias pessoas fazem pedidos, mas **só a Ana** segura o giz. Ninguém escreve por cima de ninguém. Como cada anotação leva um segundo, a fila voa. O problema aparece quando alguém pede: "Ana, leia o quadro **inteiro** em voz alta".

```animacao
so-um-giz-redis
```

## Por que um só dá conta

Parece pouco. Mas olhe o que um comando comum custa. Vamos gravar mil chaves e perguntar ao Redis quanto tempo ele **trabalhou**:

```bash
redis-cli CONFIG RESETSTAT
for i in $(seq 1000); do echo "SET mesa:$i aberta"; done | redis-cli > /dev/null
redis-cli INFO commandstats | grep cmdstat_set:
```

```text saída
OK
cmdstat_set:calls=1000,usec=2180,usec_per_call=2.18,rejected_calls=0,failed_calls=0
```

`usec_per_call` é o tempo médio de cada `SET`, em **microssegundos** (milionésimos de segundo). Com tarefas desse tamanho, um funcionário atende centenas de milhares por segundo. Na prática, a rede costuma cansar antes dele.

## O que se ganha com isso

Com vários funcionários mexendo no mesmo dado, cada um precisaria **trancar** o dado antes de usar. Trancar, esperar e destrancar custa tempo e gera defeitos difíceis de achar. Com uma fila só, nada disso existe:

| Com várias threads | Com uma fila |
| --- | --- |
| Trancas em toda parte | Nenhuma tranca |
| Dois podem ler o mesmo número e errar a conta | Um termina antes de o outro começar |
| A ordem varia | A ordem é a de chegada |

## O preço: um lento atrasa todos

Vamos criar 200 mil chaves e pedir **todas** de uma vez com `KEYS *`. Depois, o `SLOWLOG` conta quanto o comando demorou:

```text conversa
> CONFIG SET slowlog-log-slower-than 1000
OK
> EVAL "for i=1,200000 do redis.call('SET','pedido:'..i,i) end return 'pronto'" 0
"pronto"
> SLOWLOG LEN
(integer) 1
```

```bash
redis-cli SLOWLOG GET 1 | sed -n '3,5p'
```

```text saída
15703
KEYS
*
```

O primeiro número é o tempo em microssegundos. Uma ordem só levou mais de dez mil microssegundos, contra um ou dois de um `GET`. Enquanto isso, **ninguém mais foi atendido**.

Ordens que percorrem tudo, e que pedem cuidado: `KEYS`, `SMEMBERS` e `HGETALL` em coleções enormes, `SORT` de listas longas e scripts demorados.

> [!nao] Hoje há ajudantes
>
> O Redis pode usar outras threads para ler e escrever na rede e para apagar coisas grandes ao fundo. A **execução dos comandos** continua em uma fila só. Veja [Threads de entrada e saída](/conceitos/threads-de-io-no-redis).

> [!atencao] Pense no tamanho da ordem
>
> Antes de usar um comando em produção, pergunte: "ele olha uma coisa ou olha todas?". A documentação de cada comando traz essa informação na linha *Time complexity*. `O(1)` é custo fixo; `O(N)` cresce com a quantidade.
