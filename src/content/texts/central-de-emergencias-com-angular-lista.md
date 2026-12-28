> [!definicao]
>
> Uma **lista virtual** engana o olho. A barra de rolagem tem o tamanho de cinco mil linhas, mas no HTML existem **vinte e poucas**: as que cabem na tela e uma folga acima e abaixo. Ao rolar, as linhas trocam de conteúdo.

> [!analogia] A letra no karaokê
>
> A música tem oitenta versos. A tela do karaokê mostra **quatro**: o que você canta e os próximos. Ninguém sente falta dos outros. Se todos aparecessem juntos, a letra ficaria ilegível e o aparelho engasgaria.

```animacao
letra-do-karaoke-angular
```

## O painel

```ts src/ui/painel.ts
import { Component, computed, DestroyRef, ElementRef, inject, signal, viewChild, afterNextRender } from '@angular/core'
import { Detalhe } from './detalhe.ts'
import { Linha, NOMES } from './linha.ts'
import { pessoa, usarCentral } from './pecas.ts'

const ALTURA = 44
const FOLGA = 6

@Component({
  selector: 'app-painel',
  imports: [Linha, Detalhe],
  template: `
    <form class="filtros" (submit)="$event.preventDefault()">
      <label>Buscar <input type="search" #texto (input)="filtrar({ texto: texto.value })" /></label>
      <label>
        Nível
        <select #nivel (change)="filtrar({ nivel: +nivel.value })">
          @for (nome of niveis; track $index) {
            <option [value]="$index">{{ nome || 'Todos' }}</option>
          }
        </select>
      </label>
      <label><input type="checkbox" #meus (change)="filtrar({ meus: meus.checked ? pessoa()!.nome : null })" /> Só os meus</label>
      <output>{{ central.visiveis().length }} de {{ central.total() }}</output>
    </form>
    <div class="lista" #lista role="listbox" aria-label="Chamados por urgência" tabindex="0" (scroll)="topo.set(lista.scrollTop)" (keydown)="teclar($event)">
      <div [style.height.px]="central.visiveis().length * altura">
        @for (v of janela(); track v.id) {
          <app-linha
            role="option"
            [id]="v.id"
            [style.transform]="'translateY(' + v.lugar * altura + 'px)'"
            [attr.aria-setsize]="central.visiveis().length"
            [attr.aria-posinset]="v.lugar + 1"
            [attr.aria-selected]="v.id === escolhido()"
            (click)="escolhido.set(v.id)"
          />
        }
      </div>
    </div>
    @defer (when escolhido()) {
      @if (escolhido(); as id) {
        <app-detalhe [id]="id" (fechar)="escolhido.set(null)" />
      }
    } @placeholder {
      <p class="detalhe">Escolha um chamado.</p>
    } @error {
      <p class="detalhe" role="alert">Os detalhes não carregaram. Recarregue a página.</p>
    }
  `,
})
export class Painel {
  readonly central = usarCentral()
  readonly pessoa = pessoa
  readonly niveis = NOMES
  readonly altura = ALTURA
  readonly escolhido = signal<string | null>(null)
  readonly topo = signal(0)
  readonly #alturaDaTela = signal(600)
  private readonly caixa = viewChild.required<ElementRef<HTMLElement>>('lista')

  /** Só as linhas que cabem na tela existem no HTML. */
  readonly janela = computed(() => {
    const primeira = Math.max(0, Math.floor(this.topo() / ALTURA) - FOLGA)
    const quantas = Math.ceil(this.#alturaDaTela() / ALTURA) + FOLGA * 2
    return this.central.visiveis().slice(primeira, primeira + quantas).map((id, i) => ({ id, lugar: primeira + i }))
  })

  constructor() {
    const medidor = new ResizeObserver(([e]) => this.#alturaDaTela.set(e.contentRect.height))
    afterNextRender(() => medidor.observe(this.caixa().nativeElement))
    inject(DestroyRef).onDestroy(() => medidor.disconnect())
  }
  filtrar(parte: Partial<ReturnType<typeof this.central.filtro>>) {
    this.central.filtro.update((f) => ({ ...f, ...parte }))
    this.caixa().nativeElement.scrollTop = 0
  }
  teclar(e: KeyboardEvent) {
    const passo = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (!passo) return
    e.preventDefault()
    const ids = this.central.visiveis()
    const lugar = Math.min(ids.length - 1, Math.max(0, ids.indexOf(this.escolhido() ?? '') + passo))
    this.escolhido.set(ids[lugar] ?? null)
    const caixa = this.caixa().nativeElement
    caixa.scrollTop = Math.min(lugar * ALTURA, Math.max(caixa.scrollTop, (lugar + 1) * ALTURA - caixa.clientHeight))
  }
}
```

O miolo é o `janela`. Três contas simples:

1. **Primeira linha visível**: quanto rolou, dividido pela altura de uma linha.
2. **Quantas cabem**: a altura da caixa dividida pela altura de uma linha.
3. **Folga**: seis a mais para cada lado, para a rolagem rápida não mostrar um vazio.

O `div` de dentro tem a altura da lista inteira. É ele que faz a barra de rolagem parecer certa.

## Quem merece cada parte do crédito

Esta foi a medição mais instrutiva do projeto. Com 200 mudanças por segundo e o processador lento:

| Versão | Tela ocupada |
| --- | --- |
| Ingênua: lista inteira num signal, tudo no HTML | 99% |
| Um signal por chamado, **ainda com tudo no HTML** | 99% |
| Um signal por chamado e só a janela no HTML | 8% |

Os signals fizeram a parte deles: só a linha certa era refeita. Mas cada chamado que sobe empurra milhares de linhas, e o **navegador** precisa reposicionar todas. O Angular não tem como poupar esse trabalho. A janela tem.

## Para quem não usa mouse nem tela

| Atributo | O que o leitor de tela entende |
| --- | --- |
| `role="listbox"` e `role="option"` | É uma lista de onde se escolhe |
| `aria-posinset` e `aria-setsize` | “30 de 5000”, mesmo com vinte no HTML |
| `aria-selected` | Qual está escolhido |

As setas andam pela **ordem verdadeira**, e não pelas linhas que existem no HTML.

## Os detalhes

```ts src/ui/detalhe.ts
import { Component, computed, input, output, signal } from '@angular/core'
import { impedimento, type Acao, type Motivo } from '../dominio/acoes.ts'
import type { Nivel } from '../dominio/chamado.ts'
import { NOMES } from './linha.ts'
import { pessoa, usarCentral } from './pecas.ts'

const BOTOES = [
  { tipo: 'assumir', nome: 'Assumir' },
  { tipo: 'enviar-viatura', nome: 'Enviar viatura' },
  { tipo: 'encerrar', nome: 'Encerrar' },
] as const
const FRASES: Record<Motivo, string> = {
  'ja-tem-dono': 'Outra pessoa assumiu primeiro.',
  'fora-de-hora': 'O chamado já passou desse ponto.',
  'sem-permissao': 'O seu papel não permite isso.',
}

@Component({
  selector: 'app-detalhe',
  host: { class: 'detalhe' },
  template: `
    @if (chamado(); as c) {
      <h2>{{ c.resumo }}, {{ c.bairro }}</h2>
      <p>{{ c.telefone ?? 'Telefone escondido para o seu papel' }}</p>
      <p>Com {{ c.responsavel ?? 'ninguém' }} · {{ c.situacao }}</p>
      <p>
        @for (b of botoes(); track b.tipo) {
          <button [disabled]="enviando()" (click)="agir({ tipo: b.tipo })">{{ b.nome }}</button>
        }
      </p>
      @if (podeReclassificar()) {
        <label>
          Gravidade
          <select #novo [value]="c.gravidade" (change)="agir({ tipo: 'reclassificar', gravidade: nivel(novo.value) })">
            @for (nome of nomes; track $index) {
              @if ($index) {
                <option [value]="$index" [selected]="$index === c.gravidade">{{ nome }}</option>
              }
            }
          </select>
        </label>
      }
    } @else {
      <p>Este chamado foi encerrado.</p>
    }
    <p role="alert">{{ aviso() }}</p>
    <button (click)="fechar.emit()">Fechar</button>
  `,
})
export class Detalhe {
  readonly id = input.required<string>()
  readonly fechar = output()
  readonly nomes = NOMES
  readonly aviso = signal('')
  readonly enviando = signal(false)
  readonly #central = usarCentral()

  readonly chamado = computed(() => {
    this.#central.agora() // o chamado pode sumir da central, e o mapa sozinho não avisa
    return this.#central.item(this.id())?.chamado()
  })
  readonly botoes = computed(() => BOTOES.filter((b) => !impedimento(this.chamado()!, b.tipo, pessoa()!)))
  readonly podeReclassificar = computed(() => !impedimento(this.chamado()!, 'reclassificar', pessoa()!))
  readonly nivel = (texto: string) => Number(texto) as Nivel

  async agir(acao: Acao) {
    this.enviando.set(true)
    this.aviso.set('')
    try {
      const recusa = await this.#central.agir(this.id(), acao)
      if (recusa) this.aviso.set(FRASES[recusa])
    } catch {
      this.aviso.set('Não foi possível confirmar. Veja a situação antes de tentar de novo.')
    }
    this.enviando.set(false)
  }
}
```

Os botões saem da função `impedimento`, a mesma do servidor. E a frase do erro de rede foi escolhida com cuidado: “não foi possível **confirmar**”. O pedido pode ter chegado e só a resposta ter se perdido. Dizer “falhou” seria um chute.

> [!nao] Usar a posição como `track`
>
> Com `track $index`, a linha 3 é sempre a mesma peça, e recebe os dados de outro chamado quando a ordem muda. O foco e o que a pessoa estava lendo pulam para outro caso. Use o `id`.

> [!atencao] Pronto ou feito em casa
>
> O [Angular CDK](/conceitos/angular-cdk) tem uma lista virtual testada por muita gente. Fizemos a nossa para mostrar o mecanismo e porque todas as linhas têm a mesma altura. Com alturas diferentes, vá direto ao CDK.
