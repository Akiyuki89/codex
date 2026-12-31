> [!definicao]
>
> Com **TypeScript**, você descreve o formato da ficha, e o compilador reclama **antes de rodar** se o código usar um campo errado.

> [!analogia] Forma de bolo
>
> A massa tem de caber na forma, e você percebe na hora em que despeja. Mas a forma **não prova o bolo**: se alguém trocou açúcar por sal, ela não reclama.

```animacao
forma-de-bolo-mongodb
```

## Descrever a ficha

```ts loja.ts
import { MongoClient, ObjectId } from "mongodb";

interface Produto {
  _id: ObjectId;
  nome: string;
  preco: number;
  tags: string[];
  medidas?: { peso: number };
}

const cliente = new MongoClient(process.env.MONGODB_URI!);
const produtos = cliente.db().collection<Produto>("produtos");

await produtos.insertOne({ _id: new ObjectId(), nome: "Caneca", preco: 30, tags: ["casa"] });

const p = await produtos.findOne({ nome: "Caneca" });
console.log(p?.preco.toFixed(2));

const nomes = await produtos.find().project<{ nome: string }>({ _id: 0, nome: 1 }).toArray();
console.log(nomes.map((n) => n.nome.toUpperCase()));
await cliente.close();
```

```bash
node loja.ts
```

```text saída
30.00
[ 'CANECA' ]
```

O Node.js atual roda o arquivo `.ts` direto. `findOne` devolve `Produto | null`, e o `?.` é obrigatório: a ficha pode não existir.

## O que ele pega

```ts erros.ts
import type { Collection, ObjectId } from "mongodb";

interface Produto { _id: ObjectId; nome: string; preco: number; tags: string[] }
declare const produtos: Collection<Produto>;

produtos.find({ preco: "30" });
produtos.updateOne({ nome: "Caneca" }, { $set: { preco: "caro" } });
produtos.updateOne({ nome: "Caneca" }, { $inc: { nome: 1 } });
```

```bash
npx tsc --noEmit erros.ts
```

```text saída
erros.ts(6,17): error TS2769
erros.ts(7,50): error TS2322
erros.ts(8,50): error TS2322
```

Três linhas erradas, três avisos, sem nem ligar o banco.

## O que ele não pega

Nomes com ponto, como `"medidas.pso"`, passam. E o tipo é uma **promessa sua**: se há uma ficha antiga com preço em texto, o TypeScript diz que é número, e o programa quebra ao rodar.

## Os tipos prontos

| Tipo | Para quê |
| --- | --- |
| `WithId<T>` | A ficha com `_id` |
| `OptionalId<T>` | A ficha para inserir, com `_id` opcional |
| `Filter<T>` | Um filtro |
| `UpdateFilter<T>` | Uma mudança |

Se o `_id` não estiver na sua interface, o driver acrescenta um `ObjectId` sozinho.

## Conferir o que vem de fora

```ts exemplo
const entrada = z.object({ nome: z.string().min(1), preco: z.number().nonnegative() });
const produto = entrada.parse(await pedido.json());
await produtos.insertOne({ ...produto, _id: new ObjectId(), tags: [] });
```

Uma biblioteca como o Zod confere **enquanto o programa roda**. Junto com a [validação do banco](/conceitos/validacao-com-json-schema-no-mongodb), fecha as duas portas.

> [!nao] `as Produto` para calar o aviso
>
> O compilador se cala, e o problema continua. Se precisou de `as`, quase sempre falta conferir o dado.

> [!atencao] Um tipo para o banco, outro para a tela
>
> A ficha tem `_id: ObjectId`, e a tela quer `id: string`. Escreva uma função que converte. Assim, mudar o banco não quebra a tela.
