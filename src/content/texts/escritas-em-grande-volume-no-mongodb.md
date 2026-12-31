> [!definicao]
>
> **Gravar em volume** é juntar muitas gravações em poucas viagens até o banco. O que mais custa em uma gravação pequena é a **viagem**, e não a gravação.

> [!analogia] Mudança de casa
>
> Levar uma caixa por vez, a pé, dá trezentas viagens. O **caminhão** leva tudo em três. E ninguém monta as estantes no meio da carga: isso fica para **depois** que as caixas chegaram.

```animacao
caminhao-de-mudanca-mongodb
```

## Medir

```js gravar.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const db = cliente.db();
const ficha = (i) => ({ cliente: (i * 7919) % 9973, produto: (i * 31) % 500, total: i % 900, cidade: "c" + (i % 200) });

async function medir(nome, indices, quantas, gravar) {
  const c = db.collection(nome.replace(/\W/g, ""));
  await db.createCollection(c.collectionName);
  for (const i of indices) await c.createIndex(i);
  const t = performance.now();
  await gravar(c, Array.from({ length: quantas }, (_, i) => ficha(i)));
  const s = (performance.now() - t) / 1000;
  console.log(nome.padEnd(28), Math.round(quantas / s / 1000) || "menos de 1", "mil por segundo");
}
const lotes = (fichas, n) => Array.from({ length: Math.ceil(fichas.length / n) }, (_, i) => fichas.slice(i * n, i * n + n));
const emLotes = async (c, f) => { for (const l of lotes(f, 1000)) await c.insertMany(l, { ordered: false }); };
const tres = [{ cliente: 1 }, { produto: 1, total: 1 }, { cidade: 1, cliente: 1 }];

await medir("uma por uma", [], 3000, async (c, f) => { for (const x of f) await c.insertOne(x); });
await medir("lotes de mil", [], 60000, emLotes);
await medir("lotes de mil, 3 índices", tres, 60000, emLotes);
await medir("quatro lotes por vez", [], 60000, async (c, f) => {
  const fila = lotes(f, 1000);
  await Promise.all([1, 2, 3, 4].map(async () => { while (fila.length) await c.insertMany(fila.pop(), { ordered: false }); }));
});
await cliente.close();
```

```bash
node gravar.mjs
```

```text saída
uma por uma                  1 mil por segundo
lotes de mil                 196 mil por segundo
lotes de mil, 3 índices      111 mil por segundo
quatro lotes por vez         526 mil por segundo
```

Aqui o banco está na **mesma máquina**. Pela rede, com 2 ms por viagem, a primeira linha cairia para uns 500 por segundo, e a distância seria ainda maior.

## A receita

1. **Lotes** de 1.000 a 5.000 fichas. O driver divide sozinho o que passar do limite.
2. `ordered: false`: um erro não para o resto. Ao final, confira `erro.writeErrors`.
3. Poucos índices. Em uma coleção **nova**, crie-os **depois** da carga.
4. Dois a quatro lotes ao mesmo tempo. Mais do que isso só faz fila.
5. Leia o arquivo **aos poucos**. Não ponha 2 GB na memória.

## Com o sistema no ar

```ramos
A carga está incomodando?
Réplicas atrasando -> Uma pausa de 100 ms entre lotes. Olhe o atraso
Consultas dos usuários lentas -> Menos lotes ao mesmo tempo, ou de madrugada
Pode ser refeita do zero? -> Use _id que venha do arquivo: repetir não duplica
```

O último ponto salva noites. Se a carga cair na metade, você roda **de novo**, e as já gravadas dão erro de chave repetida, que o `ordered: false` ignora. Para atualizar em vez de ignorar, use `updateOne` com `upsert` dentro do `bulkWrite`.

> [!nao] `w: 0` para ir mais rápido
>
> O banco nem responde se gravou. Você descobre a falha semanas depois. O ganho é pequeno perto do que os lotes já dão.

> [!atencao] É só um arquivo?
>
> O [mongoimport](/conceitos/mongoimport-e-mongoexport) já faz lotes e usa vários trabalhadores, com `--numInsertionWorkers 4`. Só escreva um programa quando precisar transformar os dados.
