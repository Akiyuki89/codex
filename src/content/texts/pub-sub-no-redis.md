> [!definicao]
>
> **Pub/Sub** vem de *publish* e *subscribe*: **publicar e assinar**. Alguém publica uma mensagem em um **canal**, e todos que assinam o canal a recebem **na mesma hora**. O Redis só repassa; ele **não guarda**.

> [!analogia] Gritar na cozinha
>
> O Caio grita: "**Sai uma calabresa!**". Quem está na cozinha escuta, sejam duas pessoas ou dez. Quem estava na rua **não escutou**, e o Caio não vai repetir. É rápido e ótimo para avisos. Para o pedido em si, que não pode sumir, existe a comanda.

```animacao
grito-na-cozinha-redis
```

## Assinar e publicar

Três terminais. A Ana e a Bia assinam; o Caio publica:

```text conversa
Ana> SUBSCRIBE forno
1) "subscribe"
2) "forno"
3) (integer) 1
Bia> SUBSCRIBE forno
1) "subscribe"
2) "forno"
3) (integer) 1
Caio> PUBLISH forno "Sai uma calabresa!"
(integer) 2
(Ana recebe)
1) "message"
2) "forno"
3) "Sai uma calabresa!"
(Bia recebe)
1) "message"
2) "forno"
3) "Sai uma calabresa!"
Caio> PUBLISH garagem "Chegou a moto"
(integer) 0
```

- `SUBSCRIBE` responde confirmando a assinatura. Dali em diante, aquela conexão **só ouve**.
- `PUBLISH` devolve **quantos receberam**. No canal `garagem`, ninguém: `0`, e a mensagem evaporou.

## Assinar por padrão

`PSUBSCRIBE` aceita `*`:

```text conversa
Ana> PSUBSCRIBE mesa:*
1) "psubscribe"
2) "mesa:*"
3) (integer) 1
Caio> PUBLISH mesa:4 "pronta"
(integer) 1
(Ana recebe)
1) "pmessage"
2) "mesa:*"
3) "mesa:4"
4) "pronta"
Caio> PUBLISH mesa:7 "falta sal"
(integer) 1
(Ana recebe)
1) "pmessage"
2) "mesa:*"
3) "mesa:7"
4) "falta sal"
```

A resposta traz o padrão, o canal de verdade e a mensagem.

## No programa

A conexão que assina não faz mais nada, então use **duas**:

```js cozinha.js
import { createClient } from 'redis'
const falar = await createClient({ url: process.env.REDIS_URL }).connect()
const ouvir = await falar.duplicate().connect()

await ouvir.subscribe('forno', (mensagem) => {
  const pedido = JSON.parse(mensagem)
  console.log(`Mesa ${pedido.mesa}: ${pedido.sabor} saindo!`)
})

await falar.publish('forno', JSON.stringify({ mesa: 4, sabor: 'calabresa' }))
await falar.publish('forno', JSON.stringify({ mesa: 7, sabor: 'atum' }))

setTimeout(() => { falar.close(); ouvir.close() }, 100)
```

O resultado:

```text saída
Mesa 4: calabresa saindo!
Mesa 7: atum saindo!
```

A mensagem é sempre um **texto**. Para mandar várias informações, monte um JSON.

## Quem está ouvindo?

```text conversa
Ana> SUBSCRIBE forno
1) "subscribe"
2) "forno"
3) (integer) 1
Bia> SUBSCRIBE forno garagem
1) "subscribe"
2) "forno"
3) (integer) 1
1) "subscribe"
2) "garagem"
3) (integer) 2
Caio> PUBSUB CHANNELS
1) "garagem"
2) "forno"
Caio> PUBSUB NUMSUB forno garagem rua
1) "forno"
2) (integer) 2
3) "garagem"
4) (integer) 1
5) "rua"
6) (integer) 0
```

## Pub/Sub ou stream?

| | Pub/Sub | Stream |
| --- | --- | --- |
| Guarda a mensagem | Não | Sim |
| Quem chega atrasado | Perdeu | Lê o passado |
| Confirmação | Não | Sim, com grupos |
| Dividir trabalho | Não, todos recebem | Sim |
| Custo | Muito baixo | Ocupa memória |
| Exemplo | "Ana está digitando…" | "Cobrar o pedido 42" |

## No cluster

Com `PUBLISH`, a mensagem passa por **todos os nós**, mesmo que só um precise. Desde a versão 7, `SPUBLISH` e `SSUBSCRIBE` mantêm cada canal em um grupo de nós, e o tráfego não cresce com o cluster:

```text conversa
Ana> SSUBSCRIBE forno
1) "ssubscribe"
2) "forno"
3) (integer) 1
Caio> SPUBLISH forno "Sai uma calabresa!"
(integer) 1
(Ana recebe)
1) "smessage"
2) "forno"
3) "Sai uma calabresa!"
```

> [!nao] O número do banco não importa
>
> Canais não pertencem a um banco. Quem assina no banco 0 ouve o que foi publicado a partir do banco 5. Use um prefixo no nome se precisar separar.

> [!atencao] Ouvinte lento é desligado
>
> Se alguém assina e não consegue ler depressa, as mensagens se acumulam na memória do Redis. Ao passar de **32 MB**, ou de 8 MB por um minuto, o Redis **corta a conexão**, e o que estava na espera se perde. Receba e passe adiante rápido; o trabalho pesado vai para outro lugar.
