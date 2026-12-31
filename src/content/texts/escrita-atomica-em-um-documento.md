> [!definicao]
>
> Toda escrita em **uma ficha** é **atômica**: ou muda tudo o que você pediu, ou nada. Ninguém vê a ficha pela metade.

> [!analogia] Troca de figurinha
>
> Eu solto a minha **quando** você solta a sua, no mesmo instante. Ninguém fica sem figurinha no meio da troca. Se um dos dois desiste, cada um fica com a sua.

```animacao
troca-de-figurinha-mongodb
```

## Vários campos, um gesto

```js mongosh
db.pedidos.insertOne({ _id: 1, estado: "aberto", total: 0, itens: [], historico: [] }).acknowledged
db.pedidos.updateOne({ _id: 1, estado: "aberto" }, {
  $push: { itens: { produto: "Caneca", preco: 30 }, historico: "item incluído" },
  $inc: { total: 30 }
}).modifiedCount
db.pedidos.findOne()
```

O resultado:

```text resposta
1
{
  _id: 1,
  estado: 'aberto',
  total: 30,
  itens: [ { produto: 'Caneca', preco: 30 } ],
  historico: [ 'item incluído' ]
}
```

O item, o total e o histórico mudaram **juntos**. Não existe um instante em que o item já entrou e o total ainda é zero.

## A regra vai no filtro

O filtro disse `estado: "aberto"`. Se outra pessoa fechar o pedido antes, a mudança não acha ninguém:

```js mongosh
db.pedidos.updateOne({ _id: 1, estado: "aberto" }, { $set: { estado: "pago" } }).modifiedCount
db.pedidos.updateOne({ _id: 1, estado: "aberto" }, { $push: { itens: { produto: "Boné" } } }).modifiedCount
```

O resultado:

```text resposta
1
0
```

O segundo devolveu `0`. O pedido já estava pago, e o boné não entrou. O banco **conferiu e mudou** no mesmo gesto.

## Reservar um lugar

```js reserva.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const lugares = cliente.db().collection("lugares");
await lugares.insertOne({ _id: "A1", dono: null });

const reservar = async (quem) => {
  const { modifiedCount } = await lugares.updateOne({ _id: "A1", dono: null }, { $set: { dono: quem } });
  return modifiedCount === 1;
};

const pessoas = Array.from({ length: 50 }, (_, i) => `pessoa ${i + 1}`);
const respostas = await Promise.all(pessoas.map(reservar));
console.log("conseguiram reservar:", respostas.filter(Boolean).length);
await cliente.close();
```

```bash
node reserva.mjs
```

```text saída
conseguiram reservar: 1
```

Cinquenta pessoas ao mesmo tempo, um lugar, **uma** reserva. Sem trava e sem transação.

## Modele para aproveitar

```ramos
As coisas mudam sempre juntas?
Sim, e cabem em uma ficha -> Guarde juntas e use uma escrita só
Sim, mas são de fichas diferentes -> Transação
Não precisam mudar juntas -> Escritas separadas
```

> [!nao] Conferir no programa e gravar depois
>
> `if (pedido.estado === "aberto") await atualizar()` tem uma brecha entre a leitura e a escrita. Passe a condição para o filtro.

> [!atencao] Vale para uma ficha, e não para o comando
>
> Um `updateMany` em mil fichas é mil gestos separados. Quem lê no meio vê algumas já mudadas e outras não.
