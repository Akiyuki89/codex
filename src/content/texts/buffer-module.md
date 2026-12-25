## O que é um Buffer?

> [!definicao]
>
> Um **Buffer** é um pedaço de memória de **tamanho fixo** que guarda bytes. É a resposta do Node.js para trabalhar com dados binários, algo que o JavaScript não fazia bem no início.

Ele é a base de **arquivos, streams, criptografia e rede**. O conteúdo fica **fora do heap do V8**, a área em que vivem os objetos comuns do JavaScript.

## Anatomia

- **Cada posição é um byte:** 8 bits.
- **Os valores vão de 0 a 255:** em hexadecimal, de `00` a `ff`.
- **O tamanho é fixo:** não existe `.push()` em um Buffer.

Ao exibir um Buffer, você vê os bytes em hexadecimal, e não o texto:

```js
const buf = Buffer.alloc(10);
console.log(buf); // <Buffer 00 00 00 00 00 00 00 00 00 00>
```

`Buffer` é global, então não precisa de `import`. Ele também é um `Uint8Array`, o tipo binário padrão do JavaScript.

## Criação — segurança ou desempenho

### O seguro é o alloc

Reserva a memória e **limpa** tudo com zeros. É a escolha padrão quando você precisa de um espaço novo.

### O perigoso é o allocUnsafe

Reserva a memória, mas **não limpa**. É mais rápido, porém pode conter restos do que o **seu processo** usou antes: senhas, tokens, dados de outro usuário.

### O que parte de dados é o from

Cria um Buffer a partir de uma string, um array ou outro Buffer.

---

```js
const vazio = Buffer.alloc(10);
const rapido = Buffer.allocUnsafe(10); // conteúdo imprevisível
const texto = Buffer.from("Olá Mundo", "utf-8");
```

> [!nao] Quando o allocUnsafe vaza dados
>
> Só use se for **sobrescrever o Buffer inteiro** antes de qualquer leitura. Se sobrar um trecho sem preencher e ele for enviado ao cliente, você vazou memória do servidor, no estilo do Heartbleed.

## A ponte entre binário e texto

### Texto para Buffer

```js
const buf = Buffer.from("Node.js é Top", "utf-8");

console.log(buf);
// <Buffer 4e 6f 64 65 2e 6a 73 20 c3 a9 20 54 6f 70>
// "c3 a9" é o caractere "é": em UTF-8, ele ocupa 2 bytes
```

### Buffer para texto

```js
buf.toString("utf-8"); // Node.js é Top
buf.toString("hex"); // 4e6f64652e6a7320c3a920546f70
buf.toString("base64"); // Tm9kZS5qcyDDqSBUb3A=
```

Por causa dos caracteres de mais de um byte, o tamanho em bytes nem sempre é o número de letras: `"é".length` é 1, mas `Buffer.byteLength("é")` é 2.

---

Os principais encodings:

- **`utf8`:** o padrão. Representa todos os caracteres.
- **`base64`:** transforma binário em texto comum. Usado em cabeçalhos de autenticação, anexos de e-mail e arquivos dentro de JSON.
- **`base64url`:** igual ao anterior, mas sem os caracteres `+`, `/` e `=`, que atrapalham em URLs. É o formato usado no JWT.
- **`hex`:** hexadecimal. Comum em hashes, chaves e IDs.
- **`latin1`:** um byte por caractere. Aparece em protocolos legados.
- **`ascii`:** só 7 bits, sem acentos. Hoje, prefira `utf8`.

> [!atencao] Base64 não é criptografia
>
> Qualquer pessoa decodifica. Ele só muda a forma de escrever os bytes e ainda aumenta o tamanho em cerca de 33%.

## Fatiar e juntar

### Fatiar com subarray compartilha a memória

Em arrays, `.slice()` cria uma cópia. Em Buffers, `.subarray()` (e o antigo `.slice()`, hoje depreciado) cria uma **visão** da mesma memória. Mudar a fatia muda o original.

```js
const original = Buffer.from("ABCD");
const fatia = original.subarray(0, 2); // AB

fatia[0] = 90; // troca "A" (65) por "Z" (90)

console.log(original.toString()); // ZBCD: o original mudou!
```

Se você precisa de uma cópia independente, crie outro Buffer:

```js
const copia = Buffer.from(original.subarray(0, 2));
```

### Juntar com concat copia tudo

```js
const total = Buffer.concat([Buffer.from("Olá "), Buffer.from("Mundo")]);
console.log(total.toString()); // Olá Mundo
```

Cada `concat` reserva memória nova e copia os dados. Em um laço, guarde os pedaços em um array e junte **uma vez** no final.

---

## Cenário prático — magic bytes

Vai validar um upload? Não confie na extensão `.jpg`. Olhe os **magic bytes**, a assinatura que fica no começo do arquivo.

```js
import { open } from "node:fs/promises";

const assinaturas = {
  "89504e47": "Imagem PNG",
  "25504446": "Documento PDF",
};

async function identificarArquivo(caminho) {
  const arquivo = await open(caminho, "r");
  try {
    const buffer = Buffer.alloc(4);
    await arquivo.read(buffer, 0, 4, 0); // só os 4 primeiros bytes
    return assinaturas[buffer.toString("hex")] ?? "Desconhecido";
  } finally {
    await arquivo.close(); // fecha mesmo se a leitura falhar
  }
}
```

Isso é uma primeira barreira, e não uma garantia: um arquivo malicioso pode começar com a assinatura certa.

## Resumo

1. **Buffer é memória bruta:** tamanho fixo e fora do heap do V8.
2. **Cuidado com `allocUnsafe`:** só use se for sobrescrever tudo em seguida.
3. **Encodings importam:** `utf8` para texto, `base64` para transporte, `hex` para hashes.
4. **`subarray` compartilha a memória:** mudar a fatia muda o original.
5. **Não converta à toa:** se os dados só passam pelo servidor, deixe em Buffer.
