> [!definicao]
>
> **`Set`** é uma coleção em que **nada se repete**. **`Map`** é uma coleção de **pares**: uma chave leva a um valor, como o objeto, mas a chave pode ser de qualquer tipo.

> [!analogia] A lista de convidados e o guarda-volumes
>
> O **Set** é a lista na porta: cada nome aparece uma vez, e a pergunta é "está na lista?". O **Map** é o guarda-volumes: você entrega uma **ficha** e recebe a sua mochila. A ficha pode ser um número, uma pulseira, o que for. Importa que leve à mochila certa.

```animacao
lista-e-guarda-volumes-js
```

## Set: sem repetidos

```js set.js
const visitas = ['Léo', 'Ana', 'Léo', 'Rui', 'Ana']

const unicos = [...new Set(visitas)]
console.log(unicos)

const vip = new Set(['Ana'])
vip.add('Rui').add('Rui')
console.log(vip.has('Rui'), vip.size)

vip.delete('Ana')
console.log(vip)
```

O resultado:

```text saída
[ 'Léo', 'Ana', 'Rui' ]
true 2
Set(1) { 'Rui' }
```

A primeira linha útil é a mais usada do mundo: **tirar repetidos** de uma lista.

## Map: pares

```js map.js
const estoque = new Map([['uva', 4], ['coco', 0]])

estoque.set('menta', 7)
console.log(estoque.get('uva'), estoque.get('pistache'))
console.log(estoque.has('coco'), estoque.size)

for (const [sabor, qtd] of estoque) console.log(sabor, qtd)
```

O resultado:

```text saída
4 undefined
true 3
uva 4
coco 0
menta 7
```

Repare que `coco` tem valor `0`, e `has` responde que ele **existe**. É diferente de perguntar `if (estoque.get('coco'))`.

## Contar ocorrências

```js contar.js
const votos = ['uva', 'coco', 'uva', 'uva']
const conta = new Map()

for (const v of votos) conta.set(v, (conta.get(v) ?? 0) + 1)
console.log(conta)
```

O resultado:

```text saída
Map(2) { 'uva' => 3, 'coco' => 1 }
```

## Chave que não é texto

```js chave.js
const leo = { nome: 'Léo' }
const ana = { nome: 'Ana' }

const comoObjeto = {}
comoObjeto[leo] = 'mesa 1'
comoObjeto[ana] = 'mesa 2'
console.log(comoObjeto)

const comoMap = new Map([[leo, 'mesa 1'], [ana, 'mesa 2']])
console.log(comoMap.get(leo), comoMap.get(ana))
```

O resultado:

```text saída
{ '[object Object]': 'mesa 2' }
mesa 1 mesa 2
```

No objeto, as duas pessoas viraram a mesma chave, `[object Object]`, e a segunda apagou a primeira.

| | Objeto | Map |
| --- | --- | --- |
| Chaves | Texto e símbolo | Qualquer valor |
| Tamanho | `Object.keys(o).length` | `m.size` |
| Percorrer | `Object.entries(o)` | Direto com `for...of` |
| Vira JSON | Sim | **Não**, vira `{}` |
| Nomes herdados | Tem | Não tem |
| Use para | Um registro com campos fixos | Uma coleção que cresce e diminui |

## É rápido de verdade?

`lista.includes(x)` olha um por um. `set.has(x)` vai direto ao lugar:

```js rapido.js
const n = 50_000
const lista = Array.from({ length: n }, (_, i) => i)
const conjunto = new Set(lista)

const medir = (f) => {
  const t = performance.now()
  for (let i = 0; i < 2000; i++) f(n - 1)
  return performance.now() - t
}

const naLista = medir((x) => lista.includes(x))
const noSet = medir((x) => conjunto.has(x))
console.log('o Set foi mais de 20 vezes mais rápido?', naLista / noSet > 20)
```

O resultado:

```text saída
o Set foi mais de 20 vezes mais rápido? true
```

> [!atencao] Objetos iguais não são repetidos
>
> `new Set([{ id: 1 }, { id: 1 }]).size` é 2. Para o Set, são duas coisas diferentes. Para tirar repetidos por `id`, use um Map com o `id` como chave: `[...new Map(lista.map((x) => [x.id, x])).values()]`.
