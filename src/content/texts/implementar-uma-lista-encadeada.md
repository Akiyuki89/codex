> [!definicao]
>
> Em uma [lista encadeada](/conceitos/listas-encadeadas), cada item é um **nó**: um objeto com o **valor** e uma seta para o **próximo**. A lista só conhece o primeiro. Inserir e remover é **mudar setas**, sem empurrar ninguém.

> [!analogia] A caça ao tesouro
>
> Cada pista diz onde está **a próxima**. Para pôr uma pista no meio, escreva nela o endereço da seguinte e mude **uma** linha da anterior. Nada mais precisa sair do lugar. Mas para achar a quinta pista, não há atalho: é preciso passar pelas quatro primeiras. E se alguém rasgar uma, **perdem-se todas** as que vinham depois.

```animacao
caca-ao-tesouro-js
```

## O código

```js lista.js
export class Lista {
  #antes = { valor: null, proximo: null }
  tamanho = 0;

  *[Symbol.iterator]() {
    for (let no = this.#antes.proximo; no; no = no.proximo) yield no.valor
  }

  #noAntesDe(teste) {
    let no = this.#antes
    while (no.proximo && !teste(no.proximo.valor)) no = no.proximo
    return no
  }

  inserirNoComeco(valor) {
    this.#antes.proximo = { valor, proximo: this.#antes.proximo }
    this.tamanho++
  }

  inserirDepoisDe(alvo, valor) {
    const no = this.#noAntesDe((v) => v === alvo).proximo
    if (!no) return false
    no.proximo = { valor, proximo: no.proximo }
    this.tamanho++
    return true
  }

  buscar(teste) {
    return this.#noAntesDe(teste).proximo?.valor
  }

  remover(valor) {
    const anterior = this.#noAntesDe((v) => v === valor)
    if (!anterior.proximo) return false
    anterior.proximo = anterior.proximo.proximo
    this.tamanho--
    return true
  }
}
```

O `#antes` é um **nó falso**, que fica antes do primeiro e não aparece para ninguém. Graças a ele, todo nó de verdade tem um anterior, e remover o primeiro não é um caso à parte.

O ponto e vírgula depois de `tamanho = 0` é obrigatório. Sem ele, o asterisco da linha seguinte seria lido como multiplicação.

## Usar

```js usar.js
import { Lista } from './lista.js'

const pistas = new Lista()
for (const p of ['parque', 'escola', 'praça']) pistas.inserirNoComeco(p)
console.log([...pistas].join(' → '))

pistas.inserirDepoisDe('escola', 'padaria')
console.log([...pistas].join(' → '))

console.log(pistas.remover('praça'), pistas.remover('castelo'))
console.log([...pistas].join(' → '), '| tamanho:', pistas.tamanho)
console.log(pistas.buscar((p) => p.startsWith('pa')))
```

O resultado:

```text saída
praça → escola → parque
praça → escola → padaria → parque
true false
escola → padaria → parque | tamanho: 3
padaria
```

Inserir sempre no começo deixa a lista **ao contrário** da ordem de chegada.

## As setas, uma por uma

Inserir `padaria` depois de `escola`:

```text
antes:    escola ─────────────► parque
passo 1:  padaria ────────────► parque      a nova já sabe o caminho
passo 2:  escola ──► padaria ──► parque      só agora a antiga muda
```

Na ordem inversa, ao mudar `escola` primeiro, ninguém mais saberia onde está o `parque`. Em uma linha só, `no.proximo = { valor, proximo: no.proximo }` faz o lado **direito** antes, e por isso está certo.

Remover é pular: `anterior.proximo = anterior.proximo.proximo`. O nó pulado fica sem ninguém apontando para ele, e o coletor de lixo o recolhe.

| Operação | Lista encadeada | Array |
| --- | --- | --- |
| Inserir ou tirar do começo | O(1) | O(n) |
| Inserir depois de um nó que já tenho | O(1) | O(n) |
| Achar por valor | O(n) | O(n) |
| Ir à posição i | O(n) | O(1) |

## Preciso disto em JavaScript?

Para guardar dados, quase nunca: o array ganha em memória e em velocidade na maioria dos casos. Ela vale como peça de outras estruturas, como filas e o [LRU Cache](/conceitos/lru-cache), e pelo treino de pensar em **setas**, que volta em árvores e grafos.

> [!atencao] Perder a seta
>
> `no = no.proximo` antes de guardar o que você precisava do nó atual é o erro clássico. Quando uma lista "some" pela metade, desenhe as caixinhas no papel e refaça os passos um a um.
