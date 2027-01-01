> [!definicao]
>
> Um **grupo de consumidores** (*consumer group*) divide os eventos de um [stream](/conceitos/streams-no-redis) entre **vários ajudantes**. Cada evento vai para **um só** deles. O Redis lembra quem pegou o quê e espera a confirmação, o `XACK`.

> [!analogia] Dois pizzaiolos, uma bobina
>
> A bobina imprime os pedidos. O Caio e a Lia trabalham juntos: um pega o 1, outro o 2, e **ninguém faz a mesma pizza**. Ao pegar, põem as iniciais no pedido; ao terminar, um **visto**. Pedido com inicial e **sem visto** é pizza que alguém começou e não acabou. Já a contabilidade lê a **mesma bobina**, do começo, no ritmo dela: é outro grupo.

```animacao
dois-pizzaiolos-redis
```

## Criar o grupo

```text conversa
> XGROUP CREATE pedidos cozinha 0 MKSTREAM
OK
> XADD pedidos 1-0 mesa 4 sabor calabresa
"1-0"
> XADD pedidos 2-0 mesa 7 sabor atum
"2-0"
> XADD pedidos 3-0 mesa 9 sabor milho
"3-0"
```

- `0`: começar do **primeiro** evento. Com `$`, só os que chegarem depois.
- `MKSTREAM`: criar o stream se ele não existir.

Usamos IDs curtos para facilitar a leitura; no dia a dia, deixe o `*`.

## Dividir o trabalho

```text conversa
Caio> XREADGROUP GROUP cozinha caio COUNT 1 STREAMS pedidos >
1) 1) "pedidos"
   2) 1) 1) "1-0"
         2) 1) "mesa"
            2) "4"
Lia> XREADGROUP GROUP cozinha lia COUNT 1 STREAMS pedidos >
1) 1) "pedidos"
   2) 1) 1) "2-0"
         2) 1) "mesa"
            2) "7"
Caio> XACK pedidos cozinha 1-0
(integer) 1
Caio> XREADGROUP GROUP cozinha caio COUNT 1 STREAMS pedidos >
1) 1) "pedidos"
   2) 1) 1) "3-0"
         2) 1) "mesa"
            2) "9"
```

O `>` quer dizer "**o que ninguém do grupo pegou ainda**". Cada um recebeu um pedido diferente. O `XACK` respondeu `1`: um evento confirmado.

## O que fica sem visto

Com um ID no lugar do `>`, o ajudante vê **o que é dele e está pendente**:

```text conversa
> XREADGROUP GROUP cozinha caio STREAMS pedidos 0
1) 1) "pedidos"
   2) 1) 1) "1-0"
         2) 1) "mesa"
            2) "4"
> XACK pedidos cozinha 1-0
(integer) 1
> XREADGROUP GROUP cozinha caio STREAMS pedidos 0
1) 1) "pedidos"
   2) (empty array)
```

É a primeira coisa que um programa deve fazer ao ligar: "deixei algo pela metade?".

## Outro grupo, mesma bobina

```text conversa
> XGROUP CREATE pedidos cozinha 0
OK
> XGROUP CREATE pedidos contabilidade 0
OK
> XREADGROUP GROUP cozinha caio STREAMS pedidos >
1) 1) "pedidos"
   2) 1) 1) "1-0"
         2) 1) "mesa"
            2) "4"
      2) 1) "2-0"
         2) 1) "mesa"
            2) "7"
> XREADGROUP GROUP contabilidade zeca STREAMS pedidos >
1) 1) "pedidos"
   2) 1) 1) "1-0"
         2) 1) "mesa"
            2) "4"
      2) 1) "2-0"
         2) 1) "mesa"
            2) "7"
```

Os dois grupos receberam **tudo**. Dentro do grupo se divide; entre grupos, cada um tem a sua cópia da marcação.

## Um ajudante completo

```js ajudante.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
await redis.flushAll()
await redis.xGroupCreate('pedidos', 'cozinha', '0', { MKSTREAM: true })
for (const mesa of ['4', '7', '9']) await redis.xAdd('pedidos', '*', { mesa })

async function trabalhar(nome) {
  for (;;) {
    const lote = await redis.xReadGroup('cozinha', nome, { key: 'pedidos', id: '>' }, { COUNT: 1, BLOCK: 200 })
    if (!lote) return
    for (const evento of lote[0].messages) {
      console.log(nome, 'fez a mesa', evento.message.mesa)
      await redis.xAck('pedidos', 'cozinha', evento.id)
    }
  }
}

await trabalhar('caio')
console.log('Pendentes:', (await redis.xPending('pedidos', 'cozinha')).pending)
redis.close()
```

O resultado:

```text saída
caio fez a mesa 4
caio fez a mesa 7
caio fez a mesa 9
Pendentes: 0
```

No programa de verdade, o laço não termina: se não veio nada, ele espera de novo. `BLOCK` faz a espera sem gastar processador.

## Apagar o que já foi feito

`XACK` confirma, mas **não apaga** o evento do stream. Para não crescer sem fim:

- `XADD … MAXLEN ~ 10000`: corta os mais velhos ao escrever.
- `XACKDEL`, desde a 8.2: confirma **e** apaga em um passo.

```text conversa
> XACKDEL pedidos cozinha IDS 1 1-0
1) (integer) 1
> XLEN pedidos
(integer) 0
```

> [!atencao] Pode chegar duas vezes
>
> Se o Caio faz a pizza e cai **antes do `XACK`**, o pedido volta para outro. A garantia é "**pelo menos uma vez**". Faça o trabalho ser repetível sem dano: antes de cobrar, confira se aquele pedido já foi cobrado.
