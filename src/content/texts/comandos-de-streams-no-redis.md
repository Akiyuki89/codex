> [!definicao]
>
> Folha **completa** de duas famílias. O **stream** é um diário: cada registro fica guardado e pode ser dividido entre trabalhadores. O **Pub/Sub** é um aviso **ao vivo**: quem não está ouvindo perde.

> [!analogia] A bobina e o grito
>
> O stream é a **bobina** da impressora de pedidos: cada pedido sai numerado, fica no papel, e os pizzaiolos **destacam** o seu e **riscam** quando terminam. O Pub/Sub é o **grito** na cozinha: "saiu a quatro!". Quem estava no estoque **não ouviu**, e ninguém grita de novo.

## Stream: escrever

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `XADD` | Acrescentar um registro; `*` cria o número | `XADD pedidos * mesa 4 sabor atum` |
| `XADD … MAXLEN` | Acrescentar e cortar os antigos; `~` corta por volta de | `XADD pedidos MAXLEN ~ 1000 * mesa 5 sabor queijo` |
| `XADD … IDMP` | Não repetir o mesmo evento do mesmo remetente (8.6) | `XADD pedidos IDMP caixa1 evento9 * mesa 6` |
| `XCFGSET` | Ajustar por quanto tempo essa memória dura (8.6) | `XCFGSET pedidos IDMP-DURATION 300` |
| `XTRIM` | Cortar os antigos agora | `XTRIM pedidos MAXLEN 1000` |
| `XDEL` | Apagar registros pelo número | `XDEL pedidos 1-1` |
| `XDELEX` | Apagar, decidindo o que fazer com os pendentes (8.2) | `XDELEX pedidos ACKED IDS 1 1-1` |
| `XSETID` | Mudar o último número; uso raro, de manutenção | `XSETID pedidos 9999999999999-0` |

O número de um registro é `milissegundos-sequência`, por exemplo `1767225600000-0`.

## Stream: ler sem grupo

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `XLEN` | Contar os registros | `XLEN pedidos` |
| `XRANGE` | Ler uma faixa; `-` é o começo, e `+`, o fim | `XRANGE pedidos - + COUNT 2` |
| `XREVRANGE` | Ler do mais novo para o mais velho | `XREVRANGE pedidos + - COUNT 1` |
| `XREAD` | Ler o que veio depois de um número | `XREAD COUNT 10 STREAMS pedidos 1-1` |
| `XREAD … BLOCK` | O mesmo, esperando chegar; `$` é "só o que vier agora" | `XREAD BLOCK 100 STREAMS pedidos $` |

O `BLOCK` é em **milissegundos**, diferente do `BLPOP`, que usa segundos.

## Stream: grupos de trabalho

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `XGROUP CREATE` | Criar o grupo; `0` lê tudo, `$` só o novo | `XGROUP CREATE pedidos cozinha 0 MKSTREAM` |
| `XREADGROUP` | Pegar registros para um trabalhador | `XREADGROUP GROUP cozinha caio COUNT 2 STREAMS pedidos >` |
| `XREADGROUP … CLAIM` | Pegar também os parados há tantos milissegundos (8.4) | `XREADGROUP GROUP cozinha lia CLAIM 60000 STREAMS pedidos >` |
| `XACK` | Confirmar que terminou | `XACK pedidos cozinha 1-1` |
| `XACKDEL` | Confirmar e apagar (8.2) | `XACKDEL pedidos cozinha IDS 1 2-1` |
| `XNACK` | Devolver ao grupo sem terminar (8.8) | `XNACK pedidos cozinha FAIL IDS 1 3-1` |

## Stream: pendentes e resgate

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `XPENDING` | Resumo do que foi pego e não confirmado | `XPENDING pedidos cozinha` |
| `XPENDING … IDLE` | Lista, com filtro por tempo parado | `XPENDING pedidos cozinha IDLE 0 - + 10` |
| `XAUTOCLAIM` | Passar a mim o que está parado há tanto tempo | `XAUTOCLAIM pedidos cozinha lia 0 0 COUNT 10` |
| `XCLAIM` | Passar a mim registros escolhidos | `XCLAIM pedidos cozinha lia 0 4-1` |
| `XINFO STREAM` | Ver a situação do stream | `XINFO STREAM pedidos` |
| `XINFO GROUPS` | Ver os grupos e o atraso de cada um | `XINFO GROUPS pedidos` |
| `XINFO CONSUMERS` | Ver os trabalhadores de um grupo | `XINFO CONSUMERS pedidos cozinha` |

## Stream: cuidar dos grupos

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `XGROUP CREATECONSUMER` | Cadastrar um trabalhador; em geral nasce sozinho | `XGROUP CREATECONSUMER pedidos cozinha duda` |
| `XGROUP DELCONSUMER` | Tirar um trabalhador; os pendentes dele se perdem | `XGROUP DELCONSUMER pedidos cozinha duda` |
| `XGROUP SETID` | Mudar o ponto de leitura do grupo | `XGROUP SETID pedidos cozinha 0` |
| `XGROUP DESTROY` | Apagar o grupo | `XGROUP DESTROY pedidos cozinha` |

## As três palavras dos comandos novos

`XADD`, `XTRIM`, `XDELEX` e `XACKDEL` aceitam uma delas. Dizem o que fazer com os registros que algum grupo ainda não confirmou:

| Palavra | O que faz |
| --- | --- |
| `KEEPREF` | Apaga o registro e deixa a pendência nos grupos; é o padrão |
| `DELREF` | Apaga o registro e também as pendências |
| `ACKED` | Só apaga se todos os grupos já confirmaram |

## Pub/Sub

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `SUBSCRIBE` | Escutar canais | `SUBSCRIBE cozinha salao` |
| `PSUBSCRIBE` | Escutar por padrão | `PSUBSCRIBE mesa:*` |
| `UNSUBSCRIBE` | Parar de escutar; sem nome, para todos | `UNSUBSCRIBE cozinha` |
| `PUNSUBSCRIBE` | Parar de escutar um padrão | `PUNSUBSCRIBE mesa:*` |
| `PUBLISH` | Mandar; devolve quantos receberam | `PUBLISH cozinha "saiu a 4"` |
| `PUBSUB CHANNELS` | Ver os canais com alguém ouvindo | `PUBSUB CHANNELS mesa:*` |
| `PUBSUB NUMSUB` | Contar os ouvintes de cada canal | `PUBSUB NUMSUB cozinha` |
| `PUBSUB NUMPAT` | Contar os padrões em escuta | `PUBSUB NUMPAT` |

No cluster, o aviso comum vai a **todos** os nós. Os de baixo ficam só na parte do cluster dona do canal:

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `SSUBSCRIBE` | Escutar um canal fatiado | `SSUBSCRIBE mesa:4` |
| `SUNSUBSCRIBE` | Parar de escutar | `SUNSUBSCRIBE mesa:4` |
| `SPUBLISH` | Mandar para ele | `SPUBLISH mesa:4 pronto` |
| `PUBSUB SHARDCHANNELS` | Ver os canais fatiados com ouvintes | `PUBSUB SHARDCHANNELS` |
| `PUBSUB SHARDNUMSUB` | Contar os ouvintes de cada um | `PUBSUB SHARDNUMSUB mesa:4` |

## De uso interno

| Comando | O que é |
| --- | --- |
| `XIDMPRECORD` | Usado pelo Redis para levar a memória do `IDMP` às réplicas e ao disco |

## A diferença, ao vivo

```text conversa
> PUBLISH cozinha "ninguém ouviu este"
(integer) 0
Caio> SUBSCRIBE cozinha
1) "subscribe"
2) "cozinha"
3) (integer) 1
> PUBLISH cozinha "saiu a mesa 4"
(integer) 1
(Caio recebe)
1) "message"
2) "cozinha"
3) "saiu a mesa 4"
> XRANGE pedidos - +
1) 1) "1-1"
   2) 1) "mesa"
      2) "4"
```

O primeiro aviso devolveu 0 e sumiu. O registro do stream está lá, mesmo sem ninguém por perto quando ele chegou.

> [!atencao] Esquecer o XACK
>
> O trabalho termina, o cliente come, e o registro continua na lista de pendentes, que só cresce. Alguém o resgata depois, e a pizza sai duas vezes. Confirme logo depois de gravar o resultado.
