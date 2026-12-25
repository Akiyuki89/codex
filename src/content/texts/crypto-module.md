## O que é o módulo crypto?

> [!definicao]
>
> O módulo **Crypto (`crypto`)** oferece hashes, criptografia e assinaturas digitais, usando por baixo a biblioteca **OpenSSL**. É uma das ferramentas mais poderosas do Node.js, e uma das mais perigosas.

Antes do código, a regra que vale para tudo o que vem a seguir:

> [!nao] A regra número 1
>
> **Nunca invente a sua própria criptografia.** Use algoritmos padronizados e implementações testadas. Um erro aqui não gera um bug visual: gera um vazamento de dados catastrófico.

## Hashing — a via de mão única

Um hash transforma qualquer dado em um valor de **tamanho fixo**. Não há como fazer o caminho de volta de forma viável, e a mesma entrada sempre dá a mesma saída.

- **Para que serve:** verificar a integridade de arquivos e comparar conteúdos.
- **Algoritmo padrão:** `sha256`, seguro e rápido.
- **Evite:** `md5` e `sha1`, que já tiveram colisões encontradas.

```js
import { createHash } from "node:crypto";

const hash = createHash("sha256").update("codex").digest("hex");

console.log(hash);
// 57de4cf40144bdf7d00010f2f5557a7d642c2b9705309bfade167dd313e2ca93
```

> [!atencao] Nunca use createHash para senhas
>
> O SHA-256 é rápido demais: com uma placa de vídeo, dá para testar **bilhões** de senhas por segundo. Para senhas, use algoritmos lentos de propósito.

### Senhas com scrypt

```js
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derivar = promisify(scrypt);

export async function gerarHash(senha) {
  const sal = randomBytes(16); // um sal novo para cada senha
  const chave = await derivar(senha, sal, 64);
  return `${sal.toString("hex")}:${chave.toString("hex")}`;
}

export async function conferir(senha, guardado) {
  const [sal, chave] = guardado.split(":").map((p) => Buffer.from(p, "hex"));
  const tentativa = await derivar(senha, sal, 64);
  return timingSafeEqual(chave, tentativa); // compara em tempo constante
}
```

O **sal** faz com que duas pessoas com a mesma senha tenham hashes diferentes. O Argon2, a recomendação mais atual, chegou ao módulo no Node 24.7; antes disso, use o pacote `argon2`.

---

## Criptografia simétrica — uma chave só

A **mesma chave** que tranca também destranca. É muito rápida e serve para grandes volumes de dados.

O padrão é o **AES-256-GCM**. O modo GCM é preferido ao antigo CBC porque inclui **autenticação**: se alguém alterar o texto cifrado, a decifragem falha.

- **Chave:** 32 bytes. Fica em um cofre de segredos ou em uma variável de ambiente, nunca no código.
- **IV (vetor de inicialização):** um valor aleatório, **novo a cada operação**. Não é secreto e pode ser salvo junto com o texto cifrado.
- **Tag:** a prova de que nada foi alterado. Também é salva junto.

```js
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// Gere uma vez com randomBytes(32).toString("hex") e guarde
const chave = Buffer.from(process.env.CHAVE_AES, "hex");

export function encriptar(texto) {
  const iv = randomBytes(12); // dentro da função: um novo a cada chamada
  const cifra = createCipheriv("aes-256-gcm", chave, iv);
  const conteudo = Buffer.concat([cifra.update(texto, "utf8"), cifra.final()]);

  return {
    conteudo: conteudo.toString("hex"),
    iv: iv.toString("hex"),
    tag: cifra.getAuthTag().toString("hex"),
  };
}

export function decriptar({ conteudo, iv, tag }) {
  const cifra = createDecipheriv("aes-256-gcm", chave, Buffer.from(iv, "hex"), {
    authTagLength: 16,
  });
  cifra.setAuthTag(Buffer.from(tag, "hex"));

  return Buffer.concat([
    cifra.update(Buffer.from(conteudo, "hex")),
    cifra.final(), // lança erro se algo foi alterado
  ]).toString("utf8");
}

decriptar(encriptar("Dados confidenciais")); // Dados confidenciais
```

> [!nao] O erro clássico com o IV
>
> Criar o IV **fora** da função, uma vez só. Todas as mensagens passam a usar o mesmo, e no GCM repetir o IV com a mesma chave quebra a proteção: dá para descobrir relações entre os textos e até forjar mensagens.

## Criptografia assimétrica — um par de chaves

- **Chave pública:** compartilhada com todos.
- **Chave privada:** guardada a sete chaves.

Para me mandar um segredo, você encripta com a **minha chave pública**. Só a **minha chave privada** abre.

```js
import {
  generateKeyPairSync,
  privateDecrypt,
  publicEncrypt,
} from "node:crypto";

// Em produção, o par é gerado uma vez e guardado em segurança
const { publicKey, privateKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
});

const cifrado = publicEncrypt(publicKey, Buffer.from("Segredo militar"));
const aberto = privateDecrypt(privateKey, cifrado);

console.log(aberto.toString()); // Segredo militar
```

O RSA é **lento** e só aceita dados pequenos: com 2048 bits, cerca de 200 bytes. Na prática, ele protege apenas uma chave AES, e o AES encripta o arquivo. É a **criptografia híbrida**.

```fluxo
Gera uma chave AES
AES encripta o arquivo
RSA encripta a chave AES
```

## Assinaturas digitais

Aqui o objetivo não é esconder. É provar **quem** escreveu e que **nada mudou**. As chaves trocam de papel: a privada assina e a pública verifica.

```js
import { sign, verify } from "node:crypto";

const mensagem = Buffer.from("Autorizo a transferência de R$ 1.000,00");

// Quem envia assina com a chave PRIVADA
const assinatura = sign("sha256", mensagem, privateKey);

// Quem recebe verifica com a chave PÚBLICA
verify("sha256", mensagem, publicKey, assinatura); // true

const alterada = Buffer.from("Autorizo a transferência de R$ 9.000,00");
verify("sha256", alterada, publicKey, assinatura); // false
```

## Valores aleatórios

> [!nao] Math.random não serve para segurança
>
> Ele é previsível. Para tokens, chaves e IVs, use o `crypto`, que recorre à entropia do sistema operacional.

```js
import { randomBytes, randomInt, randomUUID } from "node:crypto";

randomBytes(32).toString("base64url"); // token de recuperação de senha
randomUUID(); // identificador único
randomInt(100000, 1000000); // código de 6 dígitos
```

## Resumo

| Objetivo | Ferramenta | Exemplo |
| --- | --- | --- |
| Integridade | `createHash` (SHA-256) | Validar o download de um arquivo |
| Confidencialidade | `createCipheriv` (AES-GCM) | Proteger dados pessoais no banco |
| Enviar uma chave | `publicEncrypt` (RSA) | Compartilhar uma chave AES |
| Autenticidade | `sign` (RSA, ECDSA, Ed25519) | JWT e documentos assinados |
| Senhas | `scrypt` ou Argon2 | Login de usuários |
| Aleatoriedade | `randomBytes` | Tokens, chaves e IVs |
