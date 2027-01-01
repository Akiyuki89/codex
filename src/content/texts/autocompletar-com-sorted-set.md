> [!definicao]
>
> **Autocompletar** é mostrar sugestões enquanto a pessoa digita: ela escreve "ca", e aparecem "calabresa" e "catupiry". A resposta precisa vir em milissegundos, a **cada letra**. O Redis faz isso com uma lista em ordem alfabética.

> [!analogia] O dedo na lista telefônica
>
> Procurar quem começa com "ca" em nomes **fora de ordem** exige ler todos. Em uma **lista telefônica**, você põe o dedo no primeiro "ca", desce até o último e pronto: **estão todos juntos**. O sorted set com pontos iguais é essa lista telefônica.

```animacao
dedo-na-lista-redis
```

## A lista telefônica

Todos com **zero** pontos. No empate, o Redis ordena pelas letras:

```text conversa
> ZADD sabores 0 calabresa 0 atum 0 catupiry 0 bacon 0 cebola
(integer) 5
> ZRANGE sabores 0 -1
1) "atum"
2) "bacon"
3) "calabresa"
4) "catupiry"
5) "cebola"
> ZRANGE sabores "[ca" "(cb" BYLEX
1) "calabresa"
2) "catupiry"
> ZRANGE sabores "[ca" "[ca\xff" BYLEX LIMIT 0 5
1) "calabresa"
2) "catupiry"
```

| Escrita | Quer dizer |
| --- | --- |
| `[ca` | A partir de "ca", **incluindo** |
| `(cb` | Até antes de "cb" |
| `[ca\xff` | Até o fim dos que começam com "ca": `\xff` é maior que qualquer letra |
| `-` e `+` | Do começo e até o fim |

A forma com `\xff` é mais prática: serve para qualquer pedaço digitado, sem calcular a "próxima letra".

## Acentos e maiúsculas

Para o Redis, `Á`, `á` e `a` são letras diferentes. Guarde uma versão **limpa** para comparar, junto do nome bonito para mostrar:

```js sugestoes.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()

const limpar = (texto) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const cardapio = ['Calabresa', 'Camarão', 'Catupiry', 'Água com gás', 'Atum', 'Açaí']
await redis.zAdd('busca', cardapio.map((nome) => ({ score: 0, value: `${limpar(nome)}|${nome}` })))

async function sugerir(digitado) {
  const inicio = limpar(digitado)
  const achados = await redis.zRange('busca', `[${inicio}`, `[${inicio}\xff`, {
    BY: 'LEX', LIMIT: { offset: 0, count: 5 },
  })
  return achados.map((linha) => linha.split('|')[1])
}

console.log('ca  →', await sugerir('ca'))
console.log('CAM →', await sugerir('CAM'))
console.log('ag  →', await sugerir('ag'))
console.log('x   →', await sugerir('x'))
redis.close()
```

O resultado:

```text saída
ca  → [ 'Calabresa', 'Camarão', 'Catupiry' ]
CAM → [ 'Camarão' ]
ag  → [ 'Água com gás' ]
x   → []
```

"ag" achou "Água com gás", com acento e tudo.

## As mais procuradas primeiro

A ordem alfabética não sabe que calabresa vende mais. A busca do Redis tem sugestões **com peso** e com **tolerância a erro**:

```text conversa
> FT.SUGADD sug calabresa 120
(integer) 1
> FT.SUGADD sug camarao 30
(integer) 2
> FT.SUGADD sug catupiry 80
(integer) 3
> FT.SUGGET sug ca WITHSCORES
1) "calabresa"
2) "42.42640686035156"
3) "catupiry"
4) "30.237157821655273"
5) "camarao"
6) "12.247448921203613"
> FT.SUGGET sug calo FUZZY
1) "calabresa"
> FT.SUGADD sug camarao 200 INCR
(integer) 3
> FT.SUGGET sug ca MAX 1
1) "camarao"
```

`FUZZY` perdoou uma letra errada: "calo" achou "calabresa". `INCR` soma ao peso, então cada busca de verdade pode reforçar a sugestão.

## Qual usar

| | `BYLEX` | `FT.SUGGET` | `FT.SEARCH` |
| --- | --- | --- | --- |
| Ordem | Alfabética | Por peso | Por relevância |
| Erro de digitação | Não | Sim | Sim, com `%` |
| Acha no **meio** do nome | Não | Não | Por palavra |
| Precisa do Redis 8 ou módulo | Não | Sim | Sim |

## No navegador

- Espere a pessoa **parar de digitar** por uns 150 milissegundos antes de perguntar.
- Comece a partir da segunda letra.
- Ignore respostas atrasadas: a de "ca" pode chegar depois da de "cal".

> [!atencao] Não sugira o que outra pessoa digitou
>
> Alimentar a lista com buscas reais é tentador, mas pessoas digitam nomes, telefones e doenças. Sugira só termos do seu catálogo, ou exija que muita gente diferente tenha buscado a mesma coisa.
