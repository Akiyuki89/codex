> [!definicao]
>
> Um **cache** guarda respostas para não refazer o trabalho. Sem limite, ele cresce até acabar com a memória. O **LRU Cache** tem um número máximo de itens e, quando enche, joga fora o **usado há mais tempo** (*least recently used*).

> [!analogia] A prateleira ao lado do fogão
>
> Ao lado do fogão cabem só **três** potes de tempero. O que você acabou de usar volta para **a ponta da frente**. Comprou um tempero novo? Precisa abrir espaço, e sai o que está **lá no fundo**, sem ser tocado há semanas. Se fizer falta, está no armário da despensa: demora um pouco mais, e volta para a frente.

```animacao
temperos-do-fogao-js
```

## Em poucas linhas, com Map

O `Map` lembra a **ordem em que as chaves entraram**. Tirar uma chave e pôr de novo a manda para o fim:

```js lru.js
export class LRU {
  #itens = new Map()

  constructor(limite) {
    this.limite = limite
  }

  get(chave) {
    if (!this.#itens.has(chave)) return undefined
    const valor = this.#itens.get(chave)
    this.#itens.delete(chave)
    this.#itens.set(chave, valor)
    return valor
  }

  set(chave, valor) {
    this.#itens.delete(chave)
    this.#itens.set(chave, valor)
    if (this.#itens.size > this.limite) {
      const maisAntiga = this.#itens.keys().next().value
      this.#itens.delete(maisAntiga)
    }
  }

  get chaves() {
    return [...this.#itens.keys()]
  }
}
```

```js temperos.js
import { LRU } from './lru.js'

const fogao = new LRU(3)
const mostrar = (acao) => console.log(acao.padEnd(18), fogao.chaves.join(' '))

for (const t of ['sal', 'alho', 'louro']) fogao.set(t, `pote de ${t}`)
mostrar('três potes')
fogao.get('sal')
mostrar('usou o sal')
fogao.set('canela', 'pote de canela')
mostrar('chegou canela')
console.log(fogao.get('alho'))
```

O resultado:

```text saída
três potes         sal alho louro
usou o sal         alho louro sal
chegou canela      louro sal canela
undefined
```

À esquerda está o próximo a sair. O `alho` foi embora, e não o `sal`, que havia chegado **antes** dele. Usar o sal o salvou.

## Poupar trabalho

```js sabores.js
import { LRU } from './lru.js'

let consultas = 0
const buscarNoBanco = (id) => (consultas++, `sabor ${id}`)

const cache = new LRU(2)
function buscar(id) {
  let s = cache.get(id)
  if (s === undefined) {
    s = buscarNoBanco(id)
    cache.set(id, s)
  }
  return s
}

for (const id of [1, 2, 1, 1, 2, 3, 2, 1]) buscar(id)
console.log('8 pedidos,', consultas, 'consultas ao banco')
```

O resultado:

```text saída
8 pedidos, 4 consultas ao banco
```

## Como é por baixo

Em linguagens cujo mapa não guarda ordem, e em entrevistas, a receita é juntar duas estruturas:

**Cada peça faz o que sabe**

```fluxo
Map | acha o nó pela chave, em O(1)
Lista duplamente encadeada | guarda a ordem de uso, e tira do meio em O(1)
Usou | o nó sai de onde está e vai para a ponta
Encheu | sai o nó da outra ponta, e a chave sai do Map
```

Nenhuma das duas sozinha daria conta: o mapa não sabe a ordem, e a [lista dupla](/conceitos/lista-duplamente-encadeada) não sabe procurar.

| Regra de saída | Joga fora | Bom quando |
| --- | --- | --- |
| LRU | O usado há mais tempo | O que foi usado agora tende a ser usado de novo |
| LFU | O usado menos vezes | Há favoritos permanentes |
| FIFO | O mais antigo a entrar | A simplicidade importa mais |
| TTL | O que passou da validade | Os dados mudam com o tempo |

Na prática, misturam-se LRU e validade. Para isso, o pacote `lru-cache` do npm é a escolha comum.

> [!atencao] Cache desatualizado
>
> O preço mudou no banco, e o cache continua servindo o antigo. Sempre que gravar, **apague ou atualize** a chave no cache. E escolha um limite pelo **tamanho** dos itens: mil números e mil imagens são coisas bem diferentes.
