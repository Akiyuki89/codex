> [!definicao]
>
> Um **Web Worker** executa JavaScript em **outra linha de trabalho**, ao mesmo tempo que a página. Enquanto ele calcula, a tela continua respondendo.

> [!analogia] A cozinha dos fundos
>
> No balcão, a pessoa atende e sorri. Se ela parar para picar dez quilos de fruta, a fila trava. Então há uma **cozinha nos fundos**: manda-se um bilhete, e de lá volta a fruta picada. Quem está lá **não vê os clientes** nem mexe no balcão.

```animacao
cozinha-dos-fundos-js
```

## Com e sem

```js contador.js
export function contarPrimos(ate) {
  let n = 0
  for (let i = 2; i <= ate; i++) {
    let primo = true
    for (let d = 2; d * d <= i; d++) if (i % d === 0) { primo = false; break }
    if (primo) n++
  }
  return n
}
```

```js worker.js
import { contarPrimos } from './contador.js'

addEventListener('message', (e) => {
  postMessage(contarPrimos(e.data))
})
```

```html pagina.html
<script type="module">
  import { contarPrimos } from './contador.js'
  const N = 3_000_000

  let batidas = 0
  setInterval(() => batidas++, 10)          // a tela "respirando"

  await new Promise((ok) => setTimeout(ok, 30))
  batidas = 0
  console.log('na página:', contarPrimos(N), '| a tela respirou?', batidas > 0)

  const worker = new Worker('./worker.js', { type: 'module' })
  const resposta = new Promise((ok) => { worker.onmessage = (e) => ok(e.data) })
  batidas = 0
  worker.postMessage(N)
  console.log('no worker:', await resposta, '| a tela respirou?', batidas > 0)
  worker.terminate()
</script>
```

```text saída
na página: 216816 | a tela respirou? false
no worker: 216816 | a tela respirou? true
```

A mesma conta. Na segunda, a página seguiu viva.

## O que há do outro lado

| Tem | Não tem |
| --- | --- |
| `fetch`, `crypto`, `indexedDB` | `document`, elementos |
| `setTimeout`, `import` | `window` |
| `OffscreenCanvas` | `localStorage` |
| `performance`, `console` | `alert` |

O global lá se chama **`self`**, ou `globalThis`.

## Bons candidatos

- Ler e transformar um CSV ou JSON enorme.
- Filtrar e ordenar centenas de milhares de linhas.
- Editar imagens, gerar PDF, compactar.
- Destacar a sintaxe de um código longo.

Esperar a rede **não** é candidato: isso já não trava.

## Com um bundler

Vite, webpack e outros reconhecem esta escrita e empacotam o arquivo do worker:

```js
const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
```

> [!atencao] O custo da viagem
>
> Criar um worker leva alguns milésimos, e os dados são **copiados** na ida e na volta. Mandar 50 MB para economizar 10 ms de conta sai caro. Mantenha o worker vivo e mande só o necessário.
