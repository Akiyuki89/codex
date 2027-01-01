> [!definicao]
>
> **Avaliação preguiçosa** é deixar a conta para a hora em que alguém precisa do resultado. O contrário, **avaliação ansiosa**, calcula tudo logo de saída. Os métodos de array são ansiosos. Os [generators](/conceitos/generators-e-yield) são preguiçosos, e por isso conseguem representar sequências **sem fim**.

> [!analogia] Sorvete feito na hora
>
> De manhã, a Bia pode preparar cem casquinhas e deixá-las prontas. Se vierem três clientes, noventa e sete derretem. Ou pode montar **cada uma quando pedirem**: nada se perde, e a fila pode ter quantas pessoas quiser. O cardápio diz "casquinhas à vontade" sem que exista nenhuma pronta.

```animacao
casquinha-feita-na-hora-js
```

## Uma lista que não acaba

```js fibonacci.js
function* fibonacci() {
  let [a, b] = [0, 1]
  while (true) {
    yield a
    ;[a, b] = [b, a + b]
  }
}

for (const n of fibonacci()) {
  if (n > 50) break
  process.stdout.write(`${n} `)
}
console.log()
```

O resultado:

```text saída
0 1 1 2 3 5 8 13 21 34 
```

Na sequência de Fibonacci, cada número é a soma dos dois anteriores. Ela é infinita, e a função também. Quem decide onde parar é **quem usa**.

## Contar o trabalho

Queremos os **dois primeiros** números divisíveis por 7, de uma lista de mil, ao quadrado. Vamos contar quantas contas cada jeito faz:

```js contar.js
const mil = Array.from({ length: 1000 }, (_, i) => i + 1)
let contas = 0
const quadrado = (n) => {
  contas++
  return n * n
}
const por7 = (n) => {
  contas++
  return n % 7 === 0
}

const ansioso = mil.map(quadrado).filter(por7).slice(0, 2)
console.log('ansioso', ansioso, 'contas:', contas)

contas = 0
const preguicoso = mil.values().map(quadrado).filter(por7).take(2).toArray()
console.log('preguiçoso', preguicoso, 'contas:', contas)
```

O resultado:

```text saída
ansioso [ 49, 196 ] contas: 2000
preguiçoso [ 49, 196 ] contas: 28
```

O mesmo resultado, com 28 contas no lugar de 2.000. O segundo usa os [métodos de iterador](/conceitos/metodos-de-iterador), que puxam **um item por vez** por toda a corrente.

A ordem do trabalho também muda:

```text ansioso
quadrado de todos  →  filtro de todos  →  pega 2
```

```text preguiçoso
item 1: quadrado, filtro
item 2: quadrado, filtro
...
item 14: quadrado, filtro, já são 2: para tudo
```

## Usos do dia a dia

Um gerador de identificadores, por exemplo:

```js ids.js
function* ids(prefixo) {
  for (let n = 1; ; n++) yield `${prefixo}-${n}`
}

const proximo = ids('pedido')
const criar = (sabor) => ({ id: proximo.next().value, sabor })

console.log(criar('uva'), criar('coco'))
```

O resultado:

```text saída
{ id: 'pedido-1', sabor: 'uva' } { id: 'pedido-2', sabor: 'coco' }
```

Ou dar voltas em uma lista curta, como as cores das linhas de uma tabela:

```js ciclo.js
function* ciclo(itens) {
  while (true) yield* itens
}

const cor = ciclo(['branco', 'cinza'])
for (const linha of ['uva', 'coco', 'menta']) console.log(linha, cor.next().value)
```

O resultado:

```text saída
uva branco
coco cinza
menta branco
```

## E a memória

Uma lista com um milhão de números ocupa memória para um milhão de números. A sequência preguiçosa guarda só o **atual**:

```js memoria.js
function* ate(n) {
  for (let i = 1; i <= n; i++) yield i
}

let soma = 0
for (const n of ate(5_000_000)) soma += n
console.log(soma)
```

O resultado:

```text saída
12500002500000
```

Cinco milhões de números passaram por ali, e nunca houve mais de um guardado.

| | Ansioso (array) | Preguiçoso (iterador) |
| --- | --- | --- |
| Quando calcula | Na hora de criar | Na hora de usar |
| Pode ser infinito | Não | Sim |
| Usar de novo | À vontade | Precisa recomeçar |
| Saber o tamanho, ir ao 50º | Direto | Só andando até lá |
| Poucos itens | Mais rápido | Tem um custo por item |

> [!atencao] Preguiçoso adia também os erros
>
> Nada roda enquanto ninguém pede. Um erro dentro do generator só estoura no `next`, às vezes longe de onde ele foi criado. E se você esquecer de percorrer a sequência, **nenhum** dos passos acontece, sem aviso.
