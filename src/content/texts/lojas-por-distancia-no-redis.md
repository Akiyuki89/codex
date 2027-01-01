> [!definicao]
>
> "**Perto de mim**" junta três passos: saber **onde** a pessoa está, achar o que fica **em volta** e mostrar os **detalhes** em ordem de distância. O Redis resolve os dois últimos.

> [!analogia] O compasso e a gaveta de fichas
>
> No [mapa com alfinetes](/conceitos/geoespacial-no-redis), a Duda abre o compasso e acha três lojas. Mas o alfinete só tem o **nome**. Telefone, horário e endereço estão na **gaveta de fichas**. Ela pega as três fichas **de uma vez**, na ordem do compasso, e lê para o cliente. Não achou nenhuma? **Abre mais** o compasso.

```animacao
compasso-e-fichas-redis
```

## O mapa e as fichas

```js perto.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
await redis.flushAll()

const lojas = [
  ['centro', 'Beto Centro', -46.6333, -23.5505, 'sim'],
  ['pinheiros', 'Beto Pinheiros', -46.6920, -23.5670, 'sim'],
  ['lapa', 'Beto Lapa', -46.7050, -23.5210, 'nao'],
  ['santos', 'Beto Santos', -46.3336, -23.9608, 'sim'],
]
for (const [id, nome, longitude, latitude, aberta] of lojas) {
  await redis.geoAdd('lojas', { member: id, longitude, latitude })
  await redis.hSet(`loja:${id}`, { nome, aberta })
}

async function perto(aqui, quantas = 3) {
  for (const raio of [2, 5, 20, 100]) {
    const achadas = await redis.geoSearchWith('lojas', aqui, { radius: raio, unit: 'km' },
      ['WITHDIST'], { SORT: 'ASC', COUNT: quantas })
    if (achadas.length === 0) continue
    const fichas = await Promise.all(achadas.map((a) => redis.hGetAll(`loja:${a.member}`)))
    return achadas.map((a, i) => `${fichas[i].nome}, ${Number(a.distance).toFixed(1)} km (aberta: ${fichas[i].aberta})`)
  }
  return []
}

console.log('Na Consolação:', await perto({ longitude: -46.655, latitude: -23.552 }))
console.log('Em Campinas:', await perto({ longitude: -47.0608, latitude: -22.9056 }, 1))
redis.close()
```

O resultado:

```text saída
Na Consolação: [
  'Beto Centro, 2.2 km (aberta: sim)',
  'Beto Pinheiros, 4.1 km (aberta: sim)'
]
Em Campinas: [ 'Beto Lapa, 77.5 km (aberta: nao)' ]
```

Três cuidados no código:

1. **Raio que cresce**: 2, 5, 20, 100 km. Quem está em Campinas não recebe uma tela vazia.
2. **`COUNT`**: traga poucas. Ninguém lê quarenta lojas.
3. **Fichas juntas**: o `Promise.all` manda todos os pedidos em uma viagem.

## Filtrar: só as abertas

O mapa puro não sabe quem está aberta. Filtrar depois tem um defeito: das três mais próximas, talvez as três estejam fechadas. O **índice de busca** filtra **durante**:

```text conversa
> FT.CREATE idx:lojas ON HASH PREFIX 1 loja: SCHEMA nome TEXT aberta TAG lugar GEO
OK
> HSET loja:centro nome "Beto Centro" aberta sim lugar "-46.6333,-23.5505"
(integer) 3
> HSET loja:lapa nome "Beto Lapa" aberta nao lugar "-46.7050,-23.5210"
(integer) 3
> HSET loja:pinheiros nome "Beto Pinheiros" aberta sim lugar "-46.6920,-23.5670"
(integer) 3
> FT.SEARCH idx:lojas "@aberta:{sim} @lugar:[-46.70 -23.53 10 km]" RETURN 1 nome
1) (integer) 2
2) "loja:centro"
3) 1) "nome"
   2) "Beto Centro"
4) "loja:pinheiros"
5) 1) "nome"
   2) "Beto Pinheiros"
```

No campo `GEO`, o ponto é um texto só: longitude, vírgula, latitude. A busca não ordena por distância sozinha; para isso, use `FT.AGGREGATE` com a função `geodistance`:

```text conversa
> FT.AGGREGATE idx:lojas "@aberta:{sim}" LOAD 2 @nome @lugar APPLY "geodistance(@lugar, -46.70, -23.53)" AS metros SORTBY 2 @metros ASC
1) (integer) 2
2) 1) "nome"
   2) "Beto Pinheiros"
   3) "lugar"
   4) "-46.6920,-23.5670"
   5) "metros"
   6) "4195.44"
3) 1) "nome"
   2) "Beto Centro"
   3) "lugar"
   4) "-46.6333,-23.5505"
   5) "metros"
   6) "7173.43"
```

## Coisas que se mexem

Com entregadores de moto, a posição muda a cada poucos segundos:

```text conversa
> GEOADD motos -46.6500 -23.5500 "duda"
(integer) 1
> GEOADD motos -46.6520 -23.5510 "duda"
(integer) 0
> GEOPOS motos "duda"
1) 1) "-46.6520020365715"
   2) "-23.551000454232657"
> ZCARD motos
(integer) 1
```

O segundo `GEOADD` **move** o alfinete. Junte com a ideia de [sinal de vida](/conceitos/quem-esta-online-agora) para tirar do mapa quem desligou o celular.

> [!atencao] Posição é dado sensível
>
> Guarde a localização pelo **menor tempo possível**, peça permissão e arredonde quando não precisar de precisão: duas casas decimais dão cerca de um quilômetro, o bastante para achar uma loja. Nunca mostre a casa de um cliente a outro.
