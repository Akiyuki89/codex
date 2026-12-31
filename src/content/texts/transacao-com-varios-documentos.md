> [!definicao]
>
> Uma **transação** junta gravações em **várias fichas**, até em coleções diferentes. Ou todas valem, ou é como se nada tivesse acontecido.

> [!analogia] Troca de reféns
>
> Um lado solta, o outro solta, **ao mesmo tempo**. Se algo der errado no meio da ponte, cada um **volta para o seu lado**. O que não pode é um soltar e o outro ficar com os dois.

```animacao
troca-na-ponte-mongodb
```

## Transferir

```js transferir.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const db = cliente.db();
const contas = db.collection("contas");
const extrato = db.collection("extrato");
await contas.insertMany([{ _id: "ana", saldo: 100 }, { _id: "beto", saldo: 0 }]);
await extrato.createIndex({ em: 1 });

async function transferir(de, para, valor) {
  await cliente.withSession((session) => session.withTransaction(async () => {
    const tirou = await contas.updateOne(
      { _id: de, saldo: { $gte: valor } }, { $inc: { saldo: -valor } }, { session },
    );
    if (tirou.modifiedCount === 0) throw new Error("saldo insuficiente");

    const pos = await contas.updateOne({ _id: para }, { $inc: { saldo: valor } }, { session });
    if (pos.matchedCount === 0) throw new Error("conta de destino não existe");

    await extrato.insertOne({ de, para, valor, em: new Date() }, { session });
  }));
}

const saldos = async () => (await contas.find().sort({ _id: 1 }).toArray()).map((c) => `${c._id} ${c.saldo}`).join(", ");

await transferir("ana", "beto", 30);
console.log("certo:   ", await saldos());

for (const [de, para, valor] of [["ana", "zeca", 10], ["beto", "ana", 500]]) {
  await transferir(de, para, valor).catch((e) => console.log("recusado:", e.message));
}
console.log("depois:  ", await saldos(), "| extrato:", await extrato.countDocuments());
await cliente.close();
```

```bash
node transferir.mjs
```

```text saída
certo:    ana 70, beto 30
recusado: conta de destino não existe
recusado: saldo insuficiente
depois:   ana 70, beto 30 | extrato: 1
```

Olhe a segunda tentativa: o dinheiro **já tinha saído** da Ana quando o código descobriu que "zeca" não existe. Mesmo assim, o saldo dela continua 70. O erro desfez tudo.

## O que o `withTransaction` faz

**Por dentro**

```fluxo
Abre a transação
Roda o seu bloco
Deu certo? Confirma
O seu código lançou um erro? Desfaz e repassa o erro
Foi um conflito ou queda passageira? Desfaz e roda o bloco de novo
```

Fazer isso na mão, com `startTransaction` e `commitTransaction`, é possível. Só que o "roda de novo" fica por sua conta, e é onde quase todo mundo erra.

## As regras

1. **`{ session }` em tudo.** Sem ela, a operação fica fora e não é desfeita.
2. **Uma operação por vez.** Nada de `Promise.all` dentro do bloco.
3. **Nada de fora.** Enviar e-mail ou cobrar o cartão lá dentro pode acontecer **duas vezes**, porque o bloco pode rodar de novo.
4. **Curta.** Calcule antes, grave rápido.

## Ninguém vê o meio

Até a confirmação, quem está de fora vê os saldos **antigos**. Na confirmação, passa a ver os dois novos, juntos.

> [!nao] O erro engolido
>
> Um `try/catch` **dentro** do bloco, que registra e não relança, faz o `withTransaction` achar que deu certo e confirmar pela metade. Deixe o erro sair.

> [!atencao] A sessão nos seus repositórios
>
> Se o código de banco fica em outra camada, ela precisa receber a sessão como parâmetro. Veja [repositório com MongoDB](/conceitos/repositorio-com-mongodb).
