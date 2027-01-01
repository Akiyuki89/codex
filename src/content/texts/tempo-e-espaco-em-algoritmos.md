> [!definicao]
>
> Todo algoritmo tem **dois preços**. O de **tempo** conta os passos. O de **espaço** conta a **memória extra** que ele pede enquanto trabalha. Os dois se escrevem em [Big O](/conceitos/complexidade-big-o), que diz como o preço **cresce** quando a entrada cresce.

> [!analogia] A bancada da cozinha
>
> Com a bancada vazia, a Bia trabalha em pouco espaço, mas vai ao armário a cada ingrediente. Se ela põe **tudo na bancada** antes, faz a receita depressa e ocupa a cozinha inteira. Bancada grande, menos viagens. Bancada pequena, mais viagens. Nenhuma das duas está errada: depende do que falta, se é tempo ou lugar.

```animacao
bancada-da-cozinha-js
```

## O mesmo problema, dois preços

Há algum nome repetido na lista? O primeiro jeito compara cada nome com todos os seguintes:

```js semmemoria.js
function temRepetido(nomes) {
  let passos = 0
  for (let i = 0; i < nomes.length; i++) {
    for (let j = i + 1; j < nomes.length; j++) {
      passos++
      if (nomes[i] === nomes[j]) return { repetido: true, passos }
    }
  }
  return { repetido: false, passos }
}

const clientes = (n) => Array.from({ length: n }, (_, i) => `cliente ${i}`)
console.log(temRepetido(clientes(10)))
console.log(temRepetido(clientes(100)))
console.log(temRepetido(clientes(1000)))
```

O resultado:

```text saída
{ repetido: false, passos: 45 }
{ repetido: false, passos: 4950 }
{ repetido: false, passos: 499500 }
```

A cada linha a lista ficou 10 vezes maior, e os passos, cerca de **100 vezes**. É O(n²) de tempo. Em compensação, a função só guardou dois contadores: O(1) de espaço.

O segundo jeito anota quem já passou:

```js commemoria.js
function temRepetido(nomes) {
  const vistos = new Set()
  let passos = 0
  for (const nome of nomes) {
    passos++
    if (vistos.has(nome)) return { repetido: true, passos }
    vistos.add(nome)
  }
  return { repetido: false, passos, guardados: vistos.size }
}

const clientes = (n) => Array.from({ length: n }, (_, i) => `cliente ${i}`)
console.log(temRepetido(clientes(10)))
console.log(temRepetido(clientes(1000)))
```

O resultado:

```text saída
{ repetido: false, passos: 10, guardados: 10 }
{ repetido: false, passos: 1000, guardados: 1000 }
```

Um passo por nome: O(n) de tempo. O preço foi o caderninho `vistos`, que cresce junto com a lista: O(n) de espaço.

| | Tempo | Espaço extra |
| --- | --- | --- |
| Comparar todos com todos | O(n²) | O(1) |
| Anotar em um `Set` | O(n) | O(n) |

Com mil clientes, a troca vale muito: 499.500 passos viraram 1.000.

## O que conta como espaço extra

```js inverter.js
function inverterNoLugar(lista) {
  for (let i = 0, j = lista.length - 1; i < j; i++, j--) {
    ;[lista[i], lista[j]] = [lista[j], lista[i]]
  }
  return lista
}

console.log(inverterNoLugar(['Ana', 'Rui', 'Eva']))
console.log(['Ana', 'Rui', 'Eva'].toReversed())
```

O resultado:

```text saída
[ 'Eva', 'Rui', 'Ana' ]
[ 'Eva', 'Rui', 'Ana' ]
```

O primeiro troca os itens de lugar **na própria lista**: O(1) extra. Chama-se algoritmo **no lugar** (*in place*). O segundo cria outra lista do mesmo tamanho: O(n).

Há um gasto menos visível: **chamadas de função** em espera também ocupam memória. Uma recursão de profundidade n gasta O(n) de espaço, mesmo sem criar lista nenhuma.

```ramos
Qual preço cortar?
A tela demora a responder -> troque memória por tempo
A lista é enorme e a memória acaba -> processe aos poucos, no lugar
A lista tem vinte itens -> nenhum dos dois, escreva o mais claro
```

> [!atencao] Big O não é cronômetro
>
> Ele diz como o gasto **cresce**, e não quanto demora. Com cinco itens, o jeito O(n²) pode ser até mais rápido, porque não precisa montar o `Set`. A diferença aparece quando a lista cresce.
