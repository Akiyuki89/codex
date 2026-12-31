> [!definicao]
>
> `populate` troca uma referência (`autor: 7`) pela **ficha** correspondente. É uma comodidade do Mongoose: por trás, ele faz **outra busca**.

> [!analogia] Pedir um táxi por recado
>
> "Traga o endereço da Ana." O mensageiro **vai de novo** ao arquivo. Para um recado, tudo bem. Se, no endereço, há o nome do bairro, e do bairro o do prefeito, são três viagens. Do seu lado, pareceu uma frase só.

```animacao
mensageiro-ao-arquivo-mongodb
```

## Usar e espiar

O `debug` mostra as consultas de verdade:

```js posts.mjs
import mongoose from "mongoose";

const Pessoa = mongoose.model("Pessoa", new mongoose.Schema({ _id: Number, nome: String, bio: String }));
const Post = mongoose.model("Post", new mongoose.Schema({
  titulo: String,
  autor: { type: Number, ref: "Pessoa" },
}));

await mongoose.connect(process.env.MONGODB_URI);
await Pessoa.insertMany([{ _id: 1, nome: "Ana", bio: "longa" }, { _id: 2, nome: "Beto", bio: "longa" }]);
await Post.insertMany([{ titulo: "Mar", autor: 1 }, { titulo: "Sol", autor: 2 }, { titulo: "Rio", autor: 1 }]);

let consultas = 0;
mongoose.set("debug", (colecao, metodo) => { consultas++; console.log("  banco:", colecao, metodo); });

console.log("com populate:");
const posts = await Post.find().populate("autor", "nome").lean();
console.log(posts.map((p) => `${p.titulo}, de ${p.autor.nome}`));

consultas = 0;
console.log("em um laço:");
for (const p of await Post.find().lean()) await Pessoa.findById(p.autor).lean();
console.log("consultas:", consultas);
await mongoose.disconnect();
```

```bash
node posts.mjs
```

```text saída
com populate:
  banco: posts find
  banco: pessoas find
[ 'Mar, de Ana', 'Sol, de Beto', 'Rio, de Ana' ]
em um laço:
  banco: posts find
  banco: pessoas findOne
  banco: pessoas findOne
  banco: pessoas findOne
consultas: 4
```

O `populate` foi esperto: juntou os códigos e fez **uma** busca a mais. O laço fez uma **para cada post**. Com 200 posts, seriam 201. Esse é o famoso problema **N+1**.

## Quando o `populate` pesa

| Uso | Buscas |
| --- | --- |
| `populate("autor")` | 2 |
| `populate("autor").populate("tema")` | 3 |
| `populate({ path: "autor", populate: { path: "empresa" } })` | 3, uma **depois** da outra |

E cada uma traz a ficha **inteira**, se você não escolher os campos, como fizemos com `"nome"`.

## O que ele não faz

- **Filtrar pelo autor.** `Post.find({ "autor.nome": "Ana" })` não acha nada: no banco, `autor` é o número 1.
- **Ordenar pelo nome do autor.** Pelo mesmo motivo.

Para isso, use [`$lookup`](/conceitos/lookup-no-mongodb).

## Escolher

```ramos
A tela sempre mostra o nome do autor?
Sim, em uma lista muito vista -> Copie o nome para o post
Sim, de vez em quando -> populate com os campos escolhidos
Preciso filtrar ou ordenar por ele -> $lookup
```

> [!nao] Autor apagado
>
> O `populate` coloca **`null`** no lugar, e `p.autor.nome` quebra a página. Use `p.autor?.nome ?? "conta removida"`.

> [!atencao] O caminho mais rápido não busca
>
> Guardar `autor: { _id: 1, nome: "Ana" }` no post dispensa tudo isso. É a [referência estendida](/conceitos/padrao-referencia-estendida).
