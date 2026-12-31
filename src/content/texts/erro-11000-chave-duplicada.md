> [!definicao]
>
> O erro **E11000** (*duplicate key*) aparece quando uma escrita repetiria um valor em um campo com **índice único**. O `_id` sempre tem um.

> [!analogia] Dois hóspedes, um quarto
>
> A recepcionista vai entregar a chave do 204, mas ele já tem hóspede. Ela **não** entrega. Ninguém gosta de ouvir isso, mas é bem melhor do que abrir a porta e achar alguém lá dentro.

```animacao
dois-hospedes-um-quarto-mongodb
```

## Ver acontecer

```js mongosh
db.usuarios.createIndex({ email: 1 }, { unique: true })
db.usuarios.insertOne({ email: "bia@exemplo.com", nome: "Bia" }).acknowledged
db.usuarios.insertOne({ email: "bia@exemplo.com", nome: "Beatriz" })
```

O resultado:

```text resposta
MongoServerError: E11000 duplicate key error collection: loja.usuarios index: email_1 dup key: { email: "bia@exemplo.com" }
```

A mensagem tem tudo:

| Pedaço | Leitura |
| --- | --- |
| `loja.usuarios` | Banco e coleção |
| `email_1` | O índice: campo `email`, em ordem crescente |
| `dup key` | O valor que já existia |

## Tratar no código

```js cadastro.mjs
import { MongoClient, MongoServerError } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const usuarios = cliente.db().collection("usuarios");

async function cadastrar(pessoa) {
  try {
    await usuarios.insertOne(pessoa);
    return "Conta criada.";
  } catch (erro) {
    if (erro instanceof MongoServerError && erro.code === 11000) {
      const campo = Object.keys(erro.keyPattern)[0];
      return `Já existe uma conta com esse ${campo}.`;
    }
    throw erro;
  }
}

console.log(await cadastrar({ email: "caio@exemplo.com" }));
console.log(await cadastrar({ email: "caio@exemplo.com" }));
await cliente.close();
```

```bash
node cadastro.mjs
```

```text saída
Conta criada.
Já existe uma conta com esse email.
```

`keyPattern` diz **qual campo** se repetiu, sem você precisar recortar a mensagem. Os outros erros continuam subindo, com `throw`.

## "Mas eu conferi antes!"

**Duas pessoas, o mesmo e-mail, no mesmo segundo**

```fluxo
Pedido A procura o e-mail: não achou
Pedido B procura o e-mail: não achou
Pedido A guarda
Pedido B guarda também
```

Sem índice único, ficam dois cadastros. Entre conferir e guardar, sempre há um intervalo. Só o **banco** consegue decidir isso sem brecha.

## Quando o repetido é `null`

`dup key: { email: null }` quer dizer: duas fichas **sem** e-mail. A ausência conta como `null`, e `null` se repetiu. Use um [índice parcial](/conceitos/indice-parcial-e-esparso), que só olha quem tem o campo.

> [!nao] Mostrar o erro cru para a pessoa
>
> "E11000 duplicate key error collection…" não ajuda e ainda conta como o seu banco é por dentro. Traduza para "já existe uma conta com esse e-mail".

> [!atencao] Em cadastro, pense no que você revela
>
> Dizer "esse e-mail já existe" conta a um estranho quem é seu cliente. Em sistemas sensíveis, responda "enviamos instruções para o seu e-mail" nos dois casos.
