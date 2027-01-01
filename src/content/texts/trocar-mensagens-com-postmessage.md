> [!definicao]
>
> A página e o worker **não dividem variáveis**. Conversam por **`postMessage`**, e cada mensagem chega como uma **cópia**.

> [!analogia] Bilhetes pela fresta da porta
>
> Vão dois bilhetes para dentro: "some isto" e "ordene aquilo". Voltam duas respostas, **sem dizer de qual pergunta são**, e talvez fora de ordem. Solução: **numerar**. "Pergunta 7", "resposta da 7".

```animacao
bilhetes-pela-fresta-js
```

## Perguntas numeradas

```js worker.js
const tarefas = {
  async somar([a, b]) {
    await new Promise((ok) => setTimeout(ok, 30))   // a lenta
    return a + b
  },
  maiusculas: (texto) => texto.toUpperCase(),
}

addEventListener('message', async ({ data: { id, tarefa, dados } }) => {
  try {
    postMessage({ id, valor: await tarefas[tarefa](dados) })
  } catch (erro) {
    postMessage({ id, erro: erro.message })
  }
})
```

```html pagina.html
<script type="module">
  const worker = new Worker('./worker.js')
  const esperando = new Map()
  let proximo = 0

  function pedir(tarefa, dados) {
    const id = proximo++
    const { promise, resolve, reject } = Promise.withResolvers()
    esperando.set(id, { resolve, reject })
    worker.postMessage({ id, tarefa, dados })
    return promise
  }

  worker.addEventListener('message', ({ data: { id, valor, erro } }) => {
    const { resolve, reject } = esperando.get(id)
    esperando.delete(id)
    erro ? reject(new Error(erro)) : resolve(valor)
  })

  const a = pedir('somar', [2, 3]).then((v) => console.log('somar:', v))
  const b = pedir('maiusculas', 'uva').then((v) => console.log('maiusculas:', v))
  await Promise.all([a, b])
  await pedir('dividir', 1).catch((e) => console.log('erro:', e.message))
</script>
```

```text saída
maiusculas: UVA
somar: 5
erro: tarefas[tarefa] is not a function
```

A segunda respondeu antes, e cada resposta achou a sua pergunta. A biblioteca **Comlink** faz tudo isso por você: `await api.somar(2, 3)`.

## O que atravessa

```js atravessa.js
const testar = (nome, v) => {
  try { console.log(nome.padEnd(8), structuredClone(v)) } catch (e) { console.log(nome.padEnd(8), e.name) }
}
class Pedido { constructor() { this.n = 1 } fechar() {} }

testar('Map', new Map([['uva', 8]]))
testar('Date', new Date(0))
testar('classe', new Pedido())
testar('função', () => 1)
```

O resultado:

```text saída
Map      Map(1) { 'uva' => 8 }
Date     1970-01-01T00:00:00.000Z
classe   { n: 1 }
função   DataCloneError
```

É a mesma cópia do `structuredClone`. A instância de `Pedido` chega como um **objeto comum**, sem métodos. Funções e elementos da página lançam `DataCloneError`.

## Erros

```js
worker.onerror = (e) => console.log('quebrou lá dentro:', e.message, e.lineno)
worker.onmessageerror = () => console.log('mensagem que não deu para ler')
```

Sem isso, um erro no worker deixa a sua Promise **esperando para sempre**.

> [!atencao] Conversar demais
>
> Mandar mil mensagens pequenas custa mais do que uma grande. Junte o trabalho: envie a lista e receba o resultado pronto, em vez de perguntar item por item.
