> [!definicao]
>
> Um **ranking por período** responde "quem está na frente **esta semana**?", e não desde sempre. A saída no Redis é ter **um sorted set por período**, com a data no nome, e **somá-los** quando for preciso.

> [!analogia] Uma folha de placar por dia
>
> Os entregadores do Beto disputam quem faz mais entregas. Em vez de um placar eterno, em que o mais antigo sempre ganha, ele prega **uma folha por dia**. Quer saber a semana? **Soma sete folhas** em uma folha nova. Segunda-feira, ninguém precisa apagar nada: a folha do dia nasce em branco.

```animacao
folhas-por-dia-redis
```

## Uma chave por dia

```text conversa
> ZINCRBY placar:2027-01-04 3 "Duda"
"3"
> ZINCRBY placar:2027-01-04 5 "Léo"
"5"
> ZINCRBY placar:2027-01-05 6 "Duda"
"6"
> ZINCRBY placar:2027-01-06 1 "Léo"
"1"
> ZINCRBY placar:2027-01-06 2 "Nina"
"2"
> ZUNIONSTORE placar:semana-1 3 placar:2027-01-04 placar:2027-01-05 placar:2027-01-06
(integer) 3
> ZRANGE placar:semana-1 0 -1 REV WITHSCORES
1) "Duda"
2) "9"
3) "Léo"
4) "6"
5) "Nina"
6) "2"
```

`ZUNIONSTORE destino 3 …`: "junte estas **3** chaves no destino". Quem aparece em mais de uma tem os pontos **somados**.

## Somar na hora ou contar junto

| | Somar os dias | Contar em dois placares |
| --- | --- | --- |
| Como | `ZUNIONSTORE` ao pedir | Dois `ZINCRBY` a cada ponto |
| Escrever | Uma ordem | Uma por período: dia, semana, mês |
| Ler a semana | Precisa juntar | Na hora |
| Períodos livres, como "últimos 7 dias" | Sim | Não |
| Bom para | Muitos períodos diferentes | Poucos períodos, lidos o tempo todo |

O segundo jeito, em um pacote só:

```text conversa
> MULTI
OK
> ZINCRBY placar:dia:2027-01-04 3 "Duda"
QUEUED
> ZINCRBY placar:semana:2027-W01 3 "Duda"
QUEUED
> ZINCRBY placar:mes:2027-01 3 "Duda"
QUEUED
> EXEC
1) "3"
2) "3"
3) "3"
```

`2027-W01` é a semana 1 do ano, no padrão internacional ISO. Use uma biblioteca de datas para calculá-la: a virada do ano tem surpresas.

## Últimos sete dias, sempre

```js semana.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
await redis.flushAll()

const dia = (atras) => new Date(Date.UTC(2027, 0, 10) - atras * 86400000).toISOString().slice(0, 10)
for (let d = 0; d < 10; d++) await redis.zIncrBy(`placar:${dia(d)}`, 1, 'Duda')
await redis.zIncrBy(`placar:${dia(9)}`, 50, 'Léo')

const dias = Array.from({ length: 7 }, (_, d) => `placar:${dia(d)}`)
await redis.zUnionStore('placar:7dias', dias)
await redis.expire('placar:7dias', 60)

console.log('De', dia(6), 'a', dia(0))
console.log(await redis.zRangeWithScores('placar:7dias', 0, 2, { REV: true }))
redis.close()
```

O resultado:

```text saída
De 2027-01-04 a 2027-01-10
[ { value: 'Duda', score: 7 } ]
```

O Léo fez 50 pontos, mas há nove dias: ficou de fora. O resultado vale por **60 segundos**: cem pessoas abrindo o ranking não causam cem somas.

## Dias recentes valem mais

`WEIGHTS` multiplica cada folha por um peso:

```text conversa
> ZUNION 2 hoje ontem WEIGHTS 2 1 WITHSCORES
1) "Léo"
2) "10"
3) "Duda"
4) "12"
```

Sem `REV`, a lista vem do menor para o maior: a Duda, no fim, está na frente. Os pontos de hoje valeram o dobro. É assim que se fazem listas de "em alta".

`AGGREGATE MAX` guarda o **maior** ponto em vez da soma, bom para "melhor resultado do mês".

## Não guarde para sempre

```text conversa
> EXPIRE placar:2027-01-04 3456000 NX
(integer) 1
> TTL placar:2027-01-04
(integer) 3456000
```

Quarenta dias cobrem o mês com folga. Antes de vencer, se quiser a história, copie o resultado final para o banco.

> [!atencao] Que horas vira o dia?
>
> Se o servidor usa o horário de Londres, o dia "vira" às 21h no Brasil, e as entregas da noite caem no placar errado. Escolha um fuso para o negócio, calcule a data nele e use sempre a mesma função.
