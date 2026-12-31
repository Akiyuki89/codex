> [!definicao]
>
> Um sistema **multi-tenant** atende várias empresas ao mesmo tempo. Cada uma, chamada de *tenant* (inquilino), só pode ver os **próprios** dados.

> [!analogia] Prédio de apartamentos
>
> Uma estrutura, uma caixa-d'água, muitas famílias. O que separa é a **chave**: cada uma abre só o seu apartamento. Uma casa para cada família também funciona. Só custa mais, e são mais telhados para cuidar.

```animacao
predio-de-apartamentos-mongodb
```

## Os três jeitos

| | Mesma coleção | Um banco por empresa | Um cluster por empresa |
| --- | --- | --- | --- |
| Separação | Um campo na ficha | Permissão do banco | Total |
| Quantas empresas | Milhões | Até umas centenas | Poucas e grandes |
| Custo por empresa | Quase zero | Baixo | Alto |
| Restaurar só uma | Trabalhoso | Direto | Direto |
| Mudar o formato | Uma vez | Uma vez por banco | Uma vez por cluster |

Comece pelo primeiro, a não ser que um contrato exija outro.

## Mesma coleção

```js mongosh
db.pedidos.insertMany([
  { empresa: "padaria", numero: 1, total: 20 },
  { empresa: "padaria", numero: 2, total: 35 },
  { empresa: "oficina", numero: 1, total: 900 }
]).acknowledged
db.pedidos.createIndex({ empresa: 1, numero: 1 }, { unique: true })
db.pedidos.find({ empresa: "padaria" }, { _id: 0 })
```

O resultado:

```text resposta
[
  { empresa: 'padaria', numero: 1, total: 20 },
  { empresa: 'padaria', numero: 2, total: 35 }
]
```

O índice único é por empresa **e** número: as duas têm o pedido 1, e isso é certo. `empresa` vem **primeiro** em todos os índices.

## Esquecer o filtro é o maior risco

Uma consulta sem `empresa` mostra os dados de todo mundo. Não confie na memória das pessoas:

```js daEmpresa.mjs
export function daEmpresa(colecao, empresa) {
  if (typeof empresa !== "string" || empresa === "") throw new Error("empresa obrigatória");
  const com = (filtro = {}) => ({ $and: [{ empresa }, filtro] });
  return {
    find: (filtro, opcoes) => colecao.find(com(filtro), opcoes),
    findOne: (filtro, opcoes) => colecao.findOne(com(filtro), opcoes),
    insertOne: (ficha) => colecao.insertOne({ ...ficha, empresa }),
    updateOne: (filtro, mudanca) => colecao.updateOne(com(filtro), mudanca),
    deleteOne: (filtro) => colecao.deleteOne(com(filtro)),
  };
}
```

```js usa.mjs
import { MongoClient } from "mongodb";
import { daEmpresa } from "./daEmpresa.mjs";

const cliente = new MongoClient(process.env.MONGODB_URI);
const pedidos = daEmpresa(cliente.db().collection("pedidos"), "padaria");

const tentativa = await pedidos.find({ empresa: "oficina" }).toArray();
const meus = await pedidos.find().toArray();
console.log("da oficina:", tentativa.length, "| meus:", meus.length);
await cliente.close();
```

```bash
node usa.mjs
```

```text saída
da oficina: 0 | meus: 2
```

Pedir a oficina com a chave da padaria trouxe **zero**. O `$and` não deixa o filtro de fora trocar a empresa. O código da empresa vem da **sessão** de quem entrou, e nunca da tela.

## O vizinho barulhento

Uma empresa roda um relatório pesado, e todas ficam lentas. Ajudam: [prazo nas consultas](/conceitos/maxtimems), limite de pedidos por empresa e, para as gigantes, um cluster próprio.

> [!nao] Uma coleção por empresa
>
> `pedidos_padaria`, `pedidos_oficina`… com 5 mil empresas e 10 coleções, são 50 mil coleções e o servidor sofre. Veja [coleções demais](/conceitos/erros-de-modelagem-no-mongodb).

> [!atencao] Teste o vazamento
>
> Escreva um teste automático que cria duas empresas e tenta, em **cada** rota, ler os dados da outra. Ele falha no dia em que alguém esquecer o filtro.
