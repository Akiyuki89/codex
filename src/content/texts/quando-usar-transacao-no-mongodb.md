> [!definicao]
>
> Uma **transação** faz várias gravações valerem juntas ou não valerem. Ela é necessária quando o **meio do caminho** seria um erro grave.

> [!analogia] Mudança de casa em um dia
>
> Contratar caminhão, escolta e seguro faz sentido para **levar a casa toda**. Para levar um livro ao vizinho, você só atravessa a rua.

```animacao
caminhao-ou-atravessar-a-rua-mongodb
```

## As quatro perguntas

```ramos
Preciso mudar duas coisas juntas
As duas cabem na mesma ficha? -> Embuta, e a escrita já é atômica
A segunda pode esperar uns segundos? -> Grave a primeira e avise a outra
Dá para refazer se falhar no meio? -> Passos que podem ser repetidos
Nada disso, e o meio é grave -> Transação
```

## Exemplos

| Caso | Caminho |
| --- | --- |
| Pedido e itens | Uma ficha só |
| Passar dinheiro de uma conta a outra | **Transação** |
| Pedido e baixa de estoque de um item | Filtro com condição, e desfazer se falhar |
| Pedido com 8 itens de estoque | **Transação** |
| Nome da pessoa copiado nos posts | Atualizar depois, em segundo plano |
| Cadastro e e-mail de boas-vindas | [Outbox](/conceitos/outbox-com-mongodb) |
| Contador de curtidas | `$inc`, e recontar de vez em quando |

## Quanto custa

```js custo.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const db = cliente.db();
await db.createCollection("a");
await db.createCollection("b");

const vezes = 300;
let t = performance.now();
for (let i = 0; i < vezes; i++) await db.collection("a").insertOne({ i, itens: [{ p: 1 }] });
const uma = performance.now() - t;

t = performance.now();
for (let i = 0; i < vezes; i++) {
  await cliente.withSession((session) => session.withTransaction(async () => {
    await db.collection("a").insertOne({ i }, { session });
    await db.collection("b").insertOne({ i, p: 1 }, { session });
  }));
}
const duas = performance.now() - t;
console.log(duas > uma * 1.5 ? "a transação custou bem mais que a ficha única" : `parecido: ${uma} ${duas}`);
await cliente.close();
```

```bash
node custo.mjs
```

```text saída
a transação custou bem mais que a ficha única
```

Além das idas a mais, a transação **segura** as fichas mexidas. Quem quiser as mesmas espera ou recebe um [conflito](/conceitos/conflito-de-escrita-no-mongodb).

## Desfazer à mão

Para dois passos, às vezes basta compensar:

```js exemplo
const baixou = await produtos.updateOne({ _id, estoque: { $gte: 1 } }, { $inc: { estoque: -1 } });
if (baixou.modifiedCount === 0) return "sem estoque";
try { await pedidos.insertOne(pedido); }
catch (erro) { await produtos.updateOne({ _id }, { $inc: { estoque: 1 } }); throw erro; }
```

O buraco: se o **programa** cair entre as duas linhas, ninguém devolve o estoque. Com dinheiro, prefira a transação.

> [!nao] Transação em volta de tudo
>
> Se toda rota abre uma, provavelmente cada tabela do SQL virou uma coleção. O conserto está na [modelagem](/conceitos/do-sql-para-documentos), e não na transação.

> [!atencao] Exige um replica set
>
> Até com um servidor só, ele precisa ser iniciado como grupo. No Atlas, já é. No Docker, veja [como fazer](/conceitos/mongodb-com-docker).
