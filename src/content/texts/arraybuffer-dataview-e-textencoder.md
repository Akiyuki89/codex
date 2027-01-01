> [!definicao]
>
> Um **`ArrayBuffer`** é uma fila de **bytes** na memória, sem dizer o que significam. Para ler ou escrever, você usa uma **visão**: **`Uint8Array`** (byte a byte) ou **`DataView`** (números de vários tamanhos).

> [!analogia] A fita e os óculos
>
> O buffer é uma **fita de quadradinhos**, cada um com um número de 0 a 255. Com um tipo de óculos, você lê um quadradinho por vez. Com outro, lê **de dois em dois** e vê números maiores. A fita é a mesma.

```animacao
fita-e-oculos-js
```

## Texto e bytes

```js texto.js
const bytes = new TextEncoder().encode('pão 🍨')

console.log('pão 🍨'.length, 'de length,', bytes.length, 'bytes')
console.log(bytes)
console.log(new TextDecoder().decode(bytes))
```

O resultado:

```text saída
6 de length, 9 bytes
Uint8Array(9) [
  112, 195, 163, 111,
   32, 240, 159, 141,
  168
]
pão 🍨
```

O `ã` ocupa dois bytes, e o sorvete, quatro. Para limites de tamanho de arquivo ou de banco, conte **bytes**.

## Reconhecer um arquivo

Muitos formatos começam com uma assinatura. Não confie na extensão:

```js assinatura.js
const ehPng = (bytes) =>
  [0x89, 0x50, 0x4e, 0x47].every((b, i) => bytes[i] === b)

const arquivo = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a])
console.log(ehPng(arquivo), new TextDecoder().decode(arquivo.slice(1, 4)))
console.log(arquivo.toHex())
```

O resultado:

```text saída
true PNG
89504e470d0a
```

Em uma página: `new Uint8Array(await arquivo.slice(0, 4).arrayBuffer())` lê só o começo do arquivo escolhido.

## DataView: números dentro dos bytes

```js dataview.js
const memoria = new ArrayBuffer(6)
const v = new DataView(memoria)

v.setUint16(0, 482)          // número do pedido, 2 bytes
v.setFloat32(2, 16.5)        // preço, 4 bytes

console.log(new Uint8Array(memoria))
console.log(v.getUint16(0), v.getFloat32(2))
console.log('lendo ao contrário:', v.getUint16(0, true))
```

O resultado:

```text saída
Uint8Array(6) [ 1, 226, 65, 132, 0, 0 ]
482 16.5
lendo ao contrário: 57857
```

482 é `1 × 256 + 226`, e por isso vira `1, 226`. O último parâmetro escolhe a **ordem**: `true` lê o byte menor primeiro (*little-endian*). Errar a ordem dá um número sem sentido, e não um erro.

## Qual visão

| Visão | Use para |
| --- | --- |
| `Uint8Array` | Bytes de arquivos e mensagens |
| `Float32Array` e parentes | Muitos números iguais: áudio, 3D |
| `DataView` | Formatos com campos de tamanhos misturados |

## Base64

```js base64.js
const bytes = new TextEncoder().encode('ação')
const texto = bytes.toBase64()

console.log(texto)
console.log(new TextDecoder().decode(Uint8Array.fromBase64(texto)))
```

O resultado:

```text saída
YcOnw6Nv
ação
```

Estes métodos são recentes. O antigo `btoa` falha com acentos fora do latin1 e com emojis; por isso passe sempre por bytes.

> [!nao] E o Buffer do Node.js?
>
> `Buffer` é um `Uint8Array` com métodos a mais, criado antes de o padrão existir. Onde se aceita um, o outro costuma servir.

> [!atencao] Duas visões, a mesma fita
>
> `new Uint8Array(buffer)` não copia nada: mudar em uma visão aparece na outra. Para uma cópia, use `.slice()`. E Base64 **não é criptografia**: qualquer um desfaz.
