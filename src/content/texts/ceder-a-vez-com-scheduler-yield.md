> [!definicao]
>
> Um trabalho de mais de **50 milésimos** seguidos é uma **tarefa longa**: enquanto ele roda, nenhum clique é atendido. **Ceder a vez** é parar por um instante, deixar o navegador trabalhar e continuar.

> [!analogia] A fila do cartório
>
> Chega alguém com **duzentos documentos**. Se o atendente fizer todos de uma vez, a fila espera uma hora. Se ele carimbar dez, olhar para a fila, atender quem só quer **uma informação**, e voltar aos documentos, todos saem satisfeitos, e a pilha acaba quase na mesma hora.

```animacao
fila-do-cartorio-js
```

## Medir o clique no meio do trabalho

```html fatias.html
<button>Uma informação</button>
<script>
  const ocupado = (ms) => { const fim = performance.now() + ms; while (performance.now() < fim); }

  async function deUmaVez() {
    for (let i = 0; i < 40; i++) ocupado(10)
  }

  async function emFatias() {
    let inicio = performance.now()
    for (let i = 0; i < 40; i++) {
      ocupado(10)
      if (performance.now() - inicio > 30) {
        await scheduler.yield()            // respira
        inicio = performance.now()
      }
    }
  }

  document.querySelector('button').addEventListener('click', (e) => {
    const esperou = performance.now() - e.timeStamp
    console.log(esperou > 150 ? 'o clique esperou mais de 150 ms' : 'o clique foi atendido logo')
  })
</script>
```

```text um clique no meio do trabalho
deUmaVez:
o clique esperou mais de 150 ms
emFatias:
o clique foi atendido logo
```

O total de trabalho é o mesmo. A diferença é quem espera.

## Responder primeiro

O melhor conserto para um clique lento é **mostrar que ouviu** antes de trabalhar:

```js
botao.addEventListener('click', async () => {
  botao.textContent = 'Calculando…'
  await scheduler.yield()          // deixa a tela pintar
  calcularTudo()
})
```

## As ferramentas

| | Volta quando | Use para |
| --- | --- | --- |
| `await scheduler.yield()` | Logo, na frente de outras tarefas | Dividir algo que a pessoa espera |
| `scheduler.postTask(f, { priority })` | Conforme a prioridade | Organizar vários trabalhos |
| `requestIdleCallback(f)` | Quando sobrar tempo | Estatísticas, preparar o que talvez use |
| `setTimeout(f, 0)` | No fim da fila | Onde os outros não existem |

Nem todo navegador tem `scheduler.yield` e `requestIdleCallback`. Um plano B:

```js
const ceder = () => globalThis.scheduler?.yield?.() ?? new Promise((ok) => setTimeout(ok))
```

> [!atencao] await sozinho não cede
>
> `await Promise.resolve()` continua na fila de **microtarefas**, que passa na frente de tudo: nada é pintado e nenhum clique é atendido. É preciso uma **tarefa** nova.
