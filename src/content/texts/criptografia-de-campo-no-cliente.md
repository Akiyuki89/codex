> [!definicao]
>
> Na **criptografia de campo no cliente** (*CSFLE*), a **aplicação** embaralha alguns campos **antes** de mandar ao banco. O servidor guarda, copia e faz backup de algo que ele **não sabe ler**.

> [!analogia] Bilhete em código
>
> Você entrega ao colega um bilhete em um código que só você e a sua irmã conhecem. Ele guarda, pode até perder, e **não descobre nada**. O segredo está no código, e não no colega.

```animacao
bilhete-em-codigo-mongodb
```

## Duas chaves

**Quem abre o quê**

```fluxo
Chave mestra, em um cofre fora do banco -> Abre a chave de dados -> Que embaralha os campos
```

A **chave de dados** fica no MongoDB, mas **trancada** pela mestra. A mestra mora em um serviço como o AWS KMS, o Azure Key Vault ou o Google Cloud KMS. Para estudar, dá para usar uma local, em um arquivo:

```js cofre.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { MongoClient, ClientEncryption } from "mongodb";

if (!existsSync("mestra.bin")) writeFileSync("mestra.bin", randomBytes(96), { mode: 0o600 });

export const kmsProviders = { local: { key: readFileSync("mestra.bin") } }; // só para estudo
export const cliente = new MongoClient(process.env.MONGODB_URI);
const db = cliente.db();
export const cofre = new ClientEncryption(cliente, { keyVaultNamespace: `${db.databaseName}.chaves`, kmsProviders });
```

## Embaralhar e abrir

```js campos.mjs
import { cliente, cofre } from "./cofre.mjs";

const pessoas = cliente.db().collection("pessoas");
const chave = await cofre.createDataKey("local", { keyAltNames: ["pessoas"] });

const buscavel = { keyId: chave, algorithm: "AEAD_AES_256_CBC_HMAC_SHA_512-Deterministic" };
const forte = { keyId: chave, algorithm: "AEAD_AES_256_CBC_HMAC_SHA_512-Random" };

await pessoas.insertOne({
  nome: "Ana",
  cpf: await cofre.encrypt("000.000.000-00", buscavel),
  exame: await cofre.encrypt("tipo O+", forte),
});

const guardado = await pessoas.findOne({ nome: "Ana" });
console.log("no banco:", guardado.cpf.constructor.name, guardado.cpf.length(), "bytes");

const achado = await pessoas.findOne({ cpf: await cofre.encrypt("000.000.000-00", buscavel) });
console.log("busca pelo cpf:", achado?.nome);
console.log("aberto:", await cofre.decrypt(achado.cpf), "|", await cofre.decrypt(achado.exame));

const de = async (m) => (await cofre.encrypt("igual", m)).toString("hex");
console.log("determinístico, duas vezes igual?", await de(buscavel) === await de(buscavel));
console.log("aleatório, duas vezes igual?     ", await de(forte) === await de(forte));
await cliente.close();
```

```bash
npm install mongodb mongodb-client-encryption
node campos.mjs
```

```text saída
no banco: Binary 98 bytes
busca pelo cpf: Ana
aberto: 000.000.000-00 | tipo O+
determinístico, duas vezes igual? true
aleatório, duas vezes igual?      false
```

## Os dois modos

| | Determinístico | Aleatório |
| --- | --- | --- |
| O mesmo texto vira sempre | A mesma coisa | Uma coisa diferente |
| Buscar por igualdade | Dá | Não dá |
| O que escapa | Dá para ver **quem tem o mesmo valor** | Nada |
| Use para | CPF, e-mail | Exames, observações, endereço |

Nunca use o determinístico em um campo com **poucos valores**, como tipo sanguíneo. São oito possibilidades: contando quantas vezes cada código aparece, dá para adivinhar.

## À mão ou automático

O código acima é o modo **explícito**: você chama `encrypt` e `decrypt`. Funciona no Community. No modo **automático**, o driver embaralha sozinho, seguindo um esquema. Ele precisa do Atlas ou do Enterprise, e de uma biblioteca a mais.

```ramos
Qual campo vale a pena?
CPF, cartão, exames, documentos -> Sim
Nome, cidade -> Raramente. Você perde busca, ordem e agregação
Senha de usuário -> Não! Senha se guarda com hash, como o Argon2, e não com criptografia
```

> [!nao] Perder a chave mestra
>
> Todos os campos viram lixo, em **todas** as cópias. Use um serviço de chaves, com proteção contra apagar, e nunca um arquivo solto como o deste exemplo.

> [!atencao] Apagar de vez, apagando a chave
>
> Uma chave de dados **por pessoa** permite um truque: ao apagar a chave dela, os campos ficam ilegíveis até nos backups antigos. É útil para pedidos de exclusão da [LGPD](/conceitos/lgpd-no-mongodb).
