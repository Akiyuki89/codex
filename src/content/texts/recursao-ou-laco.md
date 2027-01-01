> [!definicao]
>
> **Recursão** e **laço** são duas formas de **repetir**. O laço guarda o andamento em variáveis. A recursão o guarda na pilha de chamadas. O resultado pode ser o mesmo, e a leitura, o gasto de memória e o risco de estouro mudam.

> [!analogia] Corredor ou labirinto
>
> Para varrer um **corredor**, ande em linha reta: um laço. Para explorar uma **caverna** em que cada sala tem três túneis, é preciso lembrar para onde voltar: você solta uma **linha** por onde passa. A recursão solta a linha por você. Com um laço, é preciso levar o novelo na mão, e dá certo também.

```animacao
corredor-ou-caverna-js
```

## Onde o laço ganha

```js reto.js
const somaRec = (n) => (n === 0 ? 0 : n + somaRec(n - 1))
function somaLaco(n) {
  let total = 0
  for (let i = 1; i <= n; i++) total += i
  return total
}

console.log(somaRec(100), somaLaco(100))
console.log(somaLaco(1_000_000))
try {
  somaRec(1_000_000)
} catch (erro) {
  console.log('recursão:', erro.message)
}
```

O resultado:

```text saída
5050 5050
500000500000
recursão: Maximum call stack size exceeded
```

O problema é reto: um número depois do outro. O laço é direto, rápido e não tem limite.

## Onde a recursão ganha

```js ramos.js
const loja = {
  nome: 'loja',
  itens: [{ nome: 'fotos', itens: [{ nome: 'uva.png', kb: 120 }, { nome: 'coco.png', kb: 80 }] }, { nome: 'leia.txt', kb: 2 }],
}

const tamanho = (x) => x.kb ?? x.itens.reduce((t, i) => t + tamanho(i), 0)
console.log('recursão:', tamanho(loja))

function tamanhoComLaco(raiz) {
  const pendentes = [raiz]
  let total = 0
  while (pendentes.length) {
    const atual = pendentes.pop()
    if (atual.itens) pendentes.push(...atual.itens)
    else total += atual.kb
  }
  return total
}
console.log('laço:    ', tamanhoComLaco(loja))
```

O resultado:

```text saída
recursão: 202
laço:     202
```

A versão recursiva tem **uma linha**. A outra precisa de `pendentes`, uma pilha feita à mão: é o novelo de linha. Em troca, ela aguenta uma estrutura de qualquer profundidade.

## A receita da conversão

**De recursão para laço**

```fluxo
Crie uma lista de pendentes | com a entrada inicial
Enquanto houver pendente | tire um
Onde havia uma chamada | ponha o item na lista
Onde havia return | junte no resultado
```

Essa conversão direta serve quando não importa a ordem exata em que os resultados se juntam.

## O caso do Fibonacci

```js fib.js
let chamadas = 0
const fib = (n) => (chamadas++, n < 2 ? n : fib(n - 1) + fib(n - 2))

console.log(fib(25), 'com', chamadas.toLocaleString('pt-BR'), 'chamadas')

function fibLaco(n) {
  let [a, b] = [0, 1]
  for (let i = 0; i < n; i++) [a, b] = [b, a + b]
  return a
}
console.log(fibLaco(25), 'com 25 voltas')
```

O resultado:

```text saída
75025 com 242.785 chamadas
75025 com 25 voltas
```

Aqui o vilão não é a recursão, e sim a **repetição**: `fib(20)` é calculado do zero várias vezes. Guardar os resultados resolve, e é a ideia da [programação dinâmica](/conceitos/programacao-dinamica).

| | Laço | Recursão |
| --- | --- | --- |
| Lista, contagem, soma | Melhor | Possível |
| Árvore, pastas, combinações | Exige pilha própria | Melhor |
| Profundidade enorme | Sem problema | Estoura |
| Memória | O(1) | O(profundidade) |

> [!atencao] Recursão elegante que copia
>
> `somar([primeiro, ...resto])` é bonito e **copia a lista** a cada chamada: O(n²) no total. Em listas grandes, passe o índice, `somar(lista, i + 1)`, ou use um laço.
