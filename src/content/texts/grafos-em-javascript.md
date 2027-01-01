> [!definicao]
>
> Um **grafo** é um conjunto de **pontos** e de **ligações** entre eles. O ponto se chama **vértice** (ou nó), e a ligação, **aresta**. Com isso se descrevem ruas, amizades, voos, páginas com links e tarefas que dependem umas das outras.

> [!analogia] O mapa do metrô
>
> No mapa do metrô, cada estação é um **ponto** e cada trilho, uma **linha** entre dois pontos. Não importa a forma exata da curva nem o tamanho da estação. Só importa: **quem está ligado a quem**. Com isso já se responde "dá para ir daqui até lá?" e "quantas paradas?". Escreva os minutos em cada trilho, e responde também "qual o mais rápido?".

```animacao
mapa-do-metro-js
```

## Em JavaScript

O jeito mais comum é um `Map` de cada ponto para os seus vizinhos:

```js metro.js
export const metro = new Map([
  ['Centro', ['Praia', 'Mercado', 'Escola']],
  ['Praia', ['Centro', 'Farol']],
  ['Mercado', ['Centro', 'Escola']],
  ['Escola', ['Centro', 'Mercado']],
  ['Farol', ['Praia']],
  ['Ilha', []],
])
```

```js perguntas.js
import { metro } from './metro.js'

console.log('estações:', metro.size)
console.log('trilhos:', [...metro.values()].flat().length / 2)
console.log('Praia e Farol são vizinhas?', metro.get('Praia').includes('Farol'))

const [nome, ligacoes] = [...metro].reduce((a, b) => (b[1].length > a[1].length ? b : a))
console.log('mais ligada:', nome, 'com', ligacoes.length)
console.log('isoladas:', [...metro].filter(([, v]) => v.length === 0).map(([n]) => n))
```

O resultado:

```text saída
estações: 6
trilhos: 5
Praia e Farol são vizinhas? true
mais ligada: Centro com 3
isoladas: [ 'Ilha' ]
```

Cada trilho foi escrito **duas vezes**, uma em cada estação, e por isso a divisão por dois. E veja a Ilha: um grafo pode ter partes sem ligação nenhuma.

## Os tipos

| Característica | Quer dizer | Exemplo |
| --- | --- | --- |
| Sem direção | A ligação vale nos dois sentidos | Amizade, trilho |
| Dirigido | Vale em um sentido só | Seguir alguém, link, rua de mão única |
| Com peso | Cada ligação tem um número | Distância, preço, tempo |
| Com ciclo | Dá para sair e voltar ao mesmo ponto | Centro, Mercado, Escola, Centro |
| Conexo | De qualquer ponto se chega a qualquer outro | O metrô, **sem** a Ilha |

## Árvore ou grafo?

| | Árvore | Grafo |
| --- | --- | --- |
| Começo | Uma raiz | Nenhum ponto especial |
| Caminhos entre dois pontos | Exatamente um | Nenhum, um ou vários |
| Voltas | Não | Pode ter |
| Ao percorrer | Não há risco de repetir | **Marque os visitados** |

A última linha é a mais importante para o código. Em um grafo com voltas, quem não anota por onde passou anda em círculos para sempre.

## Que pergunta você tem?

```ramos
O que quero descobrir?
O caminho com menos paradas -> busca em largura
Se existe caminho, ou explorar tudo -> busca em profundidade
O caminho mais barato ou mais rápido -> Dijkstra
Em que ordem fazer tarefas que dependem umas das outras -> ordenação topológica
Ligar todos gastando o mínimo -> árvore geradora mínima
Se dois pontos estão no mesmo grupo -> Union-Find
```

Cada uma tem o seu artigo a seguir. Para o lado matemático, com provas e exercícios, há [o que é um grafo](/conceitos/o-que-e-um-grafo) na trilha de Matemática.

> [!atencao] Ligação só de ida, por esquecimento
>
> Em um grafo sem direção, acrescentar `a → b` e esquecer `b → a` cria uma rua que só existe de um lado. Os algoritmos não reclamam: dão uma resposta errada. Escreva **uma função** `ligar(a, b)` que faz as duas, e use só ela.
