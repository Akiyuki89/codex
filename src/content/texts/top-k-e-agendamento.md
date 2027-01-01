> [!definicao]
>
> **Top K** é achar os **K maiores** (ou mais vendidos, ou mais recentes) de um conjunto enorme. **Agendar** é saber sempre **qual a próxima** coisa a fazer. Nos dois casos interessa só uma ponta da lista, e é aí que o [heap](/conceitos/heap-binario) economiza.

> [!analogia] O pódio do campeonato
>
> No pódio cabem **três**. Passam mil atletas. Ninguém guarda as mil notas: cada um que termina só precisa vencer o **terceiro colocado**. Perdeu dele? Vai para casa. Ganhou? Entra no pódio, e o terceiro sai. O "pior do pódio" é a única comparação que importa, e por isso ele fica no topo do heap.

```animacao
podio-de-tres-js
```

## Os K maiores

```js heap.js
export class Heap {
  #l = []
  constructor(comparar = (a, b) => a - b) {
    this.comparar = comparar
  }
  get tamanho() { return this.#l.length }
  get topo() { return this.#l[0] }
  get lista() { return [...this.#l] }

  inserir(x) {
    let i = this.#l.push(x) - 1
    for (let p; i > 0 && this.comparar(x, this.#l[(p = (i - 1) >> 1)]) < 0; i = p) this.#l[i] = this.#l[p]
    this.#l[i] = x
  }
  tirar() {
    const primeiro = this.#l[0]
    const x = this.#l.pop()
    if (this.#l.length === 0) return primeiro
    let i = 0
    for (;;) {
      let f = 2 * i + 1
      if (f + 1 < this.#l.length && this.comparar(this.#l[f + 1], this.#l[f]) < 0) f++
      if (f >= this.#l.length || this.comparar(x, this.#l[f]) <= 0) break
      this.#l[i] = this.#l[f]
      i = f
    }
    this.#l[i] = x
    return primeiro
  }
}
```

```js topk.js
import { Heap } from './heap.js'

function maiores(itens, k) {
  const podio = new Heap()
  for (const x of itens) {
    if (podio.tamanho < k) podio.inserir(x)
    else if (x > podio.topo) {
      podio.tirar()
      podio.inserir(x)
    }
    console.log(String(x).padStart(2), '→ pódio:', podio.lista.join(' '))
  }
  return podio.lista.sort((a, b) => b - a)
}

console.log(maiores([40, 12, 70, 33, 9, 85, 50], 3))
```

O resultado:

```text saída
40 → pódio: 40
12 → pódio: 12 40
70 → pódio: 12 40 70
33 → pódio: 33 70 40
 9 → pódio: 33 70 40
85 → pódio: 40 70 85
50 → pódio: 50 85 70
[ 85, 70, 50 ]
```

Esta classe é a mesma do artigo [anterior](/conceitos/inserir-e-remover-do-heap), escrita de modo mais curto: em vez de trocar, ela **empurra** e grava o item uma vez só.

Para os **maiores**, usa-se um heap com o **menor** no topo. Parece ao contrário, e é o segredo: quem está no topo é o próximo a ser expulso.

| | Tempo | Memória |
| --- | --- | --- |
| Ordenar tudo e cortar | O(n log n) | Todos os itens |
| Heap de K | O(n log k) | Só K itens |
| [Quickselect](/conceitos/quickselect) | O(n) em média | Todos os itens |

O heap de K funciona mesmo que os dados **não parem de chegar**: a qualquer momento, o pódio está pronto.

## Um agendador

```js agenda.js
import { Heap } from './heap.js'

const agenda = new Heap((a, b) => a.hora - b.hora)
const marcar = (hora, nome, repete) => agenda.inserir({ hora, nome, repete })

marcar(10, 'abrir a loja')
marcar(18, 'fechar a loja')
marcar(11, 'conferir o freezer', 3)
marcar(12, 'receber as frutas')

while (agenda.tamanho) {
  const t = agenda.tirar()
  console.log(`${t.hora}h ${t.nome}`)
  if (t.repete && t.hora + t.repete < 18) marcar(t.hora + t.repete, t.nome, t.repete)
}
```

O resultado:

```text saída
10h abrir a loja
11h conferir o freezer
12h receber as frutas
14h conferir o freezer
17h conferir o freezer
18h fechar a loja
```

As tarefas entraram fora de ordem e saíram na ordem do relógio. As que se repetem, ao sair, **marcam a próxima**. Em um programa de verdade, um único `setTimeout` espera pela hora do topo: não é preciso um temporizador por tarefa.

## Juntar várias listas em ordem

Outro clássico: dez arquivos de registros, cada um em ordem, para virar um só. Põe-se no heap a **primeira linha** de cada um. Sai a menor, e entra a seguinte **do mesmo arquivo**. A memória guarda dez linhas, e não dez arquivos.

> [!atencao] K grande demais
>
> Se você quer os 900 mil maiores de um milhão, o heap não ajuda: `log k` é quase igual a `log n`. Ordene de uma vez. E para trinta itens, `toSorted().slice(0, 3)` é a resposta certa.
