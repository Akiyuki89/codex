> [!definicao]
>
> **Promisificar** é embrulhar uma função que usa callback em outra que **devolve uma Promise**. Assim ela passa a funcionar com `await`.

> [!analogia] O tradutor ao telefone
>
> O seu fornecedor só sabe **telefonar de volta**. Você prefere um **comprovante** que possa acompanhar. Contrata alguém que fica ao telefone: quando ligam dizendo "deu certo" ou "deu errado", ele **carimba o comprovante**.

```animacao
carimbar-o-comprovante-js
```

## À mão

```js mao.mjs
function buscarPreco(sabor, callback) {
  setTimeout(() => {
    if (sabor === 'uva') callback(null, 8)
    else callback(new Error(`Não temos ${sabor}`))
  }, 1)
}

const buscarPrecoP = (sabor) =>
  new Promise((resolve, reject) => {
    buscarPreco(sabor, (erro, preco) => {
      if (erro) reject(erro)
      else resolve(preco)
    })
  })

console.log(await buscarPrecoP('uva'))
try {
  await buscarPrecoP('figo')
} catch (erro) {
  console.log('peguei:', erro.message)
}
```

O resultado:

```text saída
8
peguei: Não temos figo
```

O molde é sempre este. Agora o erro chega no `catch`, como em qualquer outro código.

## Sem escrever o molde

Para funções no padrão **erro primeiro**, o Node.js tem a máquina pronta:

```js pronto.mjs
import { promisify } from 'node:util'

function dobrar(n, callback) {
  setTimeout(callback, 1, null, n * 2)
}

const dobrarP = promisify(dobrar)
console.log(await dobrarP(21))
```

O resultado:

```text saída
42
```

Se a função é um **método**, não perca o dono: `promisify(banco.consultar).bind(banco)`.

## Eventos que acontecem uma vez

Nem tudo segue o padrão. Uma imagem avisa por eventos:

```js
const carregarImagem = (url) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Não carregou: ${url}`))
    img.src = url
  })
```

(Para imagens há também `await img.decode()`.)

No Node.js, `once` faz isso com qualquer emissor:

```js once.mjs
import { EventEmitter, once } from 'node:events'

const forno = new EventEmitter()
setTimeout(() => forno.emit('pronto', 'bolo'), 5)

const [oQue] = await once(forno, 'pronto')
console.log('saiu', oQue)
```

O resultado:

```text saída
saiu bolo
```

| Situação | Caminho |
| --- | --- |
| Já há versão com Promises | Use-a: `node:fs/promises`, `node:timers/promises` |
| Callback com erro primeiro | `promisify` |
| Callback de outro formato | `new Promise` à mão |
| Evento que se repete | **Não** use Promise: ela só resolve uma vez |

> [!atencao] Nunca envolva o que já é Promise
>
> `new Promise(async (ok) => ok(await fetch(url)))` é um enfeite que **engole erros**: se o `fetch` falhar, ninguém fica sabendo. Devolva `fetch(url)` direto.
