> [!definicao]
>
> Dois `await` em linhas seguidas rodam **um depois do outro**, e os tempos **se somam**. Quando os pedidos não dependem um do outro, dá para **começar todos** e só então esperar.

> [!analogia] Torradeira e cafeteira
>
> Você liga a torradeira, **fica olhando** até pular o pão, e só então liga a cafeteira. Oito minutos. Ou liga as duas e espera: cinco, o tempo da mais lenta. Mas passar manteiga só **depois** da torrada: isso não tem como adiantar.

```animacao
torradeira-e-cafeteira-js
```

## Medir a diferença

```js medir.mjs
const pedir = (nome) => new Promise((ok) => setTimeout(ok, 100, nome))

async function cronometrar(nome, f) {
  const t = performance.now()
  await f()
  console.log(nome, '→ cerca de', Math.round((performance.now() - t) / 100) * 100, 'ms')
}

await cronometrar('em sequência', async () => {
  const cliente = await pedir('cliente')
  const sabores = await pedir('sabores')
  const lojas = await pedir('lojas')
})

await cronometrar('ao mesmo tempo', async () => {
  const [cliente, sabores, lojas] = await Promise.all([
    pedir('cliente'),
    pedir('sabores'),
    pedir('lojas'),
  ])
})
```

O resultado:

```text saída
em sequência → cerca de 300 ms
ao mesmo tempo → cerca de 100 ms
```

Um terço do tempo, com o mesmo trabalho.

## Misturar os dois

Os pedidos dependem do cliente; os sabores, de ninguém:

```js misturar.mjs
const pedir = (nome, ms = 50) => new Promise((ok) => setTimeout(ok, ms, nome))

async function pedidosDoCliente() {
  const cliente = await pedir('Léo')
  return pedir(`pedidos de ${cliente}`)
}

const [pedidos, sabores] = await Promise.all([
  pedidosDoCliente(),
  pedir('sabores'),
])
console.log(pedidos, '|', sabores)
```

O resultado:

```text saída
pedidos de Léo | sabores
```

Cada **corrente** de dependências vira uma função. As correntes andam lado a lado.

## Quem começa é a chamada

```js comeca.mjs
const pedir = (nome) => {
  console.log('começou', nome)
  return new Promise((ok) => setTimeout(ok, 10, nome))
}

const a = pedir('a')
const b = pedir('b')
console.log('os dois já estão andando')
console.log(await a, await b)
```

O resultado:

```text saída
começou a
começou b
os dois já estão andando
a b
```

| Pergunta | Se sim |
| --- | --- |
| B usa um valor que veio de A? | Sequência |
| B só pode existir se A deu certo (cobrar, depois enviar)? | Sequência |
| São independentes? | Ao mesmo tempo |
| São centenas? | Ao mesmo tempo, com limite |

> [!atencao] A cascata entre componentes
>
> O desperdício costuma se esconder em camadas: a página busca o cliente, e só então aparece o quadro que busca os pedidos, e dentro dele outro que busca as notas. Cada um está certo sozinho. Olhe a aba Rede do DevTools: uma **escadinha** de barras é o sinal.
