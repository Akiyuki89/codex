> [!definicao]
>
> O **Union-Find** mantém itens separados em **grupos** e faz duas coisas muito depressa: **juntar** dois grupos e **achar** a que grupo um item pertence. Assim responde "estes dois estão ligados?" enquanto as ligações vão chegando.

> [!analogia] As turmas do recreio
>
> No primeiro dia, cada criança é a sua própria turma. Ana e Rui fazem amizade: a turma deles agora tem **um líder**, o Rui. Eva e Léo também: o Léo é o líder. Se a Ana brinca com a Eva, o **líder** de um lado passa a seguir o do outro, e as duas turmas inteiras viram uma só. Para saber se duas crianças são da mesma turma, pergunte a cada uma: "**quem é o seu líder?**".

```animacao
turmas-do-recreio-js
```

## O código

```js unionfind.js
export class Grupos {
  #lider = new Map()
  #tamanho = new Map()
  quantos = 0

  achar(x) {
    if (!this.#lider.has(x)) {
      this.#lider.set(x, x)
      this.#tamanho.set(x, 1)
      this.quantos++
    }
    let topo = x
    while (this.#lider.get(topo) !== topo) topo = this.#lider.get(topo)
    while (x !== topo) {
      const proximo = this.#lider.get(x)
      this.#lider.set(x, topo)
      x = proximo
    }
    return topo
  }

  juntar(a, b) {
    let [maior, menor] = [this.achar(a), this.achar(b)]
    if (maior === menor) return false
    if (this.#tamanho.get(maior) < this.#tamanho.get(menor)) [maior, menor] = [menor, maior]
    this.#lider.set(menor, maior)
    this.#tamanho.set(maior, this.#tamanho.get(maior) + this.#tamanho.get(menor))
    this.quantos--
    return true
  }

  juntos(a, b) {
    return this.achar(a) === this.achar(b)
  }
}
```

```js recreio.js
import { Grupos } from './unionfind.js'

const turmas = new Grupos()
for (const c of ['Ana', 'Rui', 'Eva', 'Léo', 'Bia']) turmas.achar(c)
console.log('turmas:', turmas.quantos)

turmas.juntar('Ana', 'Rui')
turmas.juntar('Eva', 'Léo')
console.log('turmas:', turmas.quantos, '| Ana e Léo juntos?', turmas.juntos('Ana', 'Léo'))

turmas.juntar('Rui', 'Eva')
console.log('turmas:', turmas.quantos, '| Ana e Léo juntos?', turmas.juntos('Ana', 'Léo'))
console.log('Ana e Léo de novo:', turmas.juntar('Ana', 'Léo'))
```

O resultado:

```text saída
turmas: 5
turmas: 3 | Ana e Léo juntos? false
turmas: 2 | Ana e Léo juntos? true
Ana e Léo de novo: false
```

Ninguém ligou Ana e Léo **diretamente**, e eles estão na mesma turma, por causa de Rui e Eva. E `juntar` devolve `false` quando os dois já estavam juntos: uma informação que o [Kruskal](/conceitos/kruskal-e-prim) usa.

## Os dois truques

Sem cuidado, os líderes formam uma fila comprida, e achar o topo vira O(n). Duas ideias evitam isso:

- **O menor segue o maior.** Assim, a altura cresce devagar.
- **Encurtar o caminho.** Depois de achar o líder, todos os que estavam no meio passam a apontar **direto** para ele. É o segundo `while`.

```text
antes:   Ana → Rui → Eva → Léo        achar(Ana): 3 passos
depois:  Ana ─┐
         Rui ─┼→ Léo                  achar(Ana): 1 passo
         Eva ─┘
```

Com as duas, o custo médio por operação é, na prática, constante. Não é exatamente O(1): é uma função que cresce tão devagar que não passa de 4 para qualquer quantidade que caiba no universo.

## Comparar

| | Union-Find | [Busca em profundidade](/conceitos/busca-em-profundidade) |
| --- | --- | --- |
| Ligações chegam aos poucos | Ótimo | Precisa refazer a cada pergunta |
| "Estão ligados?" | Quase O(1) | O(V + E) |
| Mostrar o caminho entre eles | Não sabe | Sabe |
| Desfazer uma ligação | Não sabe | Sabe, refazendo |

Usos: computadores na mesma rede, regiões da mesma cor em uma imagem, cadastros repetidos que se ligam por telefone **ou** e-mail, e a [árvore geradora mínima](/conceitos/kruskal-e-prim).

```js cadastros.js
import { Grupos } from './unionfind.js'

const cadastros = [
  { id: 1, email: 'leo@exemplo.com', fone: '111' },
  { id: 2, email: 'leo@outro.exemplo', fone: '111' },
  { id: 3, email: 'leo@outro.exemplo', fone: '222' },
  { id: 4, email: 'ana@exemplo.com', fone: '333' },
]
const g = new Grupos()
for (const { id, email, fone } of cadastros) {
  g.juntar(`id ${id}`, email)
  g.juntar(`id ${id}`, fone)
}
console.log('pessoas:', g.quantos, '| 1 e 3 são a mesma?', g.juntos('id 1', 'id 3'))
```

O resultado:

```text saída
pessoas: 2 | 1 e 3 são a mesma? true
```

Os cadastros 1 e 3 não têm **nada** em comum. Quem os liga é o 2.

> [!atencao] Junte os líderes, e não os itens
>
> `lider.set(a, b)` direto, sem passar por `achar`, arranca só o item `a` da turma dele e deixa os amigos para trás. Toda junção acontece entre **representantes**.
