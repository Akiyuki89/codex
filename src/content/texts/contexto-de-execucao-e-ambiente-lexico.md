> [!definicao]
>
> **Contexto de execução** é a mesa de trabalho que o motor monta a cada chamada de função: as variáveis dela, o `this` e a linha em que parou. **Ambiente léxico** é a parte dessa mesa que guarda os nomes, com uma ligação para o ambiente **de fora**.

> [!analogia] Uma mesa para cada tarefa
>
> Cada pedido ganha uma **mesa limpa**, com os potes daquele pedido. Precisa de algo que não está na mesa? Olhe a **bancada** da cozinha. Não está lá? Olhe o **estoque** da loja. Nunca ao contrário: o estoque não vem espiar a sua mesa. Terminou o pedido, a mesa é limpa.

```animacao
mesa-da-tarefa-js
```

## Procurar de dentro para fora

```js busca.js
const loja = 'Bia'

function abrir() {
  const turno = 'manhã'

  function atender(cliente) {
    return `${cliente}, turno da ${turno}, loja da ${loja}`
  }

  return atender('Léo')
}

console.log(abrir())
```

O resultado:

```text saída
Léo, turno da manhã, loja da Bia
```

**A busca pelo nome loja**

```fluxo
Mesa de atender | Só tem cliente
Mesa de abrir | Tem turno e atender
Arquivo | Achei: loja é 'Bia'
Global | Nem precisou chegar aqui
```

O caminho de fora para dentro não existe. `abrir` não enxerga `cliente`.

## Cada chamada, uma mesa nova

```js mesas.js
function contar(ate) {
  let soma = 0
  for (let i = 1; i <= ate; i++) soma += i
  return soma
}

console.log(contar(3), contar(10), contar(3))
```

O resultado:

```text saída
6 55 6
```

O `soma` da primeira chamada não atrapalha a segunda. Cada mesa tem o **seu**.

## Léxico: vale onde foi escrita

Esta é a parte que surpreende. De qual `preco` a função fala?

```js lexico.js
const preco = 8

function mostrar() {
  return preco
}

function promocao() {
  const preco = 5
  return mostrar()
}

console.log(promocao())
```

O resultado:

```text saída
8
```

`mostrar` foi **chamada** dentro de `promocao`, mas foi **escrita** no arquivo. Ela procura nos lugares em volta de onde foi escrita. "Léxico" quer dizer isto: decidido pelo **texto** do código.

## O mesmo nome em dois andares

```js sombra.js
const sabor = 'uva'

function dentro() {
  const sabor = 'coco'
  return sabor
}

console.log(dentro(), sabor)
```

O resultado:

```text saída
coco uva
```

O de dentro **faz sombra** no de fora, mas não o altera. A busca para no primeiro que encontra.

| Palavra | O que é |
| --- | --- |
| Contexto de execução | A mesa da chamada atual |
| Ambiente léxico | Os nomes daquela mesa e o caminho para fora |
| Cadeia de escopos | A sequência de mesas a percorrer |
| Sombra (*shadowing*) | Nome repetido em um andar mais interno |

> [!atencao] this não segue essa regra
>
> Variáveis dependem de onde a função foi **escrita**. O `this` de uma `function` depende de como ela foi **chamada**. São duas regras opostas, e misturá-las é a origem de muita confusão.
