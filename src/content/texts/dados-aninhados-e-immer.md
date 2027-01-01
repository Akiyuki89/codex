> [!definicao]
>
> **Dados aninhados** são objetos dentro de objetos. Mudar um valor lá no fundo sem mutar exige copiar **todos os andares do caminho**. O **Immer** é uma biblioteca que faz essas cópias por você: entrega um **rascunho**, deixa você escrever nele e devolve a versão nova.

> [!analogia] Trocar a lâmpada do terceiro andar
>
> O prédio da Bia é tombado: não se pode mexer nele, só construir **outro igual**. Para trocar uma lâmpada no terceiro andar, seria preciso erguer o térreo, o primeiro, o segundo e o terceiro de novo. Os **quartos do lado**, que não mudaram, podem ser reaproveitados. O Immer é o arquiteto que recebe a planta **rabiscada a lápis** e constrói só o que você riscou.

```animacao
trocar-a-lampada-js
```

## O trabalho à mão

```js mao.js
const loja = {
  nome: 'Sorveteria da Bia',
  cardapio: {
    frutas: { uva: { preco: 8 }, coco: { preco: 9 } },
    cremes: { nata: { preco: 10 } },
  },
}

const nova = {
  ...loja,
  cardapio: {
    ...loja.cardapio,
    frutas: {
      ...loja.cardapio.frutas,
      uva: { ...loja.cardapio.frutas.uva, preco: 7 },
    },
  },
}

console.log(loja.cardapio.frutas.uva.preco, nova.cardapio.frutas.uva.preco)
console.log('cremes reaproveitados?', loja.cardapio.cremes === nova.cardapio.cremes)
```

O resultado:

```text saída
8 7
cremes reaproveitados? true
```

Está certo, e é cansativo. Quatro andares de `...` para mudar um número. Esquecer um deles apaga dados ou altera o original.

## Copiar tudo resolve?

`structuredClone(loja)` dá uma cópia completa, e aí você muda à vontade:

```js clone.js
const loja = { frutas: { uva: 8 }, cremes: { nata: 10 } }

const nova = structuredClone(loja)
nova.frutas.uva = 7

console.log(loja.frutas.uva, nova.frutas.uva)
console.log('cremes reaproveitados?', loja.cremes === nova.cremes)
```

O resultado:

```text saída
8 7
cremes reaproveitados? false
```

O original ficou inteiro. Mas **tudo** foi copiado, até o que não mudou. Quem compara endereços vai achar que a loja inteira é nova, e a tela toda será refeita.

## A ideia do rascunho

O Immer resolve com uma função chamada `produce`. Vamos construir uma miniatura, para ver que não há mágica. Ela usa um [Proxy](/conceitos/proxy-interceptar-operacoes), um objeto que fica na frente de outro e percebe cada leitura e cada escrita:

```js produzir.js
function rascunhoDe(base, avisar) {
  let atual = base

  function gravar(chave, valor) {
    atual = { ...atual, [chave]: valor }
    avisar(atual)
  }

  return new Proxy(base, {
    get(_, chave) {
      const valor = atual[chave]
      if (typeof valor !== 'object' || valor === null) return valor
      return rascunhoDe(valor, (novo) => gravar(chave, novo))
    },
    set(_, chave, valor) {
      gravar(chave, valor)
      return true
    },
  })
}

export function produzir(base, receita) {
  let resultado = base
  receita(rascunhoDe(base, (novo) => (resultado = novo)))
  return resultado
}
```

Ao **ler** um objeto de dentro, ela devolve outro rascunho. Ao **escrever**, faz a cópia daquele andar e avisa o andar de cima, que se copia também, até o térreo.

```js usar.js
import { produzir } from './produzir.js'

const loja = {
  cardapio: {
    frutas: { uva: { preco: 8 }, coco: { preco: 9 } },
    cremes: { nata: { preco: 10 } },
  },
}

const nova = produzir(loja, (r) => {
  r.cardapio.frutas.uva.preco = 7
})

console.log(loja.cardapio.frutas.uva.preco, nova.cardapio.frutas.uva.preco)
console.log('cremes reaproveitados?', loja.cardapio.cremes === nova.cardapio.cremes)
console.log('nada mudou, mesmo objeto?', produzir(loja, () => {}) === loja)
```

O resultado:

```text saída
8 7
cremes reaproveitados? true
nada mudou, mesmo objeto? true
```

A escrita parece uma mutação comum, e o original ficou como estava.

## Com o Immer de verdade

A nossa miniatura só entende objetos comuns. A biblioteca cuida também de listas e remoções, aceita `Map` e `Set` com uma linha de configuração, e congela o resultado para ninguém mutá-lo sem querer. Este trecho segue a documentação dela e **não foi executado** aqui:

```js
import { produce } from 'immer'

const nova = produce(loja, (r) => {
  r.cardapio.frutas.uva.preco = 7
  r.pedidos.push({ cliente: 'Léo' })
  delete r.cardapio.cremes
})
```

O Redux Toolkit já traz o Immer embutido: é por isso que, nos "slices" dele, o código parece mutar o estado.

| Jeito | Escrita | O que não mudou é reaproveitado? |
| --- | --- | --- |
| Spread à mão | Longa, um `...` por andar | Sim |
| `structuredClone` | Curta | Não |
| Immer | Curta | Sim |

> [!nao] Antes da biblioteca, achate
>
> Se você vive mudando coisas no quarto andar, talvez o formato seja o problema. Guardar os itens em um mapa por identificador, `{ uva: {...}, coco: {...} }`, com um andar só, costuma dispensar a ferramenta.

> [!atencao] Escreva no rascunho, ou devolva um novo
>
> No Immer, a receita **ou** altera o rascunho **ou** devolve um valor novo. Fazer as duas coisas dá erro. E uma seta sem chaves devolve sem querer: `(r) => r.lista.push(1)` retorna o novo tamanho da lista. Use chaves.
