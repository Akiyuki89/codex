> [!definicao]
>
> Um **pedaço** (*chunk*) é uma faixa de valores da shard key, com até uns 128 MB. O **balanceador** é um processo que move pedaços de um shard cheio para um vazio, até ficarem parecidos.

> [!analogia] Arrumar o caminhão da mudança
>
> Todas as caixas de um lado, e o caminhão **pende**. Alguém passa caixas para o outro lado, **uma por vez**, até equilibrar. Uma caixa gigante, que não dá para abrir, ninguém consegue mover.

```animacao
caminhao-que-pende-mongodb
```

## Ver os pedaços

```js mongosh
const ns = db.getName() + ".vendas";
sh.shardCollection(ns, { n: 1 }).ok
[100, 200, 300].forEach((n) => sh.splitAt(ns, { n }))
const faixas = () => { const u = db.getSiblingDB("config").collections.findOne({ _id: ns }).uuid; return db.getSiblingDB("config").chunks.find({ uuid: u }).sort({ min: 1 }).toArray(); };
const nome = (x) => x._bsontype ?? x;
faixas().map((c) => `de ${nome(c.min.n)} até ${nome(c.max.n)}`)
```

O resultado:

```text resposta
[
  'de MinKey até 100',
  'de 100 até 200',
  'de 200 até 300',
  'de 300 até MaxKey'
]
```

Quatro faixas, que cobrem **todos** os valores possíveis: de `MinKey` a `MaxKey`.

## Mover um pedaço

```js mongosh
const antes = faixas()[0].shard;
sh.moveChunk(ns, { n: 0 }, antes === "a" ? "b" : "a").ok
new Set(faixas().map((c) => c.shard)).size + " shards com pedaços"
```

O resultado:

```text resposta
2 shards com pedaços
```

Você quase nunca faz isso à mão: é o trabalho do balanceador. Durante a mudança, a ficha continua acessível. No fim, há um instante curto em que as gravações **daquele pedaço** esperam.

## Quando ele age

Ele compara **bytes**, e não o número de pedaços. Só começa quando a diferença entre dois shards passa de três vezes o tamanho de um pedaço: 384 MB, no padrão.

```js mongosh
sh.getBalancerState()
```

O resultado:

```text resposta
true
```

## Um horário para ele

Mover dados gasta disco e rede. Em um sistema com horário de pico, deixe para a madrugada:

```js exemplo
db.getSiblingDB("config").settings.updateOne(
  { _id: "balancer" },
  { $set: { activeWindow: { start: "02:00", stop: "06:00" } } },
  { upsert: true },
)
```

O horário é o do relógio do **servidor**, em geral em UTC.

```ramos
Um shard muito mais cheio
O balanceador está desligado -> sh.startBalancer()
A janela é curta demais -> Aumente
Há uma zona prendendo os dados -> Mais um shard na zona
Muitas fichas com a mesma chave -> Problema da shard key: reshardCollection
```

> [!nao] Desligar para o backup e esquecer
>
> Desliga-se o balanceador para uma cópia e ninguém liga de volta. Meses depois, um disco enche. Ponha o religar no **mesmo script**, e um alerta de desequilíbrio.

> [!atencao] Fichas órfãs
>
> Depois de mover, as cópias antigas ficam uns minutos no shard de origem, até serem apagadas. As buscas pelo `mongos` já as ignoram. Quem conta direto no shard vê fichas a mais.
