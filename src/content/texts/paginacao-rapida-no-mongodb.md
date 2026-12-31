> [!definicao]
>
> Paginação **por cursor** (ou *keyset*) pede "as 20 **depois desta**", em vez de "pule 100 mil e me dê 20".

> [!analogia] Marcador de livro
>
> Para voltar à página 340, você pode contar as folhas desde a capa. Ou pode abrir **no marcador**. O marcador custa o mesmo na página 10 e na 900.

```animacao
marcador-de-livro-mongodb
```

## Medir

Duzentas mil fichas, com índice na ordem certa:

```js pagina.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const posts = cliente.db().collection("posts");
for (let k = 0; k < 10; k++) {
  await posts.insertMany(Array.from({ length: 20000 }, (_, i) => ({ em: new Date(1.7e12 + Math.floor((k * 20000 + i) / 3) * 1000), n: k * 20000 + i })));
}
await posts.createIndex({ em: -1, _id: -1 });
const ordem = { em: -1, _id: -1 };

async function medir(nome, consulta) {
  const plano = await consulta().explain("executionStats");
  const inicio = performance.now();
  for (let i = 0; i < 5; i++) await consulta().toArray();
  console.log(nome.padEnd(24), `${((performance.now() - inicio) / 5).toFixed(1)} ms,`, plano.executionStats.totalKeysExamined, "entradas do índice");
}

for (const pular of [0, 10000, 180000]) {
  await medir(`skip ${pular}`, () => posts.find().sort(ordem).skip(pular).limit(20));
}

const [ultimo] = await posts.find().sort(ordem).skip(179999).limit(1).toArray();
const depois = { $or: [{ em: { $lt: ultimo.em } }, { em: ultimo.em, _id: { $lt: ultimo._id } }] };
await medir("cursor, no mesmo lugar", () => posts.find(depois).sort(ordem).limit(20));

const a = await posts.find().sort(ordem).skip(180000).limit(20).toArray();
const b = await posts.find(depois).sort(ordem).limit(20).toArray();
console.log("mesmas fichas?", a.every((x, i) => x.n === b[i].n));
await cliente.close();
```

```bash
node pagina.mjs
```

```text saída
skip 0                   0.9 ms, 20 entradas do índice
skip 10000               1.8 ms, 10020 entradas do índice
skip 180000              21.7 ms, 180020 entradas do índice
cursor, no mesmo lugar   0.7 ms, 20 entradas do índice
mesmas fichas? true
```

O `skip` piora conforme a pessoa avança. O cursor, não.

## O desempate

Três posts têm **a mesma hora**. Se o marcador fosse só a hora, a próxima página pularia ou repetiria um deles. Por isso, a ordem termina em `_id`, que nunca se repete. E a condição tem duas partes: "mais antigo" **ou** "da mesma hora, com `_id` menor".

O índice segue a mesma ordem: `{ em: -1, _id: -1 }`.

## O que mandar para a tela

```js trecho
const proxima = itens.length === 20
  ? Buffer.from(JSON.stringify({ em: ultimo.em, id: ultimo._id })).toString("base64url")
  : null;
return { itens, proxima };
```

A tela devolve esse texto no próximo pedido, sem entender o que há dentro. Ao receber, confira os tipos: é entrada de fora.

```ramos
Que paginação?
Rolagem infinita, "carregar mais" -> Cursor
Tabela pequena, com números de página -> skip serve
Tabela enorme, com números -> Cursor, e troque os números por filtros de data
Exportar tudo -> Nenhuma. Percorra o cursor do driver
```

> [!nao] Ordenar por um campo que muda
>
> Se a ordem é por "curtidas", uma ficha sobe enquanto a pessoa lê, e aparece duas vezes. Ordene por algo fixo, ou aceite a repetição e elimine as duplicadas na tela.

> [!atencao] Até onde deixar ir
>
> Quase ninguém passa da página 5. Limitar o `skip` a, por exemplo, 10.000 protege o banco de robôs que pedem a página 90.000.
