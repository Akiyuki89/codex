> [!definicao]
>
> Um **limite de concorrência** deixa apenas **N tarefas** em andamento. Quando uma termina, a próxima da fila começa.

> [!analogia] Os guichês do banco
>
> Cem pessoas chegam. Um guichê só: demora. Cem guichês: não há prédio que aguente. **Quatro guichês** e uma fila só: cada um, ao terminar, chama o próximo. Ninguém fica parado, e o prédio não cai.

```animacao
guiches-do-banco-js
```

## A receita

```js limite.mjs
async function emGrupos(itens, limite, tarefa) {
  const resultados = new Array(itens.length)
  let proximo = 0

  async function guiche() {
    while (proximo < itens.length) {
      const i = proximo++
      resultados[i] = await tarefa(itens[i], i)
    }
  }

  await Promise.all(Array.from({ length: limite }, guiche))
  return resultados
}

let agora = 0
let pico = 0
const baixar = async (n) => {
  pico = Math.max(pico, ++agora)
  await new Promise((ok) => setTimeout(ok, 10))
  agora--
  return n * 10
}

console.log(await emGrupos([1, 2, 3, 4, 5, 6, 7], 3, baixar))
console.log('no máximo ao mesmo tempo:', pico)
```

O resultado:

```text saída
[
  10, 20, 30, 40,
  50, 60, 70
]
no máximo ao mesmo tempo: 3
```

Os três guichês dividem a mesma variável `proximo`. Não há briga por ela: entre ler e somar, o JavaScript não troca de tarefa.

## Por que não dividir em lotes

Fazer de 3 em 3 com `Promise.all` funciona, mas cada lote espera **o seu mais lento**, com dois guichês parados:

```js lotes.mjs
const t = (ms) => new Promise((ok) => setTimeout(ok, ms))
const tempos = [90, 10, 10, 90, 10, 10]
const medir = async (f) => { const a = performance.now(); await f(); return performance.now() - a }

const lotes = await medir(async () => {
  for (let i = 0; i < 6; i += 3) await Promise.all(tempos.slice(i, i + 3).map(t))
})
const fila = await medir(async () => {
  let i = 0
  const guiche = async () => { while (i < 6) await t(tempos[i++]) }
  await Promise.all([guiche(), guiche(), guiche()])
})
console.log('a fila foi mais rápida?', fila < lotes)
```

O resultado:

```text saída
a fila foi mais rápida? true
```

## Quantos?

| Trabalho | Ponto de partida |
| --- | --- |
| Pedidos à API de outra empresa | O que a documentação dela permitir |
| Pedidos ao seu servidor | De 5 a 10 |
| Ler arquivos | De 10 a 50 |
| Cálculo pesado em workers | O número de núcleos do computador |

São pontos de partida: meça e ajuste. Em projetos, o pacote `p-limit` faz isso com poucas linhas.

> [!nao] E se uma tarefa falhar?
>
> Na receita acima, o primeiro erro derruba o conjunto, mas os outros guichês ainda terminam o que estavam fazendo. Para continuar apesar dos erros, pegue o erro **dentro** da tarefa e devolva algo como `{ erro }`.

> [!atencao] O limite é por processo
>
> Se o seu site tem dez servidores, cada um com limite 5, o fornecedor recebe cinquenta. Para um limite de verdade entre máquinas, a contagem precisa ficar fora delas, em um Redis, por exemplo.
