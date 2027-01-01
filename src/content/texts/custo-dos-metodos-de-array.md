> [!definicao]
>
> Cada método de array tem um **custo** que não aparece no nome. Alguns fazem uma coisa só. Outros percorrem ou deslocam a lista inteira. Saber quais são evita a maior parte dos programas lentos.

> [!analogia] A fila de cadeiras
>
> Há cem cadeiras em fila, todas ocupadas. Sentar **no fim** incomoda ninguém. Tirar quem está **na primeira** obriga os noventa e nove a se levantarem e andarem uma casa. Saber quem está na cadeira 40 é olhar o número. Saber **onde está o Léo** é perguntar de cadeira em cadeira.

```animacao
fila-de-cadeiras-js
```

## A tabela

| Operação | Custo | Por quê |
| --- | --- | --- |
| `lista[i]`, `at(-1)`, `length` | O(1) | Vai direto à posição |
| `push`, `pop` | O(1) | Só mexe no fim |
| `shift`, `unshift` | O(n) | Os outros andam uma casa |
| `splice` no meio | O(n) | Idem, de um lado |
| `includes`, `indexOf`, `find`, `some` | O(n) | Olha um por um, até achar |
| `map`, `filter`, `reduce`, `forEach` | O(n) | Passa por todos |
| `slice`, `concat`, `[...lista]` | O(n) | Copia |
| `sort`, `toSorted` | O(n log n) | Compara e reorganiza |

A coluna do meio é o que se espera na prática. O padrão da linguagem não obriga cada motor a fazer de um jeito.

## Ver a diferença

```js medir.js
const medir = (f) => {
  const t = performance.now()
  f()
  return performance.now() - t
}
const cria = () => Array.from({ length: 100_000 }, (_, i) => i)

const a = cria()
const b = cria()
const peloFim = medir(() => { while (a.length) a.pop() })
const peloComeco = medir(() => { while (b.length) b.shift() })
console.log('pop foi mais de 20 vezes mais rápido que shift?', peloComeco > peloFim * 20)

const lista = cria()
const conjunto = new Set(lista)
const naLista = medir(() => { for (let i = 0; i < 300; i++) lista.includes(-1) })
const noSet = medir(() => { for (let i = 0; i < 300; i++) conjunto.has(-1) })
console.log('has foi mais de 20 vezes mais rápido que includes?', naLista > noSet * 20)
```

O resultado:

```text saída
pop foi mais de 20 vezes mais rápido que shift? true
has foi mais de 20 vezes mais rápido que includes? true
```

Com cem itens, não dá para perceber nada disso. Com cem mil, dá.

## O spread dentro do reduce

Este é o engano mais comum em código "moderno":

```js reduce.js
const sabores = Array.from({ length: 5000 }, (_, i) => `s${i}`)

let copiados = 0
sabores.reduce((acc, s) => {
  copiados += acc.length
  return [...acc, s]
}, [])
console.log('itens copiados à toa:', copiados.toLocaleString('pt-BR'))

const porNome = Object.fromEntries(sabores.map((s) => [s, true]))
console.log('sem copiar:', Object.keys(porNome).length)
```

O resultado:

```text saída
itens copiados à toa: 12.497.500
sem copiar: 5000
```

Cada volta copiou **tudo** o que já havia. Cinco mil itens viraram mais de doze milhões de cópias. Use `map`, `Object.fromEntries` ou um `for...of` com `push`.

## Trocar a ferramenta

```ramos
O que você faz muitas vezes?
Perguntar se um valor existe -> Set
Buscar por um identificador -> Map
Tirar do começo -> uma fila própria, ou avançar um índice
Inserir mantendo a ordem -> junte tudo e ordene uma vez no fim
Percorrer do início ao fim -> array, é o melhor para isso
```

> [!atencao] Montar o Set também custa
>
> `new Set(lista).has(x)` para **uma** pergunta é pior que `includes`: percorre tudo para montar o conjunto. Ele compensa quando você monta **uma vez** e pergunta muitas. Se estiver dentro do laço, tire-o de lá.
