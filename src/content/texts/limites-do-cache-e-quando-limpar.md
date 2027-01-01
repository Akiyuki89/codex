> [!definicao]
>
> Um cache precisa de regras para **esquecer**. As duas mais usadas são o **tamanho máximo** (sai o **menos usado recentemente**, *LRU*) e a **validade** (*TTL*: vale por tanto tempo).

> [!analogia] A geladeira do escritório
>
> Cabe pouca coisa. Chegou algo novo e está cheia? Sai o pote **que ninguém toca há mais tempo**. E tudo tem **data**: passou, vai fora, mesmo que haja espaço. Sem regra, em um mês ninguém abre aquela porta.

```animacao
geladeira-do-escritorio-js
```

## LRU com um Map

O `Map` lembra a **ordem de entrada**. Ao usar um item, tire e ponha de novo: ele vai para o fim. O primeiro da fila é sempre o mais esquecido.

```js lru.js
class LRU {
  #itens = new Map()
  constructor(maximo) {
    this.maximo = maximo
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
    if (this.#itens.size > this.maximo) {
      this.#itens.delete(this.#itens.keys().next().value)
    }
  }
  get chaves() {
    return [...this.#itens.keys()]
  }
}

const c = new LRU(3)
c.set('uva', 8); c.set('coco', 9); c.set('menta', 10)
c.get('uva')                 // usei a uva: volta a ser recente
c.set('limão', 7)            // não cabe: quem sai?
console.log(c.chaves)
```

O resultado:

```text saída
[ 'menta', 'uva', 'limão' ]
```

Saiu o coco: a uva tinha acabado de ser usada.

## Com validade

```js ttl.js
function comValidade(ms) {
  const itens = new Map()
  return {
    set: (k, valor) => itens.set(k, { valor, vence: performance.now() + ms }),
    get(k) {
      const item = itens.get(k)
      if (!item) return undefined
      if (performance.now() < item.vence) return item.valor
      itens.delete(k)
    },
  }
}

const cotacao = comValidade(30)
cotacao.set('dolar', 5)
console.log(cotacao.get('dolar'))
await new Promise((ok) => setTimeout(ok, 50))
console.log(cotacao.get('dolar'))
```

```text saída
5
undefined
```

`performance.now()` só anda para a frente. `Date.now()` pode pular se alguém acertar o relógio do computador.

## Quando limpar

| Estratégia | Boa para |
| --- | --- |
| Validade | Dados que podem ficar um pouco velhos: cotação, lista de cidades |
| Apagar ao gravar | Você controla a gravação: salvou o pedido, apaga a anotação dele |
| Versão na chave | `precos:v12`: mudou a versão, a velha deixa de ser usada |
| Mostrar o velho e buscar o novo | Telas: resposta imediata, atualizada logo depois |

Em projetos, o pacote `lru-cache` junta limite, validade e peso de cada item.

> [!atencao] O cache que mostra o dado de outro
>
> Um cache na memória do **servidor** é dividido por todas as pessoas. Se a chave for só `/meus-pedidos`, a Ana verá os pedidos do Léo. Quem está logado **faz parte da chave**, ou aquilo não vai para o cache.
