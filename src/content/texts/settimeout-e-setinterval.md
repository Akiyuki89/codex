> [!definicao]
>
> **`setTimeout(f, ms)`** agenda uma função para **daqui a** tantos milésimos de segundo. **`setInterval(f, ms)`** repete **a cada** tantos. Os dois devolvem um identificador que serve para **cancelar**.

> [!analogia] O despertador
>
> `setTimeout` é o despertador de amanhã: toca **uma vez**. `setInterval` é o sino da igreja, de hora em hora, **até alguém parar**. E nenhum dos dois arranca você do banho: toca, e você atende **quando puder**.

```animacao
despertador-e-sino-js
```

## Os dois

```js dois.js
setTimeout(() => console.log('uma vez'), 50)

let vezes = 0
const sino = setInterval(() => {
  vezes++
  console.log('blém', vezes)
  if (vezes === 3) clearInterval(sino)
}, 20)

const cancelado = setTimeout(() => console.log('nunca apareço'), 30)
clearTimeout(cancelado)
```

O resultado:

```text saída
blém 1
blém 2
uma vez
blém 3
```

## Esperar com await

```js esperar.js
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))

console.log('vou esperar')
await esperar(100)
console.log('pronto')
```

```text saída
vou esperar
pronto
```

É a receita de "sleep" em JavaScript. No Node.js, ela já vem pronta: `import { setTimeout as esperar } from 'node:timers/promises'`.

## O relógio que atrasa

Cada volta de um `setInterval` pode atrasar um pouquinho, e os atrasos **se somam**. Contar voltas dá errado:

```js contagem.js
function contagem(segundos, mostrar) {
  const fim = Date.now() + segundos * 1000
  const id = setInterval(() => {
    const faltam = Math.max(0, Math.ceil((fim - Date.now()) / 1000))
    mostrar(faltam)
    if (faltam === 0) clearInterval(id)
  }, 250)
}

const vistos = new Set()
contagem(1, (n) => {
  vistos.add(n)
  if (n === 0) console.log([...vistos])
})
```

O resultado:

```text saída
[ 1, 0 ]
```

Aqui a verdade é a **hora**, e o intervalo só atualiza a tela. Funciona até se a aba dormir por um minuto.

## Trabalho que pode demorar

Se a função demora mais do que o intervalo, as voltas se atropelam. Só marque a próxima **depois** de terminar:

```js
async function vigiar() {
  await buscarNovidades()
  setTimeout(vigiar, 5000)
}
```

| Preciso de | Use |
| --- | --- |
| Uma vez, depois de um tempo | `setTimeout` |
| Repetir, trabalho curto | `setInterval` |
| Repetir, trabalho que espera a rede | `setTimeout` que se chama de novo |
| Animação | `requestAnimationFrame` |
| "Logo depois deste código" | `queueMicrotask` |

Com `queueMicrotask(f)`, a função roda assim que o código atual termina, antes de qualquer `setTimeout` e antes de a tela ser pintada.

> [!atencao] Em aba escondida, tudo fica lento
>
> O navegador segura os relógios de abas que ninguém vê, para poupar bateria: um por segundo, ou até um por minuto. E lembre de **cancelar** quando a tela fechar, ou o sino continua tocando em uma casa vazia.
