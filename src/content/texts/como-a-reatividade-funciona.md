> [!definicao]
>
> Por dentro, a reatividade são **duas ações**: **anotar** quem leu o dado (*track*) e **avisar** os anotados quando ele muda (*trigger*). Ler e escrever passam por um ponto que o Vue controla.

> [!analogia] A banca de jornal
>
> Quem compra a revista deixa o nome num caderninho: “me avise quando sair a próxima”. Saiu a edição nova, o jornaleiro abre o caderno e **liga para cada nome**. Quem nunca passou na banca não recebe ligação.

```animacao
caderno-do-jornaleiro-vuejs
```

## Um ref feito em casa

Vinte linhas bastam para ver o mecanismo:

```ts mini-ref.ts
type Efeito = () => void

let efeitoAtual: Efeito | null = null

export function meuRef<T>(inicial: T) {
  let valor = inicial
  const anotados = new Set<Efeito>()

  return {
    get value() {
      if (efeitoAtual) anotados.add(efeitoAtual)
      return valor
    },
    set value(novo: T) {
      if (Object.is(novo, valor)) return
      valor = novo
      anotados.forEach((efeito) => efeito())
    },
  }
}

export function meuEfeito(efeito: Efeito) {
  efeitoAtual = efeito
  efeito()
  efeitoAtual = null
}
```

Usando:

```ts usando.ts
import { meuEfeito, meuRef } from './mini-ref'

const regas = meuRef(0)

meuEfeito(() => console.log('Regas:', regas.value))

regas.value = 1
regas.value = 1
regas.value = 2
```

```text Saída
Regas: 0
Regas: 1
Regas: 2
```

**O que aconteceu**

```fluxo
meuEfeito se apresenta como o leitor da vez
Ele lê regas.value
O get anota: este efeito depende de mim
Alguém escreve em regas.value
O set chama cada anotado
```

A tela de um componente é um desses efeitos. Desenhar **lê** os dados, e por isso o Vue sabe quais redesenhos cada dado pede.

## Por que existe o .value

O JavaScript não oferece como vigiar uma variável solta: `regas = 1` não avisa ninguém. Já a leitura e a escrita de uma **propriedade** podem passar por uma função. O `.value` é essa propriedade.

## E o reactive?

Ele usa o **Proxy**, um recurso do JavaScript que põe um intermediário em volta do objeto. Toda leitura e toda escrita de qualquer campo passam por ele:

```ts mini-reactive.ts
const original = { nome: 'Jiboia' }

const vigiado = new Proxy(original, {
  get(alvo, campo, dono) {
    console.log('leu', String(campo))
    return Reflect.get(alvo, campo, dono)
  },
  set(alvo, campo, novo, dono) {
    console.log('mudou', String(campo), 'para', novo)
    return Reflect.set(alvo, campo, novo, dono)
  },
})

vigiado.nome = 'Cacto'
console.log(vigiado.nome)
```

```text Proxy
mudou nome para Cacto
leu nome
Cacto
```

Agora as [armadilhas do reactive](/conceitos/reactive-no-vue) fazem sentido. Ao desmontar, você lê uma vez e leva o valor embora. A partir dali, ninguém passa pelo intermediário.

## O que o Vue acrescenta

O nosso brinquedo tem falhas que o Vue resolve:

- **Agrupa**: várias mudanças seguidas geram [um só redesenho](/conceitos/nexttick).
- **Reanota** a cada execução, então um caminho abandonado deixa de disparar.
- **Encadeia**: um [computed](/conceitos/computed-no-vue) é leitor e dado ao mesmo tempo, e só avisa adiante se o resultado mudou.
- **Limpa**: quando o componente some, os efeitos dele saem dos cadernos.

## Ver com os próprios olhos

O `watchEffect` aceita `onTrack` e `onTrigger`, chamados quando um dado é anotado e quando dispara. Funcionam só no desenvolvimento e respondem à pergunta “por que isto rodou?”:

```ts investigar.ts
import { ref, watchEffect } from 'vue'

const regas = ref(0)

watchEffect(() => regas.value, {
  flush: 'sync',
  onTrack: (e) => console.log('anotou:', e.key),
  onTrigger: (e) => console.log('disparou:', e.key, 'agora vale', e.newValue),
})

regas.value = 7
```

```text Investigar
anotou: value
disparou: value agora vale 7
anotou: value
```

> [!atencao] Leitura fora de efeito não anota
>
> Um `console.log(regas.value)` solto no script lê e segue a vida. Anotação só acontece **durante** um efeito: o desenho da tela, um computed, um watch.
