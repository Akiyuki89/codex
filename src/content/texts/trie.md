> [!definicao]
>
> Uma **trie** (lê-se "trái") é uma árvore em que cada **seta é uma letra**. Descer da raiz seguindo as letras forma uma palavra. Palavras com o mesmo começo andam **juntas** até a letra em que se separam. É a estrutura natural do **autocompletar**.

> [!analogia] As placas da estrada
>
> Saindo da cidade, a placa diz "**C**". Logo adiante: "**CA** para a esquerda, **CO** para a direita". Quem vai para "calda" e quem vai para "canela" pegam a **mesma estrada** até CA, e só então se separam. Para saber todos os destinos que começam com "CA", vá até essa placa e olhe o que há **dali para a frente**. O resto do mapa não interessa.

```animacao
placas-da-estrada-js
```

## O código

```js trie.js
export class Trie {
  #raiz = new Map()
  static #FIM = Symbol('fim')

  inserir(palavra) {
    let no = this.#raiz
    for (const letra of palavra) {
      if (!no.has(letra)) no.set(letra, new Map())
      no = no.get(letra)
    }
    no.set(Trie.#FIM, true)
  }

  #descer(prefixo) {
    let no = this.#raiz
    for (const letra of prefixo) {
      no = no.get(letra)
      if (!no) return null
    }
    return no
  }

  tem(palavra) {
    return this.#descer(palavra)?.has(Trie.#FIM) ?? false
  }

  *comecamCom(prefixo) {
    const no = this.#descer(prefixo)
    if (no) yield* this.#todas(no, prefixo)
  }

  *#todas(no, ate) {
    for (const [letra, filho] of no) {
      if (letra === Trie.#FIM) yield ate
      else yield* this.#todas(filho, ate + letra)
    }
  }
}
```

Cada nó é um `Map` de letra para o próximo nó. O Symbol `FIM` marca "aqui acaba uma palavra", sem risco de ser confundido com uma letra.

```js usar.js
import { Trie } from './trie.js'

const t = new Trie()
for (const p of ['coco', 'calda', 'canela', 'caldo', 'cal', 'uva']) t.inserir(p)

console.log(t.tem('calda'), t.tem('cald'))
console.log([...t.comecamCom('cal')])
console.log([...t.comecamCom('ca').take(2)])
console.log([...t.comecamCom('z')])
```

O resultado:

```text saída
true false
[ 'calda', 'caldo', 'cal' ]
[ 'calda', 'caldo' ]
[]
```

`cald` existe como **caminho**, e não como palavra: falta a marca. É por isso que ela é necessária.

E o `take(2)`: como escrevemos um generator, só se busca o que será mostrado. Na caixa de busca, ninguém lê mais que dez sugestões.

## O desenho

```text
(raiz)
 ├─ c
 │  ├─ o ─ c ─ o ●
 │  └─ a
 │     ├─ l ●
 │     │  └─ d
 │     │     ├─ a ●
 │     │     └─ o ●
 │     └─ n ─ e ─ l ─ a ●
 └─ u ─ v ─ a ●            ● = fim de palavra
```

`cal`, `calda` e `caldo` dividem as três primeiras letras.

## Quanto custa

`L` é o tamanho do que foi digitado, e `n`, o número de palavras:

| | Trie | Lista | `Set` | Lista ordenada com busca binária |
| --- | --- | --- | --- | --- |
| A palavra existe? | O(L) | O(n × L) | O(L) | O(L × log n) |
| Achar o prefixo | O(L) | O(n × L) | Precisa olhar todas | O(L × log n) |
| Memória | Alta: muitos nós | Baixa | Média | Baixa |

O número de palavras **não aparece** na coluna da trie. Com mil ou com um milhão, chegar a "cal" são três passos.

O preço é a memória. Um `Map` por letra pesa. Versões de verdade juntam trechos sem bifurcação em um nó só, como `nela`.

## Onde aparece

- Sugestões enquanto você digita.
- Roteadores de sites: `/sabores/:id` e `/sabores/novo` dividem o começo. Alguns frameworks de Node.js guardam as rotas assim.
- Redes: achar a rota de um endereço IP pelo começo mais longo.

```ramos
Preciso de uma trie?
Até alguns milhares de palavras -> filter com startsWith resolve
Dicionário grande, busca por prefixo a cada tecla -> trie, ou lista ordenada
Só quero saber se a palavra existe -> Set
Buscar no meio da palavra, ou com erros -> outro método
```

> [!atencao] Limpe antes de inserir
>
> "Açaí" e "acai" são caminhos diferentes. Guarde na trie o texto sem acento e em minúsculas, e deixe a palavra original no nó final, para mostrar.
