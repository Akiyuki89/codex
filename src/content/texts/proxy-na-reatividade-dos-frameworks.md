> [!definicao]
>
> **Reatividade** é quando uma parte do programa se atualiza sozinha porque um dado de que ela depende mudou. Com um [Proxy](/conceitos/proxy-interceptar-operacoes), dá para descobrir essa dependência sem que ninguém a declare: na **leitura**, anota-se quem leu; na **escrita**, avisa-se quem estava anotado.

> [!analogia] A assinatura da revista
>
> Quem folheia a revista na banca da Bia deixa o nome em um **caderninho**, sem perceber: o ajudante anota "Léo leu a página de preços". No dia em que a página de preços muda, o ajudante abre o caderninho e **entrega a nova só para quem a leu**. Quem só olhou as fotos não é incomodado.

```animacao
caderninho-da-banca-js
```

## As duas metades

```js reativo.js
let lendo = null
const caderno = new WeakMap()

function anotar(alvo, chave) {
  if (!lendo) return
  if (!caderno.has(alvo)) caderno.set(alvo, new Map())
  const paginas = caderno.get(alvo)
  if (!paginas.has(chave)) paginas.set(chave, new Set())
  paginas.get(chave).add(lendo)
}

function avisar(alvo, chave) {
  const leitores = caderno.get(alvo)?.get(chave) ?? []
  for (const efeito of [...leitores]) efeito()
}

export const reativo = (alvo) =>
  new Proxy(alvo, {
    get(alvo, chave, receptor) {
      anotar(alvo, chave)
      return Reflect.get(alvo, chave, receptor)
    },
    set(alvo, chave, valor, receptor) {
      const mudou = !Object.is(alvo[chave], valor)
      const ok = Reflect.set(alvo, chave, valor, receptor)
      if (mudou) avisar(alvo, chave)
      return ok
    },
  })

export function efeito(f) {
  const rodar = () => {
    lendo = rodar
    f()
    lendo = null
  }
  rodar()
}
```

O truque está em `lendo`. Enquanto uma função roda dentro de `efeito`, essa variável diz quem é ela. Cada leitura feita nesse intervalo fica no caderno em nome dela.

```js usar.js
import { reativo, efeito } from './reativo.js'

const loja = reativo({ sabor: 'uva', preco: 8 })

efeito(() => console.log(`cartaz: ${loja.sabor}`))
efeito(() => console.log(`caixa: R$ ${loja.preco}`))

console.log('--- muda o preço')
loja.preco = 9
console.log('--- grava o mesmo preço')
loja.preco = 9
console.log('--- muda o sabor')
loja.sabor = 'coco'
```

O resultado:

```text saída
cartaz: uva
caixa: R$ 8
--- muda o preço
caixa: R$ 9
--- grava o mesmo preço
--- muda o sabor
cartaz: coco
```

Cada mudança acordou **só** quem usava aquele dado. Ninguém escreveu "o cartaz depende do sabor". O programa descobriu ao ler.

Troque o `console.log` por "desenhe de novo este componente" e você tem o coração do Vue 3. Nele, as duas funções se chamam `track` e `trigger`.

## Onde a ligação se perde

```js perde.js
import { reativo, efeito } from './reativo.js'

const loja = reativo({ preco: 8 })

const { preco } = loja
efeito(() => console.log('desestruturado:', preco))
efeito(() => console.log('pelo objeto:', loja.preco))

loja.preco = 9
```

O resultado:

```text saída
desestruturado: 8
pelo objeto: 8
pelo objeto: 9
```

A linha `const { preco } = loja` copiou o número **8** para uma variável comum. Não há Proxy no caminho dela, e ninguém foi anotado. É a pegadinha número um de quem começa no Vue, e por isso ele oferece `toRefs`.

## Quem usa o quê

| Ferramenta | Como percebe a mudança |
| --- | --- |
| Vue 3 | Proxy em objetos, e uma caixa com `.value` para valores soltos |
| Vue 2 | Getters e setters criados em cada propriedade |
| MobX | Proxy, com assinatura na leitura |
| Svelte 5 | Sinais, com Proxy para objetos e listas em `$state` |
| Solid | Sinais, e Proxy nas *stores* |
| Angular | Sinais, lidos com uma chamada de função |
| React | Não percebe: você avisa com `setState`, e ele compara endereços |

O Vue trocou de técnica porque getters e setters só vigiam propriedades que **já existem**. Uma propriedade nova, ou `lista[5] = x`, passava despercebida. O Proxy vê tudo.

## O que falta na miniatura

- **Objetos de dentro.** O Vue embrulha cada um na hora da leitura.
- **Juntar avisos.** Três mudanças seguidas devem desenhar a tela **uma** vez. Os frameworks esperam o fim da tarefa atual e fazem tudo junto.
- **Esquecer.** Se um componente sai da tela, o nome dele precisa sair do caderno. Aqui, ele ficaria para sempre.

> [!nao] O caderno é um WeakMap de propósito
>
> Quando o objeto deixa de ser usado, a página dele no caderno some junto. Com um `Map` comum, a memória só cresceria.

> [!atencao] Leu depois do await, não conta
>
> `lendo` só vale enquanto a função roda de uma vez. Depois de um `await`, a variável já foi limpa, e as leituras seguintes não são anotadas. No Vue, leia os dados reativos **antes** do primeiro `await`.
