> [!definicao]
>
> Um **signal** é um valor que sabe quem o leu. Quando muda, avisa só esses leitores. A pergunta de projeto é: **um signal para a lista inteira, ou um para cada item?** Com cinco mil itens, a resposta muda tudo.

> [!analogia] O carteiro do prédio
>
> O carteiro não toca o interfone geral gritando “chegou carta!”. Ele põe cada envelope **na caixinha do apartamento certo**. E não faz uma viagem por carta: junta as da manhã e **sobe uma vez só**. Quem não recebeu nada nem fica sabendo que ele passou.

```animacao
carteiro-do-predio-angular
```

## A central

```ts src/aplicacao/central.ts
import { computed, signal, type Signal, type WritableSignal } from '@angular/core'
import type { Acao, Motivo } from '../dominio/acoes.ts'
import type { Chamado, Nivel } from '../dominio/chamado.ts'
import { Fila } from '../dominio/fila.ts'
import type { Despacho, Linha, Recado, Sinal, Tempo } from './portas.ts'

export type Item = { chamado: Signal<Chamado>; nivel: Signal<Nivel> }
export type Filtro = { texto: string; nivel: number; meus: string | null }

export function criarCentral({ linha, despacho, tempo }: { linha: Linha; despacho: Despacho; tempo: Tempo }) {
  type Vivo = { chamado: WritableSignal<Chamado>; nivel: WritableSignal<Nivel> }
  const itens = new Map<string, Vivo>()
  let fila = new Fila()
  const ordem = signal<readonly string[]>([])
  const sinal = signal<Sinal>('ligando')
  const agora = signal(tempo.agora())
  const filtro = signal<Filtro>({ texto: '', nivel: 0, meus: null })

  let marca = ''
  let desvio = 0 // relógio do servidor menos o nosso
  let caixa: Recado[] = []
  let desligar: (() => void)[] = []
  let cancelarDespertador = () => {}

  const horaCerta = () => tempo.agora() + desvio

  function guardar(c: Chamado) {
    const vivo = itens.get(c.id)
    if (vivo && c.versao < vivo.chamado().versao) return // notícia velha, chegada depois
    if (c.situacao === 'encerrado') {
      fila.tirar(c.id)
      itens.delete(c.id)
      return
    }
    const nivel = fila.por(c, horaCerta())
    if (vivo) {
      vivo.chamado.set(c)
      vivo.nivel.set(nivel)
    } else itens.set(c.id, { chamado: signal(c), nivel: signal(nivel) })
  }

  /** Quem esperou demais sobe de nível, e só ele. Depois marcamos a hora do próximo. */
  function subirNiveis() {
    for (const id of fila.atrasados(horaCerta())) {
      const vivo = itens.get(id)!
      vivo.nivel.set(fila.por(vivo.chamado(), horaCerta()))
    }
    cancelarDespertador()
    if (fila.proximaMudanca < Infinity) cancelarDespertador = tempo.acordar(fila.proximaMudanca - desvio, mostrar)
  }

  function mostrar() {
    subirNiveis()
    ordem.set(fila.ids())
    agora.set(horaCerta())
  }

  /** Tudo o que chegou desde o último quadro entra de uma vez, e a tela muda uma vez só. */
  function abrirCaixa() {
    const recados = caixa
    caixa = []
    for (const r of recados) {
      if (r.tipo !== 'mudou') desvio = r.agora - tempo.agora()
      if (r.tipo === 'pulso') continue
      marca = r.marca
      if (r.tipo === 'fotografia') {
        // Uma fotografia substitui tudo: o servidor pode ter recomeçado do zero.
        itens.clear()
        fila = new Fila()
      }
      r.chamados.forEach(guardar)
    }
    mostrar()
  }

  return {
    sinal: sinal.asReadonly(),
    agora: agora.asReadonly(),
    filtro,
    total: computed(() => ordem().length),
    visiveis: computed(() => {
      const { texto, nivel, meus } = filtro()
      if (!texto && !nivel && !meus) return ordem()
      const busca = texto.toLocaleLowerCase()
      return ordem().filter((id) => {
        const { chamado, nivel: atual } = itens.get(id)!
        const c = chamado()
        return (!nivel || atual() === nivel) && (!meus || c.responsavel === meus) && `${c.resumo} ${c.bairro}`.toLocaleLowerCase().includes(busca)
      })
    }),
    item: (id: string): Item | undefined => itens.get(id),
    todos: () => ordem().map((id) => itens.get(id)!),

    ligar() {
      desligar.push(
        linha.ligar({
          desdeOnde: () => marca,
          receber(recado) {
            if (caixa.push(recado) === 1) tempo.noProximoQuadro(abrirCaixa)
          },
          mudou: (s) => sinal.set(s),
        }),
      )
    },
    /** Quem sai leva tudo embora: a próxima pessoa pode ter outro papel. */
    desligar() {
      desligar.forEach((parar) => parar())
      desligar = []
      cancelarDespertador()
      itens.clear()
      fila = new Fila()
      caixa = []
      marca = ''
      ordem.set([])
      sinal.set('ligando')
    },
    /** Aqui a tela espera. Dizer “é seu” antes da hora mandaria duas viaturas, ou nenhuma. */
    async agir(id: string, acao: Acao): Promise<Motivo | null> {
      const { chamado, recusa } = await despacho.agir(id, acao)
      guardar(chamado)
      mostrar()
      return recusa
    },
  }
}

export type Central = ReturnType<typeof criarCentral>
```

Leia nesta ordem:

1. **`itens`** é um `Map` comum, com um par de signals para cada chamado: os dados e o nível. O nível fica separado porque muda sozinho, sem que os dados mudem.
2. **`ordem`** é um signal com a lista de `id`. A tela usa essa lista para saber **quem** mostrar, e cada linha busca os próprios dados.
3. **`receber`** só guarda na caixa. O trabalho acontece em `abrirCaixa`, uma vez por quadro.
4. **`guardar`** compara versões. A resposta de um clique e a notícia geral viajam por caminhos diferentes, e a mais velha pode chegar depois.
5. **`desligar`** esvazia tudo. A próxima pessoa nesta mesa pode ter outro papel.

| O que mudou | Quem acorda |
| --- | --- |
| O responsável do chamado 7 | A linha 7, se estiver na tela |
| Um chamado novo | A lista de `id` e a janela visível |
| Passaram alguns segundos | O texto “há X min” das linhas visíveis |

## Por que não ser otimista

Em muitos aplicativos, a tela responde antes do servidor e conserta depois se der errado. É ótimo para curtir uma foto. Aqui, dizer “é seu” a duas pessoas por um segundo faz **duas viaturas saírem, ou nenhuma**. O `agir` espera a resposta, e o botão fica desligado enquanto isso.

## Um resumo que se mantém sozinho

A tela da supervisão soma tudo por bairro, e é só um `computed` em cima dos mesmos signals:

```ts src/ui/supervisao.ts
import { Component, computed } from '@angular/core'
import { NOMES } from './linha.ts'
import { usarCentral } from './pecas.ts'

@Component({
  selector: 'app-supervisao',
  template: `
    <h2>Chamados abertos por bairro</h2>
    <table>
      <thead>
        <tr>
          <th scope="col">Bairro</th>
          @for (nome of niveis; track nome) {
            <th scope="col">{{ nome }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (linha of linhas(); track linha.bairro) {
          <tr>
            <th scope="row">{{ linha.bairro }}</th>
            @for (n of linha.contagem; track $index) {
              <td>{{ n }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class Supervisao {
  readonly #central = usarCentral()
  readonly niveis = NOMES.slice(1)
  readonly linhas = computed(() => {
    const porBairro = new Map<string, number[]>()
    for (const { chamado, nivel } of this.#central.todos()) {
      const { bairro } = chamado()
      if (!porBairro.has(bairro)) porBairro.set(bairro, [0, 0, 0, 0])
      porBairro.get(bairro)![nivel() - 1]++
    }
    return [...porBairro].map(([bairro, contagem]) => ({ bairro, contagem })).sort((a, b) => a.bairro.localeCompare(b.bairro))
  })
}
```

Ninguém manda recalcular. Esta tela lê os cinco mil chamados, então trabalha a cada mudança, e isso só acontece **enquanto ela está aberta**.

## O teste que provoca

Trezentas notícias do mesmo chamado, de trás para a frente, dentro de um quadro só:

```ts testes/regras.test.ts
test('trezentos recados no mesmo quadro mudam a tela uma vez, e notícia velha não volta no tempo', () => {
  const { central, falar, pintar } = montar()
  falar(foto([novo('1')]))
  pintar()
  const antes = central.visiveis()
  for (let versao = 300; versao > 1; versao--) falar({ tipo: 'mudou', marca: `a:${versao}`, chamados: [novo('1', { versao, resumo: `v${versao}` })] })
  assert.equal(central.visiveis(), antes)
  pintar()
  assert.equal(central.item('1')!.chamado().resumo, 'v300')
```

> [!nao] Trocar a lista inteira
>
> `chamados.update(l => l.map(...))` cria cinco mil posições novas para mudar uma. Com duzentas mudanças por segundo, é um milhão por segundo. Foi o que a versão ingênua fez.

> [!atencao] O lote rendeu pouco aqui
>
> Medimos sem a caixa, aplicando cada notícia na hora, e a ocupação da tela ficou nos mesmos 8%. O nosso servidor já agrupa as mudanças vinte vezes por segundo. A caixa continua porque o painel não pode depender da boa educação de quem envia.
