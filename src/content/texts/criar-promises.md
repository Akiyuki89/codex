> [!definicao]
>
> **`new Promise`** fabrica uma Promise e entrega dois botões: **`resolve`**, para cumprir, e **`reject`**, para rejeitar. **`Promise.withResolvers()`** faz o mesmo, mas deixa os botões **do lado de fora**.

> [!analogia] Talão de senhas
>
> Com `new Promise`, a senha e o painel que a chama ficam **na mesma sala**: quem imprime também chama. Com `withResolvers`, você imprime a senha aqui e entrega o **controle do painel** a outra pessoa, em outra sala.

```animacao
talao-de-senhas-js
```

## new Promise

```js nova.mjs
function fritar(minutos) {
  return new Promise((resolve, reject) => {
    if (minutos <= 0) {
      reject(new RangeError('o tempo precisa ser positivo'))
      return
    }
    setTimeout(() => resolve(`pronto em ${minutos} min`), minutos)
  })
}

console.log(await fritar(5))
await fritar(0).catch((e) => console.log(e.name + ':', e.message))
```

O resultado:

```text saída
pronto em 5 min
RangeError: o tempo precisa ser positivo
```

A função de dentro roda **na hora**. Se ela lançar um erro, a Promise é rejeitada sozinha.

## withResolvers: os botões na mão

Serve quando quem decide está **em outro lugar**, como um botão da tela:

```js resolvers.mjs
function perguntar(texto) {
  const { promise, resolve } = Promise.withResolvers()
  console.log(texto)
  return { resposta: promise, responder: resolve }
}

const { resposta, responder } = perguntar('Apagar o pedido?')

setTimeout(() => responder('sim'), 10)   // alguém clicou

console.log('a pessoa disse:', await resposta)
```

O resultado:

```text saída
Apagar o pedido?
a pessoa disse: sim
```

Antes dele, era preciso declarar `let resolve` fora e guardá-lo de dentro da função.

## Prontas para usar

| Escrita | Resultado |
| --- | --- |
| `Promise.resolve(valor)` | Já cumprida |
| `Promise.reject(erro)` | Já rejeitada |
| `async () => valor` | Função que sempre devolve uma Promise |

## O enfeite que atrapalha

```js antipadrao.mjs
const buscar = async () => { throw new Error('sem rede') }

const ruim = () =>
  new Promise(async (resolve) => {
    resolve(await buscar())
  })

process.on('unhandledRejection', (e) => console.log('ninguém pegou:', e.message))

const r = await Promise.race([
  ruim().catch(() => 'peguei'),
  new Promise((ok) => setTimeout(ok, 20, 'nunca respondeu')),
])
console.log(r)
```

O resultado:

```text saída
ninguém pegou: sem rede
nunca respondeu
```

O erro escapou do `catch`, e a Promise ficou **pendente para sempre**. Se `buscar` já devolve uma Promise, devolva-a: `const bom = () => buscar()`.

> [!atencao] Esquecer um dos caminhos
>
> Se existe um `if` em que nenhum dos botões é chamado, quem espera **espera para sempre**, sem nenhum aviso. Releia a função perguntando, em cada saída: "aqui eu respondi?".
