> [!definicao]
>
> Muitos problemas famosos têm a mesma solução por trás: **percorrer uma vez** e guardar em um `Map` ou `Set` o que já foi visto. Quando a dúvida aparece, a resposta está anotada.

> [!analogia] O caderninho do balcão
>
> Alguém chega e pergunta: "já passou por aqui uma pessoa de chapéu vermelho?". Sem anotar nada, a Bia teria que sair e perguntar a **todo mundo na rua**. Com um caderninho em que ela anota cada cliente ao entrar, basta virar a página certa. Uma anotação por cliente poupa a rua inteira.

```animacao
caderninho-do-balcao-js
```

## Dois que somam

Quais posições somam 17? A pergunta a fazer, em cada número, é "**quem falta** já passou?".

```js somam.js
function doisQueSomam(precos, alvo) {
  const ondeVi = new Map()
  for (const [i, p] of precos.entries()) {
    const falta = alvo - p
    console.log(`${p}: falta ${falta}. Já vi?`, ondeVi.has(falta))
    if (ondeVi.has(falta)) return [ondeVi.get(falta), i]
    ondeVi.set(p, i)
  }
  return null
}

console.log(doisQueSomam([12, 4, 9, 5, 8], 17))
```

O resultado:

```text saída
12: falta 5. Já vi? false
4: falta 13. Já vi? false
9: falta 8. Já vi? false
5: falta 12. Já vi? true
[ 0, 3 ]
```

Comparar todos com todos seria O(n²). Aqui é O(n). Ao contrário dos [dois ponteiros](/conceitos/dois-ponteiros), a lista **não** precisa estar em ordem.

## Contar e achar o primeiro único

```js contar.js
const contar = (itens) => {
  const quantos = new Map()
  for (const x of itens) quantos.set(x, (quantos.get(x) ?? 0) + 1)
  return quantos
}

const votos = ['uva', 'coco', 'uva', 'menta', 'coco', 'uva']
const quantos = contar(votos)

console.log(quantos)
console.log('mais votado:', [...quantos].reduce((a, b) => (b[1] > a[1] ? b : a))[0])
console.log('primeiro sem repetir:', votos.find((v) => quantos.get(v) === 1))
```

O resultado:

```text saída
Map(3) { 'uva' => 3, 'coco' => 2, 'menta' => 1 }
mais votado: uva
primeiro sem repetir: menta
```

Duas passadas, uma **depois** da outra, continuam sendo O(n).

## Agrupar por uma chave inventada

Palavras com as mesmas letras devem ficar juntas. Qual texto é igual para `roma`, `amor` e `ramo`? As letras **em ordem**:

```js anagramas.js
const chave = (palavra) => [...palavra].sort().join('')

const grupos = Map.groupBy(['roma', 'uva', 'amor', 'ramo', 'vau'], chave)
console.log(chave('roma'), chave('amor'))
console.log([...grupos.values()])
```

O resultado:

```text saída
amor amor
[ [ 'roma', 'amor', 'ramo' ], [ 'uva', 'vau' ] ]
```

## Comparar duas listas

```js listas.js
const ontem = new Set(['Ana', 'Rui', 'Eva'])
const hoje = new Set(['Rui', 'Léo', 'Eva'])

console.log('voltaram:', [...ontem.intersection(hoje)])
console.log('sumiram: ', [...ontem.difference(hoje)])
console.log('novos:   ', [...hoje.difference(ontem)])
```

O resultado:

```text saída
voltaram: [ 'Rui', 'Eva' ]
sumiram:  [ 'Ana' ]
novos:    [ 'Léo' ]
```

## A maior sequência

Qual a maior sequência de números seguidos, em qualquer ordem na lista?

```js sequencia.js
function maiorSequencia(numeros) {
  const todos = new Set(numeros)
  let maior = 0
  for (const n of todos) {
    if (todos.has(n - 1)) continue
    let tamanho = 1
    while (todos.has(n + tamanho)) tamanho++
    maior = Math.max(maior, tamanho)
  }
  return maior
}

console.log(maiorSequencia([100, 4, 200, 1, 3, 2]))
```

O resultado:

```text saída
4
```

O `continue` é o segredo: só se conta a partir de quem **começa** uma sequência. Assim cada número é visitado no máximo duas vezes, e o total fica O(n).

| Pergunta | O que anotar |
| --- | --- |
| Já apareceu? | `Set` com os valores |
| Quantas vezes? | `Map` de valor para contagem |
| Onde estava? | `Map` de valor para posição |
| Quais são parecidos? | `Map` de chave inventada para lista |
| Quem falta para completar? | `Map` com o que já passou |

> [!atencao] Anote depois de perguntar
>
> Em `doisQueSomam`, gravar o número **antes** de testar faria o 8 formar par com ele mesmo quando o alvo é 16. A ordem é: pergunta, depois anota.
