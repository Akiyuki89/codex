> [!definicao]
>
> Uma réplica tem todos os dados. Por que não usá-la para **responder leituras**? Pode. O preço é aceitar que ela às vezes mostra o mundo **de um instante atrás**.

> [!analogia] Olhar o quadro dos fundos
>
> O salão da frente está cheio, e todos querem ver o quadro. O Beto manda metade olhar o **quadro dos fundos**. Para saber o cardápio, tanto faz. Mas a Rosa **acabou de mudar** o pedido dela na frente e correu para conferir nos fundos: **ainda estava o antigo**. Ela achou que o pedido tinha se perdido.

```animacao
quadro-dos-fundos-redis
```

## Ver o atraso acontecer

```js atraso.js
import { createClient } from 'redis'
const principal = await createClient({ url: 'redis://127.0.0.1:6380' }).connect()
const replica = await createClient({ url: 'redis://127.0.0.1:6381' }).connect()

let velhas = 0
const total = 3000
for (let i = 1; i <= total; i++) {
  principal.set('contador', i)
  const lido = Number(await replica.get('contador'))
  if (lido < i) velhas++
}
await new Promise((ok) => setTimeout(ok, 50))
console.log(`Lidas antes da hora: ${velhas} de ${total}`)
console.log('Depois de 50 ms, a réplica diz:', await replica.get('contador'))
principal.destroy(); replica.destroy()
```

O resultado:

```text saída
Lidas antes da hora: 2949 de 3000
Depois de 50 ms, a réplica diz: 3000
```

O programa lê na réplica **sem esperar** a escrita, o pior caso. Um instante depois, está tudo igual. Isso tem nome: **consistência eventual**, "em algum momento, fica certo".

## O que pode e o que não pode

| Leitura | Na réplica? |
| --- | --- |
| Cardápio, página inicial, ranking | Sim |
| Relatórios e `SCAN` de tudo | Sim, e é uma ótima ideia |
| O perfil que a pessoa **acabou de** editar | Não |
| Conferir uma trava ou um código de uso único | **Nunca** |
| Saldo antes de gastar | **Nunca** |

A regra: se um valor velho faz o programa **tomar uma decisão errada**, leia do principal.

## No programa

Duas conexões com nomes claros, e a escolha fica à vista em cada chamada:

```js duas.js
import { createClient } from 'redis'
const escrita = await createClient({ url: 'redis://127.0.0.1:6380' }).connect()
const leitura = await createClient({ url: 'redis://127.0.0.1:6381' }).connect()

await escrita.hSet('perfil:7', { nome: 'Rosa', bairro: 'Centro' })
const recemEditado = await escrita.hGet('perfil:7', 'bairro')
await escrita.wait(1, 500)
const visitante = await leitura.hGet('perfil:7', 'bairro')
console.log({ recemEditado, visitante })
escrita.destroy(); leitura.destroy()
```

O resultado:

```text saída
{ recemEditado: 'Centro', visitante: 'Centro' }
```

Com Sentinel ou cluster, as bibliotecas fazem essa escolha: procure por `useReplicas`, `scaleReads` ou `readFrom`, conforme a linguagem.

## Se o principal some

```bash
redis-cli -p 6380 SHUTDOWN NOSAVE
sleep 1.5
redis-cli -p 6381 INFO replication | grep master_link
redis-cli -p 6381 HGET perfil:7 nome
redis-cli -p 6381 CONFIG SET replica-serve-stale-data no
redis-cli -p 6381 HGET perfil:7 nome
```

```text saída
master_link_status:down
master_link_down_since_seconds:2
Rosa
OK
MASTERDOWN Link with MASTER is down and replica-serve-stale-data is set to 'no'.
```

De fábrica, a réplica **continua respondendo** com o que tinha. Com `replica-serve-stale-data no`, ela prefere um erro (`MASTERDOWN`) a um dado que pode ser velho. Para cache, o primeiro é melhor.

## Prazo nas réplicas

Quem apaga as chaves vencidas é o principal, que manda um `DEL` para todos. A réplica não apaga por conta própria. Mas, se alguém pedir uma chave já vencida, ela responde que **não existe**. Você não lê dado vencido.

## Será que você precisa?

Um Redis atende dezenas de milhares de leituras por segundo. Antes de dividir, confira:

1. O processador do principal passa de 80%? Se não, o problema é outro.
2. Há comandos lentos (`KEYS`, `HGETALL` gigante)? Conserte-os primeiro.
3. É **uma** chave muito quente? Um cache no próprio programa resolve melhor.

> [!atencao] A réplica de leitura é também a reserva
>
> Se as leituras ocupam 70% do principal e 70% da réplica, no dia em que um cair o outro recebe 140%. E cai. Quem divide leitura precisa de máquinas a mais, para que falte uma e ainda sobre folga.
