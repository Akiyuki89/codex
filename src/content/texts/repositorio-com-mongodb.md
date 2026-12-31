> [!definicao]
>
> Um **repositório** é o único pedaço do código que fala com o banco. Quem usa chama `pedidos.emAtraso()`, e não `find({ estado: ..., venceEm: { $lt: ... } })`.

> [!analogia] Bibliotecária
>
> Você pede "o livro de receitas da Ana". Não precisa saber que ele está na **estante 7, prateleira 3**. Se a biblioteca mudar tudo de lugar, o seu pedido é o mesmo.

```animacao
pedido-a-bibliotecaria-mongodb
```

## As duas fichas

A regra do negócio trabalha com um objeto limpo. O banco guarda outro. O repositório traduz:

```ts pedidos.ts
import { ObjectId, type ClientSession, type Collection, type Db } from "mongodb";

// o que o sistema conhece
export interface Pedido {
  id: string;
  cliente: string;
  total: number;
  estado: "aberto" | "pago" | "cancelado";
}

// o que o banco guarda
interface FichaDePedido {
  _id: ObjectId;
  cliente: string;
  totalCentavos: number;
  estado: Pedido["estado"];
  criadoEm: Date;
}

const paraPedido = (f: FichaDePedido): Pedido => ({
  id: f._id.toHexString(), cliente: f.cliente, total: f.totalCentavos / 100, estado: f.estado,
});

export class PedidosNoMongo {
  private readonly fichas: Collection<FichaDePedido>;

  constructor(db: Db) {
    this.fichas = db.collection<FichaDePedido>("pedidos");
  }

  async criar(cliente: string, total: number, session?: ClientSession): Promise<Pedido> {
    const ficha: FichaDePedido = {
      _id: new ObjectId(), cliente, totalCentavos: Math.round(total * 100), estado: "aberto", criadoEm: new Date(),
    };
    await this.fichas.insertOne(ficha, { session });
    return paraPedido(ficha);
  }

  async porId(id: string): Promise<Pedido | null> {
    if (!ObjectId.isValid(id)) return null;
    const ficha = await this.fichas.findOne({ _id: new ObjectId(id) });
    return ficha && paraPedido(ficha);
  }

  /** Devolve falso se o pedido não existe ou já não está aberto. */
  async pagar(id: string, session?: ClientSession): Promise<boolean> {
    const r = await this.fichas.updateOne(
      { _id: new ObjectId(id), estado: "aberto" }, { $set: { estado: "pago" } }, { session },
    );
    return r.modifiedCount === 1;
  }
}
```

```ts usa.ts
import { MongoClient } from "mongodb";
import { PedidosNoMongo } from "./pedidos.ts";

const cliente = new MongoClient(process.env.MONGODB_URI!);
const pedidos = new PedidosNoMongo(cliente.db());

const { id } = await pedidos.criar("Ana", 65.9);
console.log(await pedidos.pagar(id), await pedidos.pagar(id));
const p = await pedidos.porId(id);
console.log(p?.cliente, p?.total, p?.estado);
console.log(await pedidos.porId("isto não é um id"));
await cliente.close();
```

```bash
node usa.ts
```

```text saída
true false
Ana 65.9 pago
null
```

Pagar duas vezes devolve `true` e depois `false`. A proteção mora no filtro, e quem chama não precisa saber.

## O que ganhamos

| Mudança | Onde mexe |
| --- | --- |
| `totalCentavos` vira `Decimal128` | Só no repositório |
| Um índice novo pede outro filtro | Só no repositório |
| Teste da regra sem banco | Um repositório falso, com um `Map` |
| Trocar o driver pelo Mongoose | Só no repositório |

## Transação

O método aceita uma `session` opcional. Quem coordena a tarefa abre a [transação](/conceitos/transacao-com-varios-documentos) e a passa a cada repositório.

## Sem exagero

```ramos
Vale um repositório?
Sistema com regras, vários lugares usando os mesmos dados -> Sim
Script de uma página -> Não, use o driver direto
Relatório com agregação -> Uma classe de consultas, separada
```

> [!nao] O repositório genérico
>
> `Repositorio<T>` com `find(filtro)`, em que o filtro é `{ $gt: ... }`, só esconde o nome da biblioteca. O MongoDB continua espalhado. Prefira métodos que **dizem o que querem**.

> [!atencao] Nem tudo passa por ele
>
> Uma tela que só lista não precisa montar o objeto do negócio para depois desmontar. Uma consulta que devolve o formato exato da tela é honesta e mais rápida.
