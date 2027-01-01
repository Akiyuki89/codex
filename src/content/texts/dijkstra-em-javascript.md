> [!definicao]
>
> O **algoritmo de Dijkstra** acha o caminho de **menor custo** de um ponto a todos os outros, quando cada ligação tem um **peso**: quilômetros, minutos, reais. Edsger Dijkstra o criou em 1956 e o publicou em 1959.

> [!analogia] A água descendo os canos
>
> Abra a torneira na sua casa e imagine canos de comprimentos diferentes saindo dela. A água avança em **todos ao mesmo tempo**. A primeira caixa a se encher é a mais **próxima**. Dali, a água segue pelos canos seguintes. Cada caixa se enche pela **primeira água que chega**, e essa veio, com certeza, pelo caminho mais curto.

```animacao
agua-nos-canos-js
```

## O código

```js dijkstra.js
export const mapa = {
  Casa: { Padaria: 4, Parque: 1 },
  Parque: { Padaria: 2, Escola: 7 },
  Padaria: { Escola: 3, Sorveteria: 8 },
  Escola: { Sorveteria: 2 },
  Sorveteria: {},
}

export function dijkstra(grafo, inicio) {
  const custo = { [inicio]: 0 }
  const veioDe = {}
  const fechados = new Set()

  while (true) {
    const [atual] = Object.keys(custo)
      .filter((p) => !fechados.has(p))
      .sort((a, b) => custo[a] - custo[b])
    if (!atual) return { custo, veioDe }
    fechados.add(atual)
    console.log(`fecha ${atual} (${custo[atual]})`)

    for (const [vizinho, peso] of Object.entries(grafo[atual])) {
      const novo = custo[atual] + peso
      if (novo < (custo[vizinho] ?? Infinity)) {
        console.log(`   ${vizinho}: ${custo[vizinho] ?? '?'} → ${novo}`)
        custo[vizinho] = novo
        veioDe[vizinho] = atual
      }
    }
  }
}
```

```js rota.js
import { mapa, dijkstra } from './dijkstra.js'

const { custo, veioDe } = dijkstra(mapa, 'Casa')
const rota = []
for (let p = 'Sorveteria'; p; p = veioDe[p]) rota.unshift(p)
console.log(rota.join(' → '), '=', custo.Sorveteria)
```

O resultado:

```text saída
fecha Casa (0)
   Padaria: ? → 4
   Parque: ? → 1
fecha Parque (1)
   Padaria: 4 → 3
   Escola: ? → 8
fecha Padaria (3)
   Escola: 8 → 6
   Sorveteria: ? → 11
fecha Escola (6)
   Sorveteria: 11 → 8
fecha Sorveteria (8)
Casa → Parque → Padaria → Escola → Sorveteria = 8
```

Acompanhe a Padaria. Direto de casa custa 4. Ao fechar o Parque, descobriu-se que **por ele** custa 1 + 2 = 3, e o número baixou. Essa melhora se chama **relaxar** a ligação.

O caminho final tem **mais paradas** e custa menos. A [busca em largura](/conceitos/busca-em-largura), que só conta paradas, escolheria Casa, Padaria, Sorveteria, com custo 12.

## Por que fechar é definitivo

Ao fechar o Parque com 1, podemos garantir que não há caminho melhor até ele? Sim: qualquer outro passaria antes por um ponto **mais distante**, e dali em diante só **soma**. É um raciocínio [guloso](/conceitos/algoritmos-gulosos) que dá certo, contanto que nenhum peso seja negativo.

## Trocar o sort por uma fila de prioridade

A cada volta, o nosso código ordena os pontos abertos para achar o mais próximo. Com um mapa de verdade, usa-se um [heap](/conceitos/inserir-e-remover-do-heap):

**Com fila de prioridade**

```fluxo
Tira o mais próximo | O(log V)
Já foi fechado? | ignora e tira outro
Relaxa os vizinhos | cada melhora entra na fila de novo
Repete | até a fila esvaziar, ou até fechar o destino
```

| | Tempo |
| --- | --- |
| Procurando o menor em uma lista | O(V²) |
| Com heap | O((V + E) log V) |

Em um mapa com um milhão de esquinas, é a diferença entre segundos e horas.

## Qual algoritmo de caminho?

| Situação | Use |
| --- | --- |
| Todas as ligações custam igual | [Busca em largura](/conceitos/busca-em-largura) |
| Pesos positivos | Dijkstra |
| Pesos positivos, um destino e um palpite da direção | [A*](/conceitos/a-estrela) |
| Algum peso negativo | [Bellman-Ford](/conceitos/bellman-ford-e-floyd-warshall) |

Aplicativos de mapa partem dessas ideias e preparam atalhos com antecedência, porque o planeta inteiro tem ligações demais para calcular na hora.

> [!atencao] Um desconto estraga tudo
>
> Um trecho com peso **negativo**, como um pedágio que devolve dinheiro, quebra a garantia: um ponto já fechado poderia melhorar depois. O Dijkstra não percebe e devolve um caminho errado, sem aviso.
