> [!definicao]
>
> Na **Queryable Encryption**, os campos também são embaralhados na aplicação. A novidade: o mesmo valor **nunca** fica igual duas vezes, e ainda assim o servidor consegue **buscar** por ele, sem descobrir o que está buscando.

> [!analogia] Achados e perdidos às cegas
>
> As caixas estão lacradas e são todas diferentes. Você entrega ao atendente um **ímã especial**. Só a sua caixa gruda nele. Ele lhe entrega a caixa certa e **não sabe** o que há dentro, nem o que você procurava.

```animacao
ima-especial-mongodb
```

## O problema que ela resolve

No modo determinístico da [criptografia de campo](/conceitos/criptografia-de-campo-no-cliente), dois clientes com o mesmo valor ficam com o **mesmo código**. Quem olha o banco não sabe o valor, mas sabe **quem é igual a quem**. Aqui, essa pista some.

## Rodando

A coleção é criada dizendo quais campos são assim:

```js cofre.mjs
import { randomBytes } from "node:crypto";
import { MongoClient, ClientEncryption } from "mongodb";
const kmsProviders = { local: { key: randomBytes(96) } }; // só para estudo
const banco = new URL(process.env.MONGODB_URI).pathname.slice(1);
const keyVaultNamespace = `${banco}.chaves`;
export const cliente = new MongoClient(process.env.MONGODB_URI, { autoEncryption: { keyVaultNamespace, kmsProviders, bypassQueryAnalysis: true } });
export const cofre = new ClientEncryption(cliente, { keyVaultNamespace, kmsProviders });
```

```js busca.mjs
import { cliente, cofre } from "./cofre.mjs";

const db = cliente.db();
const keyId = await cofre.createDataKey("local");
await db.createCollection("pacientes", {
  encryptedFields: { fields: [{ path: "cpf", bsonType: "string", keyId, queries: { queryType: "equality" } }] },
});
const pacientes = db.collection("pacientes");

const indexado = { keyId, algorithm: "Indexed", contentionFactor: 8 };
const guardar = (cpf) => cofre.encrypt(cpf, indexado);
const procurar = (cpf) => cofre.encrypt(cpf, { ...indexado, queryType: "equality" });

await pacientes.insertMany([
  { nome: "Ana", cpf: await guardar("111") },
  { nome: "Beto", cpf: await guardar("111") }, // o mesmo valor, de propósito
  { nome: "Caio", cpf: await guardar("222") },
]);

const achados = await pacientes.find({ cpf: await procurar("111") }).toArray();
console.log("achados:", achados.map((p) => `${p.nome} ${p.cpf}`));
await cliente.close();
```

```bash
node busca.mjs
```

```text saída
achados: [ 'Ana 111', 'Beto 111' ]
```

E o que o administrador do banco vê?

```js mongosh
db.pacientes.find().toArray().map((p) => p.nome + ": " + p.cpf.toString("hex").slice(50, 80))
```

O resultado:

```text resposta
[
  'Ana: a3173c48c1ab60152004c2289cb55f',
  'Beto: f9bd70068a1423d68e6b0d61de6a20',
  'Caio: aa7fe7e7d85a4425d192821087afbf'
]
```

Ana e Beto têm o mesmo CPF, e os códigos são **diferentes**. Mesmo assim, a busca achou os dois.

## O que dá para perguntar

| Pergunta | Situação em dezembro de 2026 |
| --- | --- |
| É igual a? | Pronta para produção |
| Está entre? (datas, números) | Pronta para produção, desde o MongoDB 8.0 |
| Começa com, termina com, contém | Confira no manual da sua versão se já saiu da prévia |
| Ordenar, agrupar por esse campo | Não dá |

## O preço

- Cada campo buscável cria **dados extras**, em coleções que o banco cuida sozinho (`enxcol_...`). Não mexa nelas.
- A ficha ganha um campo `__safeContent__`.
- Gravar custa mais, e o espaço cresce.

```ramos
Qual criptografia de campo?
Projeto novo, com MongoDB 7 ou mais -> Queryable Encryption
Já uso a de campo e funciona -> Fique. Elas não se misturam na mesma coleção
Só guardar, sem buscar -> Qualquer uma, no modo não buscável
```

> [!nao] Mudar de ideia depois
>
> Os campos criptografados são definidos quando a coleção **nasce**. Para acrescentar um, é preciso criar outra coleção e copiar tudo pela aplicação. Decida antes.

> [!atencao] Automática ou à mão
>
> Aqui usei o modo explícito, que roda no Community. No Atlas e no Enterprise, o modo automático embaralha as buscas e as gravações sem você chamar `encrypt`.
