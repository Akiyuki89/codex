> [!definicao]
>
> **Injeção NoSQL** acontece quando a aplicação põe no filtro algo que veio de fora **sem conferir o tipo**. Em vez de um valor, chega um pedaço de consulta.

> [!analogia] Formulário com espaço demais
>
> No campo "nome" cabe um nome. Se alguém entrega uma **folha inteira com instruções**, e o atendente cumpre sem ler, o problema não é a caligrafia. É ele **aceitar qualquer coisa** naquele campo.

```animacao
folha-com-instrucoes-mongodb
```

## Onde nasce

Um login que confia no que chegou:

```js trecho
// NÃO faça assim
const pessoa = await pessoas.findOne({ email: req.body.email, token: req.body.token });
```

Em JSON, `req.body.token` pode ser um texto, um número, uma lista ou **um objeto**. No MongoDB, um objeto dentro do filtro pode ser um **operador**, como "maior que" ou "diferente de". Aí a pergunta deixa de ser "o token é este?" e vira outra, escolhida por quem mandou.

Não adianta procurar aspas ou apagar palavras: não há texto para "escapar", como no SQL. O remédio é o **tipo**.

## A defesa

```js entrada.mjs
export function texto(valor, { max = 200 } = {}) {
  if (typeof valor !== "string") throw new TypeError("esperava um texto");
  const limpo = valor.trim();
  if (limpo.length === 0 || limpo.length > max) throw new RangeError("tamanho inválido");
  return limpo;
}
```

```js entrar.mjs
import { MongoClient } from "mongodb";
import { texto } from "./entrada.mjs";

const cliente = new MongoClient(process.env.MONGODB_URI);
const pessoas = cliente.db().collection("pessoas");
await pessoas.insertOne({ email: "ana@exemplo.com", token: "a1b2" });

async function entrar(corpo) {
  const filtro = { email: { $eq: texto(corpo.email) }, token: { $eq: texto(corpo.token) } };
  return (await pessoas.findOne(filtro)) ? "entrou" : "não achei";
}

const pedidos = {
  "certo": { email: "ana@exemplo.com", token: "a1b2" },
  "token errado": { email: "ana@exemplo.com", token: "zzz" },
  "objeto no lugar do texto": { email: "ana@exemplo.com", token: { qualquer: "coisa" } },
  "lista no lugar do texto": { email: ["ana@exemplo.com"], token: "a1b2" },
};
for (const [caso, corpo] of Object.entries(pedidos)) {
  console.log(caso.padEnd(26), await entrar(corpo).catch((e) => `recusado: ${e.message}`));
}
await cliente.close();
```

```bash
node entrar.mjs
```

```text saída
certo                      entrou
token errado               não achei
objeto no lugar do texto   recusado: esperava um texto
lista no lugar do texto    recusado: esperava um texto
```

São duas camadas: a função só deixa passar **texto**, e o `$eq` deixa claro que a comparação é de igualdade, seja qual for o valor.

## No dia a dia

| Ferramenta | O que ligar |
| --- | --- |
| Zod, Joi, class-validator | Um esquema para **cada** rota. É o mais completo |
| Mongoose | `mongoose.set("sanitizeFilter", true)`, e o esquema converte os tipos |
| Express | A URL `?a[b]=c` vira objeto em alguns ajustes. Valide a query também, e não só o corpo |

## Outros três lugares

- **Nomes de campo**: `{ [req.query.ordenar]: 1 }` deixa ordenar por qualquer campo. Compare com uma lista fixa: `["nome", "preco"].includes(campo)`.
- **`$where` e `$function`**: rodam JavaScript no banco. Não use com nada que venha de fora. Se ninguém usa, desligue com `security.javascriptEnabled: false`.
- **Expressão regular**: um texto do usuário dentro de `$regex` pode deixar a busca lentíssima. Escape os símbolos, ou use a [busca de texto](/conceitos/indice-de-texto-no-mongodb).

```ramos
Gravar o corpo do pedido
insertOne(req.body) -> A pessoa pode criar o campo admin: true
Object.assign(ficha, req.body) -> O mesmo problema
Copiar campo por campo, já conferidos -> Certo
```

> [!nao] "O TypeScript já garante"
>
> `req.body as Login` é só uma promessa sua ao editor. Quando o programa roda, os tipos **não existem mais**, e o objeto passa. A conferência precisa ser código que roda.

> [!atencao] Procure no seu projeto
>
> Busque por `req.body`, `req.query` e `req.params` dentro de `find`, `update` e `delete`. Cada um sem validação antes é um item para consertar hoje. Um teste que manda um objeto e espera **400** evita que volte.
