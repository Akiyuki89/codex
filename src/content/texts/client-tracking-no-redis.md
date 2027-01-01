> [!definicao]
>
> **Cache no cliente** é guardar a resposta na **memória do próprio programa**, para nem falar com o Redis. O **client tracking** resolve o defeito disso: o Redis anota quais chaves você leu e **manda um aviso** quando uma delas muda.

> [!analogia] O caderninho no bolso
>
> O Léo, garçom, cansa de ir ao quadro ver o preço da calabresa. Anota no **caderninho do bolso**. É instantâneo, até o preço mudar e ele cobrar errado. Então combinam: a Ana sabe **quem anotou o quê**. Se o preço muda, ela grita: "**Léo, risca a calabresa!**". Ele risca, e, na próxima, vem olhar o quadro.

```animacao
caderninho-do-leo-redis
```

## Ver o aviso chegar

Com o protocolo novo, o RESP3, o aviso chega na mesma conversa:

```text conversa
Léo> CLIENT TRACKING ON
OK
Léo> GET preco:calabresa
"42"
Ana> SET preco:calabresa 45
OK
(Léo recebe)
1> "invalidate"
2> 1) "preco:calabresa"
Ana> SET preco:calabresa 48
OK
Léo> GET preco:calabresa
"48"
```

O Léo recebeu `invalidate` com o **nome** da chave. Veio só o nome, não o valor novo. E veio **uma vez**: na segunda mudança, ele já não tinha nada anotado, e o Redis não repete. Para voltar a receber avisos, ele precisa ler de novo.

## Pronto no cliente do Node.js

Ninguém faz isso na mão. O cliente oficial traz o cache local pronto:

```js bolso.js
import { createClient } from 'redis'
const url = process.env.REDIS_URL

const leo = await createClient({
  url,
  RESP: 3,
  clientSideCache: { ttl: 0, maxEntries: 1000, evictPolicy: 'LRU' },
}).connect()
const ana = await createClient({ url }).connect()
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))

await ana.set('preco:calabresa', '42')
await leo.get('preco:calabresa')

const inicio = performance.now()
for (let i = 0; i < 10000; i++) await leo.get('preco:calabresa')
console.log('10 mil leituras do bolso:', Math.round(performance.now() - inicio), 'ms')

await ana.set('preco:calabresa', '45')
await esperar(50)
console.log('Depois da mudança:', await leo.get('preco:calabresa'))

leo.close()
ana.close()
```

O resultado:

```text saída
10 mil leituras do bolso: 30 ms
Depois da mudança: 45
```

Dez mil leituras pela rede levariam mais de um segundo. Do bolso, quase nada, e o preço novo apareceu sem ninguém pedir.

## Os modos

| Modo | O Redis lembra o que você leu? | Bom para |
| --- | --- | --- |
| Padrão | Sim, chave por chave, e isso gasta memória dele | Poucas chaves muito lidas |
| `BCAST PREFIX preco:` | Não: avisa sobre **tudo** que começa com o prefixo | Muitos clientes, grupos de chaves |
| `OPTIN` | Só o que você marcar com `CLIENT CACHING YES` | Escolher a dedo |
| `NOLOOP` | Não avisa sobre mudanças feitas por **você mesmo** | Quem lê e escreve |

O modo por prefixo:

```text conversa
Léo> CLIENT TRACKING ON BCAST PREFIX preco:
OK
Ana> SET preco:atum 48
OK
(Léo recebe)
1> "invalidate"
2> 1) "preco:atum"
Ana> SET mesa:4 "atum"
OK
```

Só `preco:atum` gerou aviso.

## O que guardar no bolso

- Sim: preços, configurações, cardápio. Muito lidos, pouco mudados.
- Não: contadores, estoque, posição no ranking. Mudam o tempo todo, e cada mudança é um aviso.

> [!atencao] Perdeu a linha, rasgue o caderninho
>
> Se a conexão cai por dez segundos, os avisos desse tempo se perderam. Ao reconectar, **esvazie** a cópia local. Os clientes oficiais fazem isso. E ponha um prazo máximo na cópia, como rede de segurança.
