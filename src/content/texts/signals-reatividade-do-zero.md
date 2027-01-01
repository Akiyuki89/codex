> [!definicao]
>
> Um **sinal** (*signal*) é uma **caixa com um valor** que lembra quem o leu. Ao trocar o valor, ela avisa essas pessoas. Com mais duas peças, o valor **calculado** (*computed*) e o **efeito** (*effect*), dá para montar programas que se atualizam sozinhos.

> [!analogia] A planilha
>
> Na planilha da Bia, `A1` é o preço e `A2` é a quantidade. `A3` tem a fórmula `A1 * A2`. Ela muda o `A1`, e o `A3` **se refaz sozinho**. Ninguém mandou recalcular. `A1` e `A2` são **sinais**. `A3` é um **calculado**. E o gráfico ao lado, que se redesenha quando `A3` muda, é um **efeito**.

```animacao
planilha-da-bia-js
```

## As três peças

```js sinais.js
let atual = null

export function sinal(valor) {
  const leitores = new Set()
  return {
    get valor() {
      if (atual) leitores.add(atual)
      return valor
    },
    set valor(novo) {
      if (Object.is(novo, valor)) return
      valor = novo
      for (const leitor of [...leitores]) leitor()
    },
  }
}

export function efeito(f) {
  const rodar = () => {
    const anterior = atual
    atual = rodar
    try {
      f()
    } finally {
      atual = anterior
    }
  }
  rodar()
}

export function calculado(f) {
  const s = sinal()
  efeito(() => (s.valor = f()))
  return {
    get valor() {
      return s.valor
    },
  }
}
```

Não há Proxy aqui: um getter e um setter dão conta, porque existe **uma** propriedade só. E veja que `calculado` é feito com as outras duas: um sinal que um efeito mantém em dia.

## A planilha em funcionamento

```js planilha.js
import { sinal, calculado, efeito } from './sinais.js'

const preco = sinal(8)
const bolas = sinal(2)
const total = calculado(() => preco.valor * bolas.valor)

efeito(() => console.log('total:', total.valor))

bolas.valor = 3
preco.valor = 10
preco.valor = 10
```

O resultado:

```text saída
total: 16
total: 24
total: 30
```

A última linha gravou o mesmo valor, e nada rodou. Passo a passo, com `bolas.valor = 3`:

**O que acontece**

```fluxo
bolas muda | avisa quem o leu: a fórmula do total
total se refaz | 8 vezes 3, dá 24
total mudou | avisa quem o leu: o efeito
efeito roda | mostra o novo total
```

## Dependências que mudam

Ninguém declara o que usa. A lista se forma **na execução**, e por isso acompanha os desvios do código:

```js desvio.js
import { sinal, efeito } from './sinais.js'

const mostrarPreco = sinal(false)
const preco = sinal(8)

efeito(() => {
  console.log(mostrarPreco.valor ? `R$ ${preco.valor}` : 'preço escondido')
})

console.log('muda o preço:')
preco.valor = 9
console.log('liga:')
mostrarPreco.valor = true
console.log('muda o preço:')
preco.valor = 10
```

O resultado:

```text saída
preço escondido
muda o preço:
liga:
R$ 9
muda o preço:
R$ 10
```

Na primeira mudança de preço, **nada** aconteceu: o efeito não tinha lido `preco` ainda.

## Um valor errado no meio do caminho

A miniatura tem um defeito conhecido, chamado *glitch*:

```js glitch.js
import { sinal, calculado, efeito } from './sinais.js'

const n = sinal(1)
const dobro = calculado(() => n.valor * 2)
const triplo = calculado(() => n.valor * 3)

efeito(() => console.log(`${n.valor}: ${dobro.valor} e ${triplo.valor}`))
console.log('---')
n.valor = 2
```

O resultado:

```text saída
1: 2 e 3
---
2: 4 e 3
2: 4 e 6
2: 4 e 6
```

Uma mudança, três linhas, e a primeira delas é uma **mentira**: mostra o 2 com o triplo de 1. O `dobro` se refez e avisou antes de o `triplo` se refazer. As bibliotecas de verdade primeiro **marcam** tudo o que ficou velho e só depois recalculam, uma vez, na ordem certa.

## Nas bibliotecas

| | Criar | Ler | Gravar |
| --- | --- | --- | --- |
| Preact Signals | `signal(8)` | `s.value` | `s.value = 9` |
| Angular | `signal(8)` | `s()` | `s.set(9)` |
| Solid | `createSignal(8)` | `s()` | `setS(9)` |
| Vue | `ref(8)` | `s.value` | `s.value = 9` |
| Svelte 5 | `$state(8)` | `s` | `s = 9` |

O comitê do JavaScript estuda uma base comum, para que elas conversem entre si. Em janeiro de 2027 a proposta estava no **estágio 1**, o de discussão. Não a espere no navegador tão cedo.

> [!nao] Por que não redesenhar tudo?
>
> O React roda de novo o componente e compara. Os sinais vão direto ao ponto que mudou. Com muitas atualizações pequenas e rápidas, a segunda ideia faz menos trabalho. Com telas comuns, as duas são rápidas.

> [!atencao] Gravar dentro de um efeito pode não ter fim
>
> `efeito(() => (n.valor = n.valor + 1))` lê e grava o mesmo sinal: cada gravação acorda o próprio efeito. Nesta miniatura, a pilha estoura. Se um valor depende de outro, use `calculado`, e deixe os efeitos para falar com o mundo de fora.
