> [!definicao]
>
> **Presença** é saber quem está usando o sistema **agora**. Como a internet cai sem avisar, ninguém confia em um "tchau". Em vez disso, cada aparelho manda um **sinal de vida** a cada poucos segundos. Parou de mandar? Saiu.

> [!analogia] "Ainda aí?"
>
> De minuto em minuto, a Ana passa e cada cliente **levanta a mão**. Ela anota ao lado do nome **a hora em que levantou**. Quer saber quem está na casa? Olha quem levantou a mão **no último minuto**. Quem saiu pela porta dos fundos não precisou avisar: só parou de levantar a mão.

```animacao
levantar-a-mao-redis
```

## Com um sorted set

A pontuação é a **hora do último sinal**. Usamos segundos pequenos para ler melhor:

```text conversa
> ZADD online 1000 "Rosa"
(integer) 1
> ZADD online 1005 "Ivo"
(integer) 1
> ZADD online 1060 "Rosa"
(integer) 0
> ZRANGE online (1005 +inf BYSCORE
1) "Rosa"
> ZCOUNT online (1005 +inf
(integer) 1
> ZREMRANGEBYSCORE online -inf 1005
(integer) 1
> ZRANGE online 0 -1 WITHSCORES
1) "Rosa"
2) "1060"
```

Agora são 1065. "Quem deu sinal depois de 1005?" Só a Rosa. O Ivo parou, e a faxina (`ZREMRANGEBYSCORE`) o tira.

O `ZADD` de novo só **atualiza** a hora: a mesma pessoa não aparece duas vezes.

## Em um programa

```js presenca.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))
const JANELA = 300 // em milissegundos; na vida real, 60 segundos

const sinal = (quem) => redis.zAdd('online', { score: Date.now(), value: quem })
async function quemEsta() {
  await redis.zRemRangeByScore('online', '-inf', Date.now() - JANELA)
  return redis.zRange('online', 0, -1)
}

await sinal('Rosa')
await sinal('Ivo')
console.log('Agora:', await quemEsta())

await esperar(200)
await sinal('Rosa')
await esperar(200)
console.log('Depois:', await quemEsta())
redis.close()
```

O resultado:

```text saída
Agora: [ 'Rosa', 'Ivo' ]
Depois: [ 'Rosa' ]
```

O Ivo não deu o segundo sinal e saiu sozinho.

## De quanto em quanto tempo?

| Sinal a cada | Considera fora após | Resultado |
| --- | --- | --- |
| 20 segundos | 60 segundos | Bom para conversa |
| 1 minuto | 3 minutos | Leve, um pouco atrasado |
| 5 segundos | 15 segundos | Muito vivo e muito tráfego |

A regra: o limite deve aguentar **dois sinais perdidos**. Uma falha de rede não expulsa ninguém.

Com cem mil pessoas mandando sinal a cada 20 segundos, são cinco mil escritas por segundo. O Redis aguenta com folga.

## Visto por último

O mesmo sorted set responde "**há quanto tempo** o Ivo esteve aqui?":

```text conversa
> ZSCORE visto "Ivo"
"1005"
```

Para isso, **não** faça a faxina nessa chave, ou guarde duas: `online`, com faxina, e `visto`, sem.

## Só contar, gastando pouco

Se você quer só o **número**, um HyperLogLog por minuto resolve com no máximo 12 KB cada, seja qual for a multidão:

```text conversa
> PFADD ativos:20h10 "Rosa" "Ivo" "Nina"
(integer) 1
> PFADD ativos:20h11 "Rosa" "Léo"
(integer) 1
> PFCOUNT ativos:20h10 ativos:20h11
(integer) 4
> EXPIRE ativos:20h10 3600
(integer) 1
```

Quatro pessoas diferentes em dois minutos.

## Outros jeitos

| Jeito | Quando serve |
| --- | --- |
| Uma chave por pessoa com prazo (`SET online:rosa 1 EX 60`) | Perguntar sobre **uma** pessoa. Listar todas é ruim |
| Hash com prazo por campo (`HSETEX`) | Listar quem está em uma **sala** pequena |
| Bitmap por dia | "Entrou hoje?", com IDs numéricos |

> [!atencao] Presença é informação pessoal
>
> Mostrar "online" ou "visto às 23h47" revela a rotina de alguém. Ofereça a opção de esconder, guarde por pouco tempo e mostre só para quem tem motivo para ver.
