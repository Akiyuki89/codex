> [!definicao]
>
> O **Mongoose** é uma biblioteca para Node.js que põe um **esquema** na frente do MongoDB: campos, tipos, valores padrão e regras.

> [!analogia] Ficha de inscrição impressa
>
> O papel em branco aceita tudo. A ficha **impressa** já tem os espaços: nome, idade, telefone. Se alguém escreve no lugar errado, a secretária devolve. O arquivo, atrás, continua o mesmo.

```animacao
ficha-de-inscricao-mongodb
```

## Esquema, modelo, documento

```js app.mjs
import mongoose from "mongoose";

const produtoSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  preco: { type: Number, min: 0 },
  tags: [String],
  ativo: { type: Boolean, default: true },
}, { timestamps: true });

const Produto = mongoose.model("Produto", produtoSchema);

await mongoose.connect(process.env.MONGODB_URI);

const caneca = await Produto.create({ nome: "  Caneca ", preco: "30", cor: "azul" });
console.log(caneca.nome, typeof caneca.preco, caneca.ativo, caneca.cor);

caneca.preco = 35;
await caneca.save();

const lido = await Produto.findOne({ nome: "Caneca" }).select("nome preco -_id").lean();
console.log(lido);
console.log("coleção:", Produto.collection.name);
await mongoose.disconnect();
```

```bash
node app.mjs
```

```text saída
Caneca number true undefined
{ nome: 'Caneca', preco: 35 }
coleção: produtos
```

Muita coisa aconteceu na criação:

- os espaços do nome saíram (`trim`);
- `"30"`, em texto, virou número;
- `ativo` ganhou o valor padrão;
- `cor` **sumiu**, porque não está no esquema;
- a coleção ganhou o nome no plural: `produtos`.

O `timestamps` acrescentou `createdAt` e `updatedAt`.

## Os três nomes

| Nome | É |
| --- | --- |
| Esquema (`Schema`) | O desenho da ficha |
| Modelo (`model`) | A classe para buscar e gravar |
| Documento | Uma ficha, com métodos como `save()` |

## `lean`

Uma busca comum devolve **documentos** do Mongoose, objetos pesados, com métodos e controle de mudanças. Para só mostrar na tela, `.lean()` devolve objetos simples. Em listas grandes, a diferença é visível.

## Métodos seus

```js exemplo
produtoSchema.methods.comDesconto = function (parte) {
  return this.preco * (1 - parte);
};
produtoSchema.statics.baratos = function (ate) {
  return this.find({ preco: { $lte: ate } });
};
```

## Vale a pena?

```ramos
Mongoose ou driver?
Equipe grande, regras nas fichas, código em JavaScript -> Mongoose ajuda
Muita agregação e escrita em massa -> O driver é mais direto
Já usa TypeScript e Zod -> O driver com tipos pode bastar
```

> [!nao] Buscar antes de conectar
>
> O Mongoose **guarda** as operações e espera a conexão. Se ela nunca vier, o erro só aparece depois de 10 segundos: "buffering timed out". Dê `await mongoose.connect()` no início e trate a falha ali.

> [!atencao] O esquema vive no código
>
> Quem gravar por fora, como no Compass, não passa por ele. As regras essenciais também devem ficar na [validação do banco](/conceitos/validacao-com-json-schema-no-mongodb).
