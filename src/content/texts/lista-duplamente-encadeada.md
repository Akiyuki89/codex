> [!definicao]
>
> Na **lista duplamente encadeada**, cada nó tem **duas** setas: para o **próximo** e para o **anterior**. Assim, um nó pode ser retirado conhecendo só ele mesmo, e a lista pode ser percorrida nos dois sentidos.

> [!analogia] De mãos dadas na roda
>
> As crianças fazem uma corrente, cada uma de **mãos dadas** com a da esquerda e a da direita. Se a Ana precisa sair, ela junta a mão do vizinho de um lado com a do outro **e vai embora**. Não é preciso percorrer a corrente desde o começo para descobrir quem segurava a mão dela: ela **sabe**.

```animacao
de-maos-dadas-js
```

## O código

```js dupla.js
export class ListaDupla {
  #inicio = {}
  #fim = {}

  constructor() {
    this.#inicio.proximo = this.#fim
    this.#fim.anterior = this.#inicio
  }

  #entre(anterior, valor, proximo) {
    const no = { valor, anterior, proximo }
    anterior.proximo = no
    proximo.anterior = no
    return no
  }

  porNoComeco = (valor) => this.#entre(this.#inicio, valor, this.#inicio.proximo)
  porNoFim = (valor) => this.#entre(this.#fim.anterior, valor, this.#fim)

  remover(no) {
    no.anterior.proximo = no.proximo
    no.proximo.anterior = no.anterior
    return no.valor
  }

  *paraFrente() {
    for (let n = this.#inicio.proximo; n !== this.#fim; n = n.proximo) yield n.valor
  }
  *paraTras() {
    for (let n = this.#fim.anterior; n !== this.#inicio; n = n.anterior) yield n.valor
  }
}
```

Há dois nós falsos, um em cada ponta. Com eles, todo nó de verdade tem **sempre** um vizinho de cada lado, e `remover` não precisa de nenhum `if`.

## Usar

```js roda.js
import { ListaDupla } from './dupla.js'

const roda = new ListaDupla()
roda.porNoFim('Léo')
const ana = roda.porNoFim('Ana')
roda.porNoFim('Rui')
roda.porNoComeco('Bia')

console.log([...roda.paraFrente()].join(' ⇄ '))
console.log('saiu', roda.remover(ana))
console.log([...roda.paraFrente()].join(' ⇄ '))
console.log('de trás para frente:', [...roda.paraTras()].join(' ⇄ '))
```

O resultado:

```text saída
Bia ⇄ Léo ⇄ Ana ⇄ Rui
saiu Ana
Bia ⇄ Léo ⇄ Rui
de trás para frente: Rui ⇄ Léo ⇄ Bia
```

Os métodos de pôr **devolvem o nó**. Quem o guarda pode removê-lo depois em O(1), sem procurar. É o que torna esta estrutura útil.

## As duas setas do remover

```text
antes:     Léo ⇄ Ana ⇄ Rui

Léo.proximo  = Rui       a mão direita do Léo
Rui.anterior = Léo       a mão esquerda do Rui

depois:    Léo ⇄ Rui
```

Mudou uma e esqueceu a outra? A lista fica certa em um sentido e errada no outro, e o defeito aparece longe dali.

| | Simples | Dupla |
| --- | --- | --- |
| Setas por nó | 1 | 2 |
| Remover com o nó na mão | O(n): falta o anterior | O(1) |
| Andar para trás | Não | Sim |
| Tirar do fim | O(n) | O(1) |
| Mais chances de errar | Menos | Mais |

## Onde aparece

- **Tocadores de música:** "anterior" e "próxima", e tirar uma faixa do meio.
- **[LRU Cache](/conceitos/lru-cache):** o item usado vai para a frente da fila.
- **A árvore do HTML:** `previousSibling` e `nextSibling` são estas duas setas. E `elemento.remove()` funciona sem você dizer de onde.

```js dom.js
const filhos = ['li 1', 'li 2', 'li 3'].map((nome) => ({ nome }))
filhos.forEach((f, i) => {
  f.previousSibling = filhos[i - 1] ?? null
  f.nextSibling = filhos[i + 1] ?? null
})
console.log(filhos[1].previousSibling.nome, '|', filhos[1].nextSibling.nome, '|', filhos[2].nextSibling)
```

O resultado:

```text saída
li 1 | li 3 | null
```

Este é um modelo em miniatura, e não o DOM de verdade.

> [!atencao] Remover duas vezes
>
> Chamar `remover(ana)` de novo **não dá erro**: as setas da Ana continuam apontando para os antigos vizinhos, e o código os "religa", desfazendo mudanças feitas depois. Ao remover, limpe as setas do nó, ou anote que ele já saiu.
