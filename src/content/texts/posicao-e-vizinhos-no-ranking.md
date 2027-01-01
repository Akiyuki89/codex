> [!definicao]
>
> Quem está em 4.821º lugar não se importa com o top 10. Quer saber **a própria posição**, **quem está logo acima** e **quantos pontos faltam**. O [sorted set](/conceitos/ranking-com-sorted-sets) responde às três.

> [!analogia] Seu lugar na fila da padaria
>
> Você não precisa conhecer os primeiros da fila. Quer saber **quantos há na sua frente**, e ver **as costas** de quem está logo adiante e **o rosto** de quem está atrás. A Ana olha o placar de ímãs, acha o seu nome e mostra só **aquele pedaço** da parede.

```animacao
pedaco-do-placar-redis
```

## A posição

```text conversa
> ZADD placar 200 "duda" 150 "ivo" 90 "leo" 85 "rosa" 80 "nina" 10 "zeca"
(integer) 6
> ZREVRANK placar "rosa"
(integer) 3
> ZREVRANK placar "rosa" WITHSCORE
1) (integer) 3
2) "85"
> ZREVRANK placar "ninguem"
(nil)
> ZCARD placar
(integer) 6
```

A contagem começa em **zero**. `3` é o **quarto** lugar. Mostre sempre com mais um. `WITHSCORE`, desde a versão 7.2, traz os pontos junto.

## Os vizinhos

Posição 3: peça da 2 à 4.

```text conversa
> ZRANGE placar 2 4 REV WITHSCORES
1) "leo"
2) "90"
3) "rosa"
4) "85"
5) "nina"
6) "80"
```

### A armadilha da borda

Para quem está em **primeiro**, a conta dá de -1 a 1. Só que `-1`, no Redis, é **o último**:

```text conversa
> ZRANGE placar -1 1 REV
(empty array)
> ZRANGE placar 0 1 REV
1) "duda"
2) "ivo"
```

A primeira veio vazia. Nunca deixe o começo ficar abaixo de zero.

## Tudo em uma função

```js vizinhos.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
await redis.zAdd('placar', [['duda', 200], ['ivo', 150], ['leo', 90], ['rosa', 85], ['nina', 80], ['zeca', 10]]
  .map(([value, score]) => ({ value, score })))

async function emVolta(quem, raio = 1) {
  const posicao = await redis.zRevRank('placar', quem)
  if (posicao === null) return console.log(quem, 'ainda não pontuou')

  const inicio = Math.max(0, posicao - raio)
  const gente = await redis.zRangeWithScores('placar', inicio, posicao + raio, { REV: true })
  gente.forEach((p, i) => {
    const seta = p.value === quem ? '→' : ' '
    console.log(`${seta} ${inicio + i + 1}º ${p.value.padEnd(5)} ${p.score}`)
  })

  const eu = gente[posicao - inicio]
  const acima = gente[posicao - inicio - 1]
  if (acima) console.log(`  faltam ${acima.score - eu.score + 1} para passar ${acima.value}`)
}

await emVolta('rosa')
await emVolta('duda')
await emVolta('bia')
redis.close()
```

O resultado:

```text saída
  3º leo   90
→ 4º rosa  85
  5º nina  80
  faltam 6 para passar leo
→ 1º duda  200
  2º ivo   150
bia ainda não pontuou
```

## Empates

Com a mesma pontuação, a ordem é alfabética, e invertida com `REV`. Isso é injusto: quem chegou **primeiro** aos 100 pontos deveria ficar na frente.

O truque é pôr o **horário na parte decimal** dos pontos. Quanto mais cedo, maior a fração:

```js empate.js
const FIM = 2_000_000_000 // um momento bem no futuro, em segundos
const comDesempate = (pontos, quando) => pontos + (FIM - quando) / FIM

const ana = comDesempate(100, 1_798_800_000)
const bia = comDesempate(100, 1_798_803_600)
console.log('Ana, mais cedo:', ana)
console.log('Bia, uma hora depois:', bia)
console.log('Ana na frente?', ana > bia, '| pontos para mostrar:', Math.floor(ana))
```

O resultado:

```text saída
Ana, mais cedo: 100.1006
Bia, uma hora depois: 100.1005982
Ana na frente? true | pontos para mostrar: 100
```

Com isso, some pontos recalculando o valor inteiro, e não com `ZINCRBY`.

## Quantos estão na minha faixa?

```text conversa
> ZCOUNT placar (85 +inf
(integer) 3
> ZCOUNT placar 80 100
(integer) 3
```

O primeiro diz quantos têm **mais** que 85. Somado a um, é a posição considerando empates como iguais ("dois em terceiro lugar").

## Rápido até quando?

Achar a posição custa por volta de 20 passos em um milhão de participantes, e 27 em cem milhões. O que pesa é a **memória**: conte perto de 100 bytes por pessoa.

> [!atencao] A posição muda enquanto você lê
>
> Entre o `ZREVRANK` e o `ZRANGE`, alguém pode pontuar, e os vizinhos saem deslocados. Em um jogo, ninguém nota. Se precisa ser exato, faça as duas leituras em um script.
