> [!definicao]
>
> Uma **transação** do Redis junta vários comandos em um **bloco**. `MULTI` abre, `EXEC` roda tudo de uma vez, `DISCARD` joga fora. Enquanto o bloco roda, **nenhum outro cliente é atendido**. Diferente de um banco comum, ela **não desfaz** o que já fez.

> [!analogia] A lista lida de uma vez só
>
> Duda dita para Ana: "tira uma massa do estoque", "anota no meu nome", "soma na conta". Se ditar **um por um**, outro entregador fala no meio. Então ela **escreve uma lista** e entrega. Ana **lê a lista inteira** antes de ouvir mais alguém. Se um item estiver errado, Ana avisa, mas **não apaga** os outros que já anotou.

```animacao
lista-de-uma-vez-redis
```

## Abrir, enfileirar, executar

```text conversa
> MULTI
OK
> DECR estoque:massa
QUEUED
> LPUSH entregas:duda pedido:88
QUEUED
> EXEC
1) (integer) 9
2) (integer) 1
```

Depois do `MULTI`, cada pedido recebe `QUEUED`: "está na fila". Nada aconteceu ainda. O `EXEC` devolve uma lista com as respostas, na ordem.

Mudou de ideia? `DISCARD` esvazia a fila:

```text conversa
> MULTI
OK
> DECR estoque:massa
QUEUED
> DISCARD
OK
> GET estoque:massa
"10"
```

## Ninguém entra no meio

Ana abre a fila. Antes do `EXEC`, Ivo mexe no quadro. Ele é atendido na hora, porque o bloco de Ana ainda **não começou**:

```text conversa
Ana> SET estoque:massa 10
OK
Ana> MULTI
OK
Ana> DECR estoque:massa
QUEUED
Ivo> SET estoque:massa 3
OK
Ana> GET estoque:massa
QUEUED
Ana> EXEC
1) (integer) 2
2) "2"
```

O bloco partiu do 3 de Ivo, não do 10 que Ana conhecia. A garantia vale **durante** o `EXEC`, não desde o `MULTI`. Se a decisão dependia do 10, use [WATCH](/conceitos/watch-no-redis).

## Dois tipos de erro

O primeiro é o pedido **malformado**: comando que não existe, argumento faltando. O Redis percebe ao enfileirar e recusa o bloco todo:

```text conversa
> MULTI
OK
> SET mesa:4 calabresa
QUEUED
> INCR
(error) ERR wrong number of arguments for 'incr' command
> EXEC
(error) EXECABORT Transaction discarded because of previous errors.
> EXISTS mesa:4
(integer) 0
```

O segundo só aparece **na hora de rodar**: a ordem está bem escrita, e a chave é do tipo errado. Aí os outros valem:

```text conversa
> MULTI
OK
> SET mesa:4 calabresa
QUEUED
> INCR mesa:4
QUEUED
> SET mesa:5 atum
QUEUED
> EXEC
1) OK
2) (error) ERR value is not an integer or out of range
3) OK
> MGET mesa:4 mesa:5
1) "calabresa"
2) "atum"
```

A segunda resposta foi um erro, e as mesas 4 e 5 ficaram gravadas. **Não há rollback**, palavra inglesa para "voltar atrás".

| | Banco relacional | Redis |
| --- | --- | --- |
| Roda tudo junto, sem ninguém no meio | Depende do nível de isolamento | Sim |
| Desfaz se um comando falhar | Sim | **Não** |
| Ler um valor e decidir dentro do bloco | Sim | Não: as respostas só chegam no `EXEC` |
| Espera por travas | Pode esperar | Não trava: fila |

## Pela linguagem

```js bloco.js
import { createClient } from 'redis'
const r = await createClient({ url: 'redis://127.0.0.1:6390' }).connect()
await r.set('estoque:massa', 10)

const [resta, naFila] = await r.multi()
  .decr('estoque:massa')
  .lPush('entregas:duda', 'pedido:88')
  .exec()
console.log({ resta, naFila })

try {
  await r.multi().set('mesa:4', 'calabresa').incr('mesa:4').exec()
} catch (erro) {
  console.log(erro.constructor.name, '|', erro.errorIndexes)
}
console.log('mesa:4 ficou com', await r.get('mesa:4'))
r.destroy()
```

O resultado:

```text saída
{ resta: 9, naFila: 1 }
MultiErrorReply | [ 1 ]
mesa:4 ficou com calabresa
```

O `node-redis` guarda a fila no próprio programa e manda tudo em uma viagem: você ganha o [pipeline](/conceitos/pipelining-no-redis) junto. `errorIndexes` diz **quais** pedidos do bloco falharam, contando do zero.

## Quando usar

```ramos
O que o bloco precisa fazer?
Gravar várias coisas que andam juntas -> MULTI e EXEC
Gravar só se nada mudou desde a leitura -> WATCH, e depois MULTI e EXEC
Ler, comparar e decidir no meio -> script em Lua
Só economizar viagens -> pipeline
```

- **Blocos curtos.** Mil comandos num `EXEC` são mil comandos sem atender ninguém.
- **Comandos que esperam** (`BLPOP`, por exemplo) não esperam dentro do bloco: devolvem vazio na hora.
- **Cluster.** Todas as chaves do bloco precisam morar na mesma gaveta. Use as chaves `{}` no nome.
- **Gravação em disco.** O bloco vai para o AOF inteiro. Se a energia cair no meio da gravação, o pedaço incompleto é descartado ao ligar.

> [!atencao] Achar que o erro cancelou tudo
>
> Quem vem do banco relacional espera que uma falha desfaça o bloco. No Redis, olhe a resposta de **cada** comando. Se não pode haver meio-termo, confira o tipo e os valores **antes**, em um script.
