> [!definicao]
>
> Um chamado “Atenção” que espera vinte minutos sem viatura vira “Urgente”. Oito minutos depois, vira “Risco de morte”. **Nenhuma mensagem chega avisando.** É o tempo que muda a resposta, e tempo não dispara evento.

> [!analogia] O padeiro e o despertador
>
> O padeiro tem quarenta pães no forno, cada um com a sua hora. Ele não abre o forno a cada segundo para conferir os quarenta. Olha a lista, acha **o próximo que fica pronto** e arma o despertador. Quando toca, tira aquele pão e arma de novo.

```animacao
padeiro-e-despertador-angular
```

## O jeito comum e o nosso

| | A cada segundo | Com despertador |
| --- | --- | --- |
| Quando trabalha | Sempre | Na hora em que algo muda |
| O que calcula | Os cinco mil | Só os que venceram |
| O que ordena | A lista inteira | Tira e põe um item |
| Atraso máximo | Um segundo | Quase nenhum |

## A fila

```ts src/dominio/fila.ts
import { prioridade, type Chamado, type Nivel } from './chamado.ts'

/** Uma lista sempre em ordem. A busca corta a lista ao meio: treze olhadas bastam para cinco mil itens. */
export class ListaEmOrdem<T> {
  readonly itens: T[] = []
  readonly #comparar: (a: T, b: T) => number
  constructor(comparar: (a: T, b: T) => number) {
    this.#comparar = comparar
  }
  #lugar(item: T) {
    let [de, ate] = [0, this.itens.length]
    while (de < ate) {
      const meio = (de + ate) >> 1
      if (this.#comparar(this.itens[meio], item) < 0) de = meio + 1
      else ate = meio
    }
    return de
  }
  por(item: T) {
    this.itens.splice(this.#lugar(item), 0, item)
  }
  tirar(item: T) {
    const i = this.#lugar(item)
    if (this.itens[i] === item) this.itens.splice(i, 1)
  }
}

export type Ficha = { id: string; nivel: Nivel; abertoEm: number; mudaEm: number }

/** Duas listas com as mesmas fichas: uma por urgência, para a tela; outra pela hora em que cada nível muda. */
export class Fila {
  readonly #fichas = new Map<string, Ficha>()
  readonly #urgencia = new ListaEmOrdem<Ficha>((a, b) => b.nivel - a.nivel || a.abertoEm - b.abertoEm || (a.id < b.id ? -1 : +(a.id > b.id)))
  readonly #despertador = new ListaEmOrdem<Ficha>((a, b) => a.mudaEm - b.mudaEm || (a.id < b.id ? -1 : +(a.id > b.id)))

  /** Põe ou muda de lugar. Devolve o nível em que o chamado ficou. */
  por(c: Chamado, agora: number): Nivel {
    this.tirar(c.id)
    const ficha = { id: c.id, abertoEm: c.abertoEm, ...prioridade(c, agora) }
    this.#fichas.set(c.id, ficha)
    this.#urgencia.por(ficha)
    if (ficha.mudaEm < Infinity) this.#despertador.por(ficha)
    return ficha.nivel
  }
  tirar(id: string) {
    const ficha = this.#fichas.get(id)
    if (!ficha) return
    this.#fichas.delete(id)
    this.#urgencia.tirar(ficha)
    this.#despertador.tirar(ficha)
  }
  /** Quem já passou da hora de subir. */
  atrasados(agora: number): string[] {
    const fim = this.#despertador.itens.findIndex((f) => f.mudaEm > agora)
    return this.#despertador.itens.slice(0, fim < 0 ? undefined : fim).map((f) => f.id)
  }
  get proximaMudanca() {
    return this.#despertador.itens[0]?.mudaEm ?? Infinity
  }
  ids() {
    return this.#urgencia.itens.map((f) => f.id)
  }
}
```

Três ideias:

1. **Procurar cortando ao meio.** `#lugar` olha o item do meio e descarta a metade que não serve. De cinco mil para um, bastam treze olhadas. É a *busca binária*.
2. **A mesma estrutura, duas vezes.** Uma lista em ordem de urgência serve à tela. Outra, em ordem de “hora de mudar”, serve ao despertador. O primeiro item dela é sempre o próximo a vencer.
3. **A ficha é uma cópia.** A ordem usa o nível **do momento em que a ficha foi feita**. Se a lista lesse o nível de agora, ele mudaria por baixo, e a busca ao meio se perderia.

O último critério de desempate é o `id`. Sem ele, dois chamados iguais não teriam lugar certo, e `tirar` poderia remover o errado.

## O relógio

```ts src/infra/navegador.ts
import type { Despacho, Tempo } from '../aplicacao/portas.ts'

export const tempoDoNavegador: Tempo = {
  agora: () => Date.now(),
  noProximoQuadro(fazer) {
    // Numa aba escondida o requestAnimationFrame não toca nunca, e a caixa cresceria sem parar.
    let feito = false
    const uma = () => {
      if (feito) return
      feito = true
      clearTimeout(reserva)
      fazer()
    }
    const reserva = setTimeout(uma, 1_000)
    requestAnimationFrame(uma)
  },
  acordar(quando, fazer) {
    const relogio = setTimeout(fazer, Math.min(Math.max(0, quando - Date.now()), 2 ** 31 - 1))
    return () => clearTimeout(relogio)
  },
}

export const despachoPelaRede: Despacho = {
  async agir(id, acao) {
    const res = await fetch(`/api/chamados/${id}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(acao),
    })
    if (!res.ok && res.status !== 409 && res.status !== 403) throw new Error(`O servidor respondeu ${res.status}`)
    return res.json()
  },
}
```

O `noProximoQuadro` esconde uma armadilha. O `requestAnimationFrame` **não toca numa aba escondida**. As notícias se acumulariam por horas, até a pessoa voltar. A reserva de um segundo cuida disso.

## Quanto tempo faz

O texto “há 12 min” também depende do relógio, e mora no componente da linha:

```ts src/ui/linha.ts
import { Component, computed, input } from '@angular/core'
import { usarCentral } from './pecas.ts'

export const NOMES = ['', 'Pode esperar', 'Atenção', 'Urgente', 'Risco de morte']

@Component({
  selector: 'app-linha',
  template: `
    @let c = item().chamado();
    <strong class="nivel" [attr.data-nivel]="item().nivel()">{{ nomes[item().nivel()] }}</strong>
    <span>{{ c.resumo }}</span>
    <span>{{ c.bairro }}</span>
    <span>{{ espera() }}</span>
    <span>{{ c.responsavel ?? 'sem ninguém' }}</span>
  `,
})
export class Linha {
  readonly id = input.required<string>()
  readonly nomes = NOMES
  readonly #central = usarCentral()
  readonly item = computed(() => this.#central.item(this.id())!)
  /** O relógio anda a toda hora, mas este texto só muda de minuto em minuto. */
  readonly espera = computed(() => `há ${Math.max(0, Math.floor((this.#central.agora() - this.item().chamado().abertoEm) / 60_000))} min`)
}
```

O `agora` muda a toda hora, e o `computed` refaz a conta. Mas se o resultado continua “há 12 min”, o Angular **não toca na tela**. Um signal que recebe o mesmo valor não avisa ninguém.

## O relógio errado

O computador da mesa pode estar dez minutos adiantado. Se usássemos a hora dele, todos os chamados pareceriam mais velhos, e uma mesa veria urgências que a outra não vê. O servidor manda a hora dele em cada pulso, e a central guarda **a diferença**.

```ts testes/regras.test.ts
for (const relogioErrado of [0, 10 * MINUTO]) {
  test(`os chamados sobem sozinhos, com o relógio da mesa ${relogioErrado ? 'dez minutos errado' : 'certo'}`, () => {
    const { central, falar, pintar, andar } = montar({ relogioErrado })
    falar(foto([novo('calmo'), novo('grave', { gravidade: 3, abertoEm: 1 })]))
    pintar()
    assert.deepEqual(central.visiveis(), ['grave', 'calmo'])
    andar(8 * MINUTO)
    assert.equal(central.item('grave')!.nivel(), 3) // falta um milésimo de segundo
    andar(8 * MINUTO + 1)
    assert.equal(central.item('grave')!.nivel(), 4)
    andar(68 * MINUTO)
    assert.equal(central.item('calmo')!.nivel(), 4)
    assert.deepEqual(central.visiveis(), ['calmo', 'grave']) // mesmo nível: vale quem espera há mais tempo
```

O teste roda duas vezes, com o relógio certo e com ele errado. Os chamados sobem no mesmo instante.

> [!nao] Ordenar dentro do template
>
> Chamar `ordenar(lista)` no HTML refaz tudo a cada atualização da tela, mesmo quando a mudança foi em outro canto. Guarde a ordem pronta e mexa só no item que mudou.

> [!atencao] Existe estrutura mais rápida
>
> Livros de algoritmos usariam um *heap* para o despertador. Com cinco mil itens, mover um pedaço de lista leva microssegundos, e o código fica com metade do tamanho. Com um milhão, a conversa muda.
