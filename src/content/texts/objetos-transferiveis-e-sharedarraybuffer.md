> [!definicao]
>
> Há três jeitos de passar bytes a um worker: **copiar** (o padrão), **transferir** (a memória muda de dono, sem cópia) e **compartilhar** (os dois veem a **mesma** memória, com `SharedArrayBuffer`).

> [!analogia] Xerox, entrega ou lousa
>
> **Copiar** é tirar xerox: demora, e agora há dois. **Transferir** é entregar o original: instantâneo, e você fica **de mãos vazias**. **Compartilhar** é uma **lousa na parede** entre as duas salas: os dois leem e escrevem, e precisam combinar quem mexe quando.

```animacao
xerox-entrega-ou-lousa-js
```

## Transferir

```js transferir.js
const mega = new Uint8Array(1024 * 1024).fill(7)
console.log('antes:', mega.length)

const { port1, port2 } = new MessageChannel()
port2.onmessage = ({ data }) => {
  console.log('chegou:', data.length, 'bytes, o primeiro é', data[0])
  port2.close()
}

port1.postMessage(mega, [mega.buffer])      // o segundo parâmetro entrega
console.log('depois:', mega.length)
```

O resultado:

```text saída
antes: 1048576
depois: 0
chegou: 1048576 bytes, o primeiro é 7
```

Quem enviou ficou com **zero**. O tamanho não importa: transferir 1 GB leva o mesmo que 1 KB.

Podem ser transferidos: `ArrayBuffer`, `MessagePort`, `ImageBitmap`, `OffscreenCanvas` e streams.

## Compartilhar

```js compartilhar.js
import { Worker } from 'node:worker_threads'

const memoria = new SharedArrayBuffer(4)
const lousa = new Int32Array(memoria)
lousa[0] = 1

const w = new Worker(
  `require('node:worker_threads').workerData[0] = 99`,
  { eval: true, workerData: lousa },
)
await new Promise((ok) => w.on('exit', ok))
console.log('sem nenhuma mensagem de volta:', lousa[0])
```

```text saída
sem nenhuma mensagem de volta: 99
```

## No navegador, com isolamento

O `SharedArrayBuffer` só existe em páginas **isoladas**, por causa de ataques que usavam cronômetros precisos. O servidor precisa mandar:

```http
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

Confira com `crossOriginIsolated === true`. O preço: scripts, imagens e iframes de outros sites precisam **autorizar** o uso, e alguns deixam de funcionar.

| | Custo | Quem fica com os dados | Quando |
| --- | --- | --- | --- |
| Copiar | Cresce com o tamanho | Os dois | Até alguns MB: quase sempre |
| Transferir | Quase zero | Só quem recebe | Imagens, áudio, arquivos |
| Compartilhar | Zero | Os dois | Áudio em tempo real, WebAssembly com threads |

> [!atencao] Usar depois de entregar
>
> Uma visão sobre um buffer transferido tem tamanho 0. Ler devolve `undefined`, **sem erro**: as contas dão `NaN` e você procura o defeito no lugar errado. Depois de transferir, não toque mais na variável.
