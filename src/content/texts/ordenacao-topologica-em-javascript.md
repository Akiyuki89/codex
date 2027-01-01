> [!definicao]
>
> A **ordenação topológica** põe os pontos de um grafo **dirigido** em uma fila em que cada um vem **depois de todos de que depende**. Só existe se o grafo **não tiver ciclos**.

> [!analogia] Vestir-se de manhã
>
> A meia vem antes do sapato. A calça, antes do sapato e do cinto. A camisa não depende de nada. Você começa pelo que **não precisa de mais nada**: meia, calça ou camisa. Cada peça vestida **libera** outras. Há várias ordens certas. E se alguém disser que o sapato vem antes da meia **e** a meia antes do sapato, ninguém sai de casa.

```animacao
vestir-se-de-manha-js
```

## O algoritmo de Kahn

```js ordem.js
export function ordenar(precisaDe) {
  const faltam = new Map()
  const libera = new Map()
  for (const [tarefa, requisitos] of Object.entries(precisaDe)) {
    faltam.set(tarefa, requisitos.length)
    for (const r of requisitos) {
      if (!libera.has(r)) libera.set(r, [])
      libera.get(r).push(tarefa)
    }
  }

  const prontas = [...faltam].filter(([, n]) => n === 0).map(([t]) => t)
  for (const t of prontas) {
    for (const seguinte of libera.get(t) ?? []) {
      faltam.set(seguinte, faltam.get(seguinte) - 1)
      if (faltam.get(seguinte) === 0) prontas.push(seguinte)
    }
  }
  if (prontas.length < faltam.size) {
    throw new Error('círculo entre: ' + [...faltam].filter(([, n]) => n > 0).map(([t]) => t).join(', '))
  }
  return prontas
}
```

```js sundae.js
import { ordenar } from './ordem.js'

const sundae = {
  servir: ['montar'],
  montar: ['bater sorvete', 'fazer calda', 'lavar taça'],
  'bater sorvete': ['comprar fruta'],
  'fazer calda': ['comprar fruta'],
  'lavar taça': [],
  'comprar fruta': [],
}
console.log(ordenar(sundae).join(' → '))

try {
  ordenar({ ovo: ['galinha'], galinha: ['ovo'], milho: [] })
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
lavar taça → comprar fruta → bater sorvete → fazer calda → montar → servir
círculo entre: ovo, galinha
```

Cada tarefa guarda **quantos requisitos faltam**. Quando o número chega a zero, ela está pronta e entra na fila.

| Fez | Faltam depois |
| --- | --- |
| lavar taça | montar: 2 |
| comprar fruta | bater: **0**, calda: **0** |
| bater sorvete | montar: 1 |
| fazer calda | montar: **0** |
| montar | servir: **0** |

No ovo e na galinha, nenhum chega a zero. Sobrou tarefa: é um **círculo**.

## O que dá para fazer ao mesmo tempo

Agrupe por rodadas em vez de uma fila só:

```js rodadas.js
function rodadas(precisaDe) {
  const resta = new Map(Object.entries(precisaDe))
  const feitas = new Set()
  const grupos = []
  while (resta.size) {
    const agora = [...resta].filter(([, r]) => r.every((x) => feitas.has(x))).map(([t]) => t)
    if (agora.length === 0) throw new Error('círculo')
    for (const t of agora) {
      feitas.add(t)
      resta.delete(t)
    }
    grupos.push(agora)
  }
  return grupos
}

console.log(rodadas({ servir: ['montar'], montar: ['sorvete', 'calda'], sorvete: ['fruta'], calda: ['fruta'], fruta: [] }))
```

O resultado:

```text saída
[ [ 'fruta' ], [ 'sorvete', 'calda' ], [ 'montar' ], [ 'servir' ] ]
```

Com duas pessoas, sorvete e calda saem juntos. Ferramentas de construção de projetos usam isso para aproveitar todos os núcleos do processador.

## Onde aparece

- O `npm` e os empacotadores, ao decidir que módulo vem antes.
- Planilhas: recalcular `A3` só depois de `A1` e `A2`.
- Pré-requisitos de disciplinas, etapas de uma publicação automática, migrações de banco.

O custo é O(V + E): cada tarefa e cada dependência são vistas uma vez. A versão com [busca em profundidade](/conceitos/busca-em-profundidade) também existe: anota-se cada tarefa **na volta** e inverte-se a lista.

> [!atencao] A direção da seta
>
> "A depende de B" e "A libera B" são o contrário uma da outra, e as duas se desenham com uma seta. Trocar uma pela outra dá a ordem **exatamente invertida**, sem erro nenhum. Escolha um nome que não deixe dúvida, como `precisaDe`.
