> [!definicao]
>
> **IndexedDB** é um banco de dados que vive no navegador. Guarda **objetos de verdade**, aceita arquivos, faz buscas por índice e comporta muito mais do que o `localStorage`.

> [!analogia] Do bilhete ao arquivo
>
> O `localStorage` é um bilhete na geladeira. O IndexedDB é um **armário de arquivo**: gavetas com nome (*object stores*), fichas com número e uma **etiqueta lateral** para achar por sabor (índice). Para mexer, você abre a gaveta, faz tudo e **fecha** (transação).

```animacao
armario-de-arquivo-js
```

## Abrir, guardar e buscar

```html banco.html
<script type="module">
  const espera = (pedido) =>
    new Promise((ok, falha) => {
      pedido.onsuccess = () => ok(pedido.result)
      pedido.onerror = () => falha(pedido.error)
    })

  const abrir = indexedDB.open('sorveteria', 1)
  abrir.onupgradeneeded = () => {
    console.log('(criando as gavetas)')
    const loja = abrir.result.createObjectStore('pedidos', { keyPath: 'id', autoIncrement: true })
    loja.createIndex('porSabor', 'sabor')
  }
  const db = await espera(abrir)

  const gravar = db.transaction('pedidos', 'readwrite').objectStore('pedidos')
  gravar.add({ sabor: 'uva', bolas: 2, quando: new Date() })
  gravar.add({ sabor: 'coco', bolas: 1, quando: new Date() })
  await espera(gravar.add({ sabor: 'uva', bolas: 3, quando: new Date() }))

  const ler = db.transaction('pedidos').objectStore('pedidos')
  const deUva = await espera(ler.index('porSabor').getAll('uva'))
  console.log(deUva.map((p) => `${p.id}: ${p.bolas} bolas`).join(' | '))
  console.log('a data continua data?', deUva[0].quando instanceof Date)
</script>
```

O resultado:

```text saída
(criando as gavetas)
1: 2 bolas | 3: 3 bolas
a data continua data? true
```

Veja que a data **não virou texto**. O banco guarda o que `structuredClone` sabe copiar.

## As peças

| Peça | No armário |
| --- | --- |
| `indexedDB.open(nome, versão)` | Abrir o armário |
| `onupgradeneeded` | Montar ou mudar gavetas |
| `createObjectStore` | Criar uma gaveta |
| `createIndex` | Pôr uma etiqueta para buscar |
| `transaction(loja, modo)` | Abrir a gaveta para ler ou escrever |

`onupgradeneeded` só roda quando o banco é novo ou quando o **número da versão** aumenta. É o único momento em que se cria ou remove gavetas.

## Com a biblioteca idb

A API usa eventos porque nasceu antes das Promises. A `idb`, bem pequena, devolve Promises:

```js
import { openDB } from 'idb'

const db = await openDB('sorveteria', 1, {
  upgrade: (db) => db.createObjectStore('pedidos', { keyPath: 'id', autoIncrement: true }),
})
await db.add('pedidos', { sabor: 'uva', bolas: 2 })
console.log(await db.getAll('pedidos'))
```

Este trecho é da documentação dela e não foi executado aqui.

## O navegador pode apagar

Com o disco cheio, o navegador limpa sites pouco usados. Para pedir que ele não faça isso: `await navigator.storage.persist()`. Ele pode negar.

> [!atencao] Transação não espera a rede
>
> Se você abrir uma transação e fizer `await fetch(...)` no meio, ela **fecha sozinha**, e a próxima gravação dá `TransactionInactiveError`. Busque tudo antes, e só então abra a transação.
