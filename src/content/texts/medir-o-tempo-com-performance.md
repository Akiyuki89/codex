> [!definicao]
>
> **`performance.now()`** é um cronômetro: milésimos desde que a página abriu, com casas decimais. **`performance.mark`** põe um marco no tempo, e **`performance.measure`** mede entre dois marcos.

> [!analogia] O cronômetro e o relógio da parede
>
> Para medir uma corrida, ninguém usa o relógio da parede: alguém pode **acertar a hora** no meio. O `Date.now()` é o da parede. O `performance.now()` é o cronômetro na mão do juiz.

```animacao
cronometro-do-juiz-js
```

## Do jeito direto

```js direto.js
const t = performance.now()
let soma = 0
for (let i = 0; i < 5_000_000; i++) soma += i
const levou = performance.now() - t

console.log('levou entre 0 e 200 ms?', levou > 0 && levou < 200)
console.log('tem casas decimais?', levou !== Math.trunc(levou))
```

O resultado:

```text saída
levou entre 0 e 200 ms? true
tem casas decimais? true
```

## Com marcos

```js marcos.js
import { PerformanceObserver, performance } from 'node:perf_hooks'

new PerformanceObserver((lista) => {
  for (const m of lista.getEntries()) {
    console.log(m.name, m.detail, m.duration >= 29 ? 'uns 30 ms' : m.duration)
  }
}).observe({ type: 'measure' })

performance.mark('comecei')
await new Promise((ok) => setTimeout(ok, 30))
performance.measure('carregar cardápio', { start: 'comecei', detail: { sabores: 12 } })
await new Promise((ok) => setTimeout(ok, 5))
```

```text saída
carregar cardápio { sabores: 12 } uns 30 ms
```

No navegador, essas medidas aparecem como barras na faixa *Timings* da gravação, lado a lado com o que o navegador estava fazendo.

## Medir várias vezes

Uma medida só não diz nada: o computador estava ocupado? O motor ainda não tinha otimizado?

```js mediana.js
function medir(f, vezes = 50) {
  for (let i = 0; i < 20; i++) f()          // aquecimento, jogado fora
  const tempos = Array.from({ length: vezes }, () => {
    const t = performance.now()
    f()
    return performance.now() - t
  }).sort((a, b) => a - b)
  return { mediana: tempos[vezes >> 1], pior: tempos.at(-1) }
}

const lista = Array.from({ length: 20_000 }, (_, i) => i)
const conjunto = new Set(lista)
const naLista = medir(() => { for (let i = 0; i < 100; i++) lista.includes(19_999 - i) })
const noSet = medir(() => { for (let i = 0; i < 100; i++) conjunto.has(19_999 - i) })

console.log('Set ao menos 10x mais rápido?', naLista.mediana > noSet.mediana * 10)
```

O resultado:

```text saída
Set ao menos 10x mais rápido? true
```

A **mediana** ignora os soluços. A média se deixa levar por um único valor ruim.

## Com que ferramenta

| Quero | Use |
| --- | --- |
| Uma olhada rápida | `console.time` |
| Ver dentro do painel | `mark` e `measure` |
| Comparar duas funções | `vitest bench`, `mitata`, `tinybench` |
| Tempo de um programa inteiro | `hyperfine` |
| Nas máquinas das pessoas | `PerformanceObserver` e envio |

> [!nao] Por que os números vêm arredondados no navegador?
>
> De propósito. Cronômetros muito precisos ajudavam ataques que espionam a memória. Os navegadores reduziram a precisão, e mais ainda em páginas sem isolamento.

> [!atencao] O teste que não testa
>
> Se o resultado não é usado, o motor pode **apagar** a conta. Guarde-o em algum lugar. E uma função 30% mais rápida, que roda uma vez por clique, não muda nada para ninguém.
