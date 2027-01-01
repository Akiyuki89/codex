> [!definicao]
>
> Uma **condição de corrida** acontece quando o resultado depende de **qual resposta chega primeiro**. Na tela, o caso clássico é a busca: a pessoa digita rápido, e uma resposta **antiga e lenta** apaga a nova.

> [!analogia] Duas cartas
>
> Você manda a carta "quero ir à praia". No dia seguinte, outra: "mudei, quero a montanha". A segunda chega **antes**. Dias depois chega a primeira, e compram passagem para a praia. Solução: **rasgar a primeira**, ou numerar as cartas e só obedecer à **de número maior**.

```animacao
duas-cartas-js
```

## O defeito

```js defeito.mjs
const demora = { c: 30, co: 10 }
const buscar = (texto) =>
  new Promise((ok) => setTimeout(ok, demora[texto], `resultados de "${texto}"`))

let tela = ''
async function digitar(texto) {
  tela = await buscar(texto)
}

const p1 = digitar('c')
const p2 = digitar('co')
await Promise.all([p1, p2])

console.log('a pessoa digitou "co" e vê', tela)
```

O resultado:

```text saída
a pessoa digitou "co" e vê resultados de "c"
```

## Conserto 1: só vale a mais nova

```js numerar.mjs
const demora = { c: 30, co: 10 }
const buscar = (texto) => new Promise((ok) => setTimeout(ok, demora[texto], `resultados de "${texto}"`))

let tela = ''
let ultima = 0

async function digitar(texto) {
  const minha = ++ultima
  const resposta = await buscar(texto)
  if (minha !== ultima) return   // já pediram outra coisa
  tela = resposta
}

await Promise.all([digitar('c'), digitar('co')])
console.log(tela)
```

O resultado:

```text saída
resultados de "co"
```

## Conserto 2: cancelar a anterior

Melhor ainda: não deixe o pedido velho gastar rede.

```js
let controle

async function digitar(texto) {
  controle?.abort()
  controle = new AbortController()

  try {
    const r = await fetch(`/busca?q=${encodeURIComponent(texto)}`, { signal: controle.signal })
    mostrar(await r.json())
  } catch (erro) {
    if (erro.name !== 'AbortError') throw erro
  }
}
```

## Não é só na busca

| Onde | O que acontece |
| --- | --- |
| Trocar de aba rápido | O conteúdo da aba anterior aparece na nova |
| Clicar duas vezes em Pagar | Dois pagamentos |
| Ler saldo, calcular, gravar | Alguém mudou o saldo no meio |
| Sair da página | A resposta tenta mexer em algo que já não existe |

No segundo, desabilite o botão **e** mande um identificador único do pedido, para o servidor recusar a repetição.

> [!nao] Mas o JavaScript não faz uma coisa de cada vez?
>
> Faz. A corrida não está no seu código: está **entre** um `await` e outro. Enquanto você espera, outra parte do programa roda e muda as coisas. Depois de todo `await`, o mundo pode ser outro.

> [!atencao] No seu computador, nunca acontece
>
> Com o servidor ao lado, as respostas voltam em ordem. Para ver o defeito, ligue a rede lenta no DevTools, ou ponha um atraso sorteado no servidor de testes.
