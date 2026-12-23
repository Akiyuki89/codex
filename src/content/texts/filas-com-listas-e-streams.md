O Redis pode agir como um message broker simples. Há dois caminhos: listas e Streams.

## Listas como filas

```fluxo
Produtor
fila:tarefas
Consumidor
```

Os produtores empilham mensagens:

```redis
LPUSH fila:tarefas "tarefa1"
LPUSH fila:tarefas "tarefa2"
```

Os consumidores removem do fim (FIFO), então `tarefa1` sai primeiro:

```redis
RPOP fila:tarefas
```

Com bloqueio, o consumidor espera até chegar uma mensagem:

```redis
BRPOP fila:tarefas 0
```

## Streams para mensageria moderna

O `XADD` adiciona um evento:

```redis
XADD pedidos * user "123" produto "laptop"
```

O `XREADGROUP` lê em grupos de consumidores, e cada worker recebe uma parte. O grupo precisa ser criado antes:

```redis
XGROUP CREATE pedidos workers 0
XREADGROUP GROUP workers worker-1 COUNT 1 STREAMS pedidos >
```

Streams oferecem confirmação (acknowledgement), recuperação das mensagens não confirmadas e histórico. São bem mais robustos que listas.

> [!sim] Qual escolher
>
> Para sistemas sérios de mensageria no Redis, hoje se prefere `Streams` em vez de `Lists`.
