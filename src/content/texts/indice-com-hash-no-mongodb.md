> [!definicao]
>
> O **índice com hash** guarda o resultado de uma conta que **embaralha** o valor. Números seguidos, como 1, 2 e 3, viram pontos espalhados.

> [!analogia] Fila que vira sorteio
>
> Se cada caixa do banco atende uma faixa de senhas, as senhas novas caem todas no **último caixa**. Sorteando o caixa pela senha, todos trabalham igual. Mas "me dê as senhas de 10 a 20" virou uma volta por todos os caixas.

```animacao
fila-que-vira-sorteio-mongodb
```

## Ver o embaralho

```js mongosh
[1, 2, 3].map(n => convertShardKeyToHashed(n).toString())
```

O resultado:

```text resposta
[ '5902408780260971510', '848411777775835583', '-1529429926180645992' ]
```

Três números vizinhos, três resultados sem nenhuma relação. O mesmo número dá **sempre** o mesmo resultado, e é por isso que a busca funciona.

## O que ele atende

```js mongosh
db.eventos.insertMany(Array.from({ length: 1000 }, (_, i) => ({ codigo: i }))).acknowledged
db.eventos.createIndex({ codigo: "hashed" })
const etapa = f => {
  const p = db.eventos.find(f).explain().queryPlanner.winningPlan
  return p.inputStage?.stage ?? p.stage
}
etapa({ codigo: 42 })
etapa({ codigo: { $gt: 10, $lt: 20 } })
```

O resultado:

```text resposta
IXSCAN
COLLSCAN
```

Igualdade usa o índice. Faixa lê a coleção inteira.

| | Índice comum | Com hash |
| --- | --- | --- |
| Valor exato | Sim | Sim |
| Faixa e ordenação | Sim | Não |
| Campo que é lista | Sim | Não aceita |
| Único | Sim | Não |
| Números quebrados | Exatos | 2.3 e 2.9 colidem |

## Para que existe

Quando os dados são divididos entre vários servidores ([sharding](/conceitos/sharding-no-mongodb)) por um valor que **só cresce**, como a data ou o `_id`, tudo o que é novo cai no mesmo servidor. Com hash, espalha:

```js exemplo
sh.shardCollection("loja.eventos", { codigo: "hashed" })
```

## Composto

Dá para juntar **um** campo com hash e outros comuns: `{ empresa: 1, codigo: "hashed" }`. Assim, os dados de cada empresa ficam juntos e se espalham por dentro.

> [!nao] Usar com hash para "ficar mais rápido"
>
> Em um servidor só, o índice comum faz tudo o que este faz, e mais. O com hash não é uma versão turbo.

> [!atencao] Escolher a chave é uma decisão grande
>
> Antes de dividir uma coleção, leia [shard key](/conceitos/shard-key). Espalhar bem a escrita costuma atrapalhar as buscas por faixa.
