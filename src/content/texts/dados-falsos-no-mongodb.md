> [!definicao]
>
> **Dados falsos** (*seed*) são fichas inventadas por um programa para você desenvolver e testar com um banco **cheio**, sem usar dados de gente de verdade.

> [!analogia] Cidade cenográfica
>
> O cinema constrói uma rua inteira, com placas e janelas. De longe, parece de verdade, e nela dá para ensaiar a perseguição. Ninguém pede para usar a **sua rua**, com você dentro.

```animacao
cidade-cenografica-mongodb
```

## Gerar

```js semear.mjs
import { MongoClient, ObjectId } from "mongodb";
import { fakerPT_BR as faker } from "@faker-js/faker";

if (!/127\.0\.0\.1|localhost/.test(process.env.MONGODB_URI)) throw new Error("só no banco local");

faker.seed(42);
faker.setDefaultRefDate("2026-08-01T00:00:00Z");
const cliente = new MongoClient(process.env.MONGODB_URI);
const db = cliente.db();

const pessoas = Array.from({ length: 2000 }, (_, i) => ({
  _id: i + 1,
  nome: faker.person.fullName(),
  email: `pessoa${i + 1}@exemplo.com`,
  cidade: faker.location.city(),
  desde: faker.date.past({ years: 3 }),
  ...(i % 10 === 0 ? {} : { telefone: "(00) 00000-0000" }),
}));

function* pedidos(quantos) {
  for (let i = 0; i < quantos; i++) {
    const cliente = Math.ceil(2000 * faker.number.float() ** 3); // poucos compram muito
    yield {
      _id: new ObjectId(faker.database.mongodbObjectId()),
      cliente,
      total: faker.number.int({ min: 10, max: 900 }),
      em: faker.date.recent({ days: 365 }),
    };
  }
}

await db.collection("pessoas").insertMany(pessoas);
let lote = [];
for (const p of pedidos(20_000)) {
  lote.push(p);
  if (lote.length === 5000) { await db.collection("pedidos").insertMany(lote, { ordered: false }); lote = []; }
}

console.log(await db.collection("pessoas").countDocuments(), "pessoas,", await db.collection("pedidos").countDocuments(), "pedidos");
const [campeao] = await db.collection("pedidos").aggregate([{ $sortByCount: "$cliente" }, { $limit: 1 }]).toArray();
console.log("quem mais comprou tem", campeao.count, "pedidos; a média é", 20_000 / 2000);
await cliente.close();
```

```bash
node semear.mjs
```

```text saída
2000 pessoas, 20000 pedidos
quem mais comprou tem 1622 pedidos; a média é 10
```

## O que faz diferença

- **`faker.seed(42)`**: os dados saem **iguais** toda vez. O erro que apareceu para você aparece para o colega.
- **Distribuição torta**: na vida real, poucos clientes compram muito. Se todos têm dez pedidos, a tela que trava com o campeão passa no teste.
- **Buracos de propósito**: uma em cada dez pessoas não tem telefone.
- **Lotes de 5 mil** e um gerador, para não encher a memória.
- **A trava do início**: o programa se recusa a rodar fora do computador local.

## Direto no banco

Para volume sem capricho, o próprio MongoDB multiplica:

```js mongosh
db.pedidos.aggregate([
  { $limit: 1000 },
  { $set: { vezes: { $range: [0, 50] } } },
  { $unwind: "$vezes" },
  { $unset: ["_id", "vezes"] },
  { $out: "pedidosMuitos" }
])
db.pedidosMuitos.countDocuments()
```

O resultado:

```text resposta
50000
```

Mil fichas viraram 50 mil em um comando.

## Usar uma cópia da produção?

```ramos
Preciso de dados parecidos com os reais
O formato e a quantidade -> Gere com o faker
Um erro que só acontece com uma ficha -> Copie essa ficha, com nomes trocados
A distribuição exata -> Copie com os dados pessoais embaralhados antes de sair do servidor
```

> [!nao] O `mongodump` da produção no notebook
>
> É o vazamento mais comum: o computador é roubado, e lá se vão os clientes. Além de errado, a LGPD trata disso. Veja [LGPD no MongoDB](/conceitos/lgpd-no-mongodb).

> [!atencao] E-mails que não existem
>
> Use `@exemplo.com` ou `@example.com`. Um teste que dispara mensagens para `joao@gmail.com` chega à caixa de um João de verdade.
