> [!definicao]
>
> Uma **fila** (*queue*) é uma coleção em que se **entra por um lado e se sai pelo outro**. A regra tem sigla: **FIFO**, *first in, first out*, "o primeiro a entrar é o primeiro a sair".

> [!analogia] A fila do balcão
>
> Chega o Léo, depois a Ana, depois o Rui. O Léo é atendido primeiro, porque **chegou primeiro**. Quem chega vai para o **fim**. Ninguém sai do meio, e ninguém fura. Se vierem trinta pessoas de uma vez, a Bia não precisa atender trinta ao mesmo tempo: a fila **segura** as outras, na ordem certa.

```animacao
fila-do-balcao-fifo-js
```

## As operações

```js fila.js
const fila = []

fila.push('Léo')
fila.push('Ana')
fila.push('Rui')
console.log(fila, '| próximo:', fila[0])

console.log('atendido:', fila.shift())
fila.push('Eva')
console.log('atendida:', fila.shift())
console.log(fila, '| tamanho:', fila.length)
```

O resultado:

```text saída
[ 'Léo', 'Ana', 'Rui' ] | próximo: Léo
atendido: Léo
atendida: Ana
[ 'Rui', 'Eva' ] | tamanho: 2
```

| Operação | Nome em inglês | Com array |
| --- | --- | --- |
| Entrar no fim | *enqueue* | `push(x)` |
| Sair do começo | *dequeue* | `shift()` |
| Ver quem é o próximo | *peek* | `fila[0]` |
| Está vazia? | *isEmpty* | `fila.length === 0` |

Só isso. Uma fila **proíbe** de propósito: não há "pegar o do meio". Quem lê o código sabe que a ordem foi respeitada.

## Uma fila processando tarefas

Os pedidos chegam mais depressa do que o preparo. A fila absorve a diferença:

```js preparo.mjs
const esperar = (ms) => new Promise((r) => setTimeout(r, ms))
const fila = []
let trabalhando = false

async function trabalhar() {
  if (trabalhando) return
  trabalhando = true
  while (fila.length) {
    const pedido = fila.shift()
    console.log(`preparando ${pedido} (esperando: ${fila.length})`)
    await esperar(20)
  }
  trabalhando = false
  console.log('fila vazia')
}

function pedir(pedido) {
  fila.push(pedido)
  trabalhar()
}

for (const p of ['uva', 'coco', 'menta']) pedir(p)
```

O resultado:

```text saída
preparando uva (esperando: 0)
preparando coco (esperando: 1)
preparando menta (esperando: 0)
fila vazia
```

Quem chama `pedir` não espera. E a variável `trabalhando` garante **um** preparo por vez.

## Onde há filas

- O navegador guarda em fila os cliques, os temporizadores e as respostas da rede, e o [event loop](/conceitos/event-loop) os atende um a um.
- A impressora, o envio de e-mails, o vídeo que está sendo convertido.
- A [busca em largura](/conceitos/busca-em-largura), que visita primeiro o que está mais perto.

| | Fila | [Pilha](/conceitos/o-que-e-uma-pilha) |
| --- | --- | --- |
| Sai primeiro | O mais antigo | O mais novo |
| Sigla | FIFO | LIFO |
| Imagem | Fila do banco | Pilha de pratos |

```ramos
Que estrutura usar?
Importa a ordem de chegada -> fila
O último é que interessa agora -> pilha
Uns são mais urgentes que outros -> fila de prioridade
```

> [!nao] shift é O(n)
>
> Ao tirar o primeiro, os outros andam uma casa. Até alguns milhares, você não vai notar. Acima disso, veja como [implementar uma fila eficiente](/conceitos/implementar-uma-fila-eficiente).

> [!atencao] Fila que só cresce
>
> Se chegam dez por segundo e saem oito, a fila aumenta **para sempre** e acaba com a memória. Uma fila absorve **picos**, e não falta de capacidade. Defina um limite e decida o que fazer quando ele for atingido.
