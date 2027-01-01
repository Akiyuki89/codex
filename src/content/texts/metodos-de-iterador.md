> [!definicao]
>
> Desde 2025, os **iteradores** têm métodos próprios, parecidos com os dos arrays. A diferença: eles são **preguiçosos**. Cada etapa passa **um item por vez** para a seguinte, sem criar listas no meio do caminho.

> [!analogia] Canos e torneira
>
> O array é encher um **balde**, filtrar para outro balde, adoçar em um terceiro. Os métodos de iterador são **canos**: o filtro e o adoçante ficam encaixados no cano, e a água só passa quando você **abre a torneira** no fim. Abriu por dois segundos? Só dois segundos de água foram filtrados.

```animacao
canos-e-torneira-js
```

## A torneira

```js torneira.js
const sabores = ['uva', 'coco', 'menta', 'figo']

const cano = sabores
  .values()
  .filter((s) => {
    console.log('filtrou', s)
    return s.length === 4
  })
  .map((s) => s.toUpperCase())

console.log('cano montado, nada passou')
console.log(cano.next().value)
console.log('o resto:', cano.toArray())
```

O resultado:

```text saída
cano montado, nada passou
filtrou uva
filtrou coco
COCO
filtrou menta
filtrou figo
o resto: [ 'FIGO' ]
```

`.values()` pega o iterador da lista. Montar o cano não fez nada. O primeiro `next` só filtrou até achar **um**. O `toArray` abriu a torneira até o fim.

## take e drop

```js take.js
function* naturais() {
  for (let n = 1; ; n++) yield n
}

console.log(naturais().take(5).toArray())
console.log(naturais().drop(10).take(3).toArray())
console.log(
  naturais()
    .filter((n) => n % 2 === 0)
    .map((n) => n * n)
    .take(4)
    .toArray(),
)
```

O resultado:

```text saída
[ 1, 2, 3, 4, 5 ]
[ 11, 12, 13 ]
[ 4, 16, 36, 64 ]
```

`take(n)` deixa passar `n` e fecha. `drop(n)` joga fora os `n` primeiros. Sem o `take`, `naturais().toArray()` nunca terminaria.

## Direto em Map e Set

Antes, filtrar um `Map` exigia transformá-lo em lista. Agora não:

```js map.js
const precos = new Map([
  ['uva', 8],
  ['coco', 12],
  ['menta', 10],
])

const caros = precos.entries().filter(([, p]) => p >= 10)
console.log(new Map(caros))

console.log(precos.values().reduce((a, b) => a + b, 0))
console.log(precos.keys().some((s) => s.startsWith('m')))
```

O resultado:

```text saída
Map(2) { 'coco' => 12, 'menta' => 10 }
30
true
```

## Qualquer coisa vira iterador

`Iterator.from` aceita qualquer iterável e devolve um iterador com todos os métodos. `Iterator.concat` emenda sequências:

```js juntar.js
console.log(Iterator.from('Bia').map((l) => l.toUpperCase()).toArray())

const todos = Iterator.concat(['uva'], new Set(['coco', 'nata']))
console.log(todos.toArray())
```

O resultado:

```text saída
[ 'B', 'I', 'A' ]
[ 'uva', 'coco', 'nata' ]
```

Um texto solto dentro do `Iterator.concat` dá erro, de propósito: quase sempre quem faz isso queria a palavra, e não as letras.

| Método | Devolve | Roda já? |
| --- | --- | --- |
| `map`, `filter`, `flatMap`, `take`, `drop` | Outro iterador | Não |
| `toArray` | Uma lista | Sim, tudo |
| `reduce`, `forEach` | Um valor, ou nada | Sim, tudo |
| `some`, `every`, `find` | Uma resposta | Sim, até saber |

`sort`, `reverse`, `at(-1)` e `length` não existem aqui. Para eles é preciso ter todos os itens na mão: use `toArray` antes.

## Array ou iterador?

```ramos
O que você tem?
Uma lista comum, com dezenas ou centenas de itens -> métodos de array
Uma sequência infinita ou muito grande -> métodos de iterador
Um Map ou Set para filtrar -> métodos de iterador
Só precisa dos primeiros resultados -> métodos de iterador com take
Vai usar o resultado várias vezes -> guarde em um array
```

> [!nao] O que ainda vai chegar
>
> Juntar duas sequências em pares (`Iterator.zip`), dividir em blocos e emendar com um separador foram aprovados para a edição de 2027 da linguagem. O Node.js 26, usado aqui, ainda não trazia o `zip`. Confira na MDN antes de usar.

> [!atencao] O cano só serve uma vez
>
> Depois de `cano.toArray()`, uma segunda chamada devolve `[]`, sem erro. Não guarde um iterador em uma variável para usar em dois lugares. Guarde a lista, ou a função que cria o iterador.
