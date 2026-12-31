> [!definicao]
>
> O Mongoose tem **validação** (regras por campo), **middleware** (funções antes ou depois de uma operação) e **virtuals** (campos calculados que não são gravados).

> [!analogia] Porteiro, camareira e espelho
>
> O **porteiro** confere quem entra: validação. A **camareira** arruma o quarto sempre que alguém chega, sem ninguém pedir: middleware. O **espelho** mostra algo que não está guardado nele: virtual.

```animacao
porteiro-camareira-espelho-mongodb
```

## Os três juntos

```js pessoas.mjs
import mongoose from "mongoose";
import { createHash } from "node:crypto";

const esquema = new mongoose.Schema({
  nome: { type: String, required: [true, "diga o seu nome"] },
  sobrenome: String,
  email: { type: String, lowercase: true, match: [/^\S+@\S+$/, "e-mail estranho"] },
  idade: { type: Number, validate: { validator: Number.isInteger, message: "idade em anos inteiros" } },
  foto: String,
});

esquema.virtual("completo").get(function () {
  return [this.nome, this.sobrenome].filter(Boolean).join(" ");
});

esquema.pre("save", function () {
  if (this.isModified("email")) {
    this.foto = `/fotos/${createHash("sha256").update(this.email).digest("hex").slice(0, 8)}.png`;
  }
});

const Pessoa = mongoose.model("Pessoa", esquema);
await mongoose.connect(process.env.MONGODB_URI);

try {
  await Pessoa.create({ email: "sem arroba", idade: 3.5 });
} catch (erro) {
  for (const [campo, e] of Object.entries(erro.errors)) console.log(`${campo}: ${e.message}`);
}

const ana = await Pessoa.create({ nome: "Ana", sobrenome: "Lima", email: "ANA@Exemplo.com", idade: 30 });
console.log(ana.completo, "|", ana.email, "|", ana.foto);
console.log("completo no banco?", "completo" in (await Pessoa.findById(ana._id).lean()));

await Pessoa.updateOne({ _id: ana._id }, { $set: { idade: 3.5 } });
console.log("idade depois do update:", (await Pessoa.findById(ana._id)).idade);
await Pessoa.updateOne({ _id: ana._id }, { $set: { idade: 7.5 } }, { runValidators: true })
  .catch((e) => console.log("com runValidators:", e.errors.idade.message));
await mongoose.disconnect();
```

```bash
node pessoas.mjs
```

```text saída
nome: diga o seu nome
email: e-mail estranho
idade: idade em anos inteiros
Ana Lima | ana@exemplo.com | /fotos/840d9902.png
completo no banco? false
idade depois do update: 3.5
com runValidators: idade em anos inteiros
```

## A armadilha do update

Olhe o fim da saída: o `updateOne` gravou **3,5** sem reclamar. A validação e o `pre("save")` só rodam em `save` e `create`. Para valer sempre:

```js exemplo
mongoose.set("runValidators", true);
```

O `pre("save")`, mesmo assim, não roda no `updateOne`. Existe `pre("updateOne")`, separado.

## O que roda em quê

| Operação | Validação | `pre("save")` |
| --- | --- | --- |
| `create`, `save` | Sim | Sim |
| `insertMany` | Sim | Não |
| `updateOne`, `findOneAndUpdate` | Só com `runValidators` | Não |
| `bulkWrite` | Parcial | Não |

## Bons usos de middleware

```ramos
O que colocar no pre save?
Arrumar o próprio documento -> Sim
Calcular um resumo a partir dos campos -> Sim
Enviar e-mail ou chamar outra API -> Não, faça no código que chama
Mudar outra coleção -> Cuidado: não é uma transação
```

> [!nao] Função de seta
>
> `esquema.pre("save", () => { this.foto = ... })` não funciona: em uma seta, `this` não é o documento. Use `function`.

> [!atencao] Virtual na resposta da API
>
> Por padrão, o virtual não aparece no JSON. Ligue com `{ toJSON: { virtuals: true } }` no esquema.
