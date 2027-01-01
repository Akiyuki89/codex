> [!definicao]
>
> Em uma **fila de prioridade**, cada item entra com um número que diz quão **urgente** ele é. Quem sai é sempre o **mais urgente** dos que estão lá, não importa quando chegou.

> [!analogia] O pronto-socorro
>
> No pronto-socorro não se atende por ordem de chegada. Alguém com dor no dedo espera, e quem chega com falta de ar **passa na frente**. Uma enfermeira dá uma **pulseira colorida** a cada um. Quando um médico fica livre, chama a pulseira mais grave. Entre duas iguais, aí sim, vale quem chegou antes.

```animacao
pronto-socorro-js
```

## O jeito mais curto

```js ordenada.js
const fila = []

function entrar(nome, urgencia) {
  fila.push({ nome, urgencia })
  fila.sort((a, b) => a.urgencia - b.urgencia)
}
const sair = () => fila.shift()?.nome

entrar('dor no dedo', 5)
entrar('falta de ar', 1)
entrar('febre', 3)
entrar('corte fundo', 3)

console.log(sair(), '|', sair())
entrar('desmaio', 1)
console.log(sair(), '|', sair(), '|', sair(), '|', sair())
```

O resultado:

```text saída
falta de ar | febre
desmaio | corte fundo | dor no dedo | undefined
```

Aqui, número **menor** quer dizer mais urgente. O `desmaio` entrou por último e passou na frente do `corte fundo`, que já esperava. Como o `sort` é estável, `febre` e `corte fundo`, empatados, saíram na ordem de chegada.

Para vinte pacientes, está ótimo. Para cem mil tarefas, arrumar a lista inteira a cada chegada pesa.

## Três maneiras de guardar

| | Inserir | Tirar o mais urgente |
| --- | --- | --- |
| Lista sem ordem, e procurar na saída | O(1) | O(n) |
| Lista sempre em ordem | O(n) | O(1), se sair do fim |
| [Heap binário](/conceitos/heap-binario) | O(log n) | O(log n) |

O heap faz um acordo: mantém a lista **meio arrumada**, só o bastante para saber quem é o primeiro. Com um milhão de itens, cada operação dá uns vinte passos.

## Poucos níveis? Várias filas

Se as prioridades são só três ou quatro, uma fila comum para cada uma resolve, e a ordem de chegada vem de graça:

```js niveis.js
const filas = { urgente: [], normal: [], baixa: [] }
const entrar = (nivel, tarefa) => filas[nivel].push(tarefa)
const sair = () => (filas.urgente.length ? filas.urgente : filas.normal.length ? filas.normal : filas.baixa).shift()

entrar('baixa', 'limpar o depósito')
entrar('normal', 'repor casquinhas')
entrar('urgente', 'freezer parou')
entrar('normal', 'lavar colheres')

console.log(sair(), '|', sair(), '|', sair(), '|', sair(), '|', sair())
```

O resultado:

```text saída
freezer parou | repor casquinhas | lavar colheres | limpar o depósito | undefined
```

## Onde ela aparece

- O sistema operacional escolhendo qual programa roda agora.
- O navegador, que atende um clique antes de um trabalho de fundo.
- [Dijkstra](/conceitos/dijkstra-em-javascript), que visita sempre o lugar mais próximo.
- Temporizadores: o "mais urgente" é o que vence primeiro.

```ramos
Como guardar as prioridades?
Poucas dezenas de itens -> lista e sort
Três ou quatro níveis fixos -> uma fila por nível
Muitos itens e prioridades variadas -> heap
```

> [!atencao] Quem espera para sempre
>
> Se não param de chegar casos urgentes, o "limpar o depósito" **nunca** é feito. Chama-se inanição. A saída comum é envelhecer a prioridade: a cada hora de espera, o item sobe um nível.
