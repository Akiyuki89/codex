> [!definicao]
>
> **Arquitetura limpa** no front-end é deixar a regra do negócio **fora dos componentes**. O React desenha. O navegador guarda e envia. Nenhum dos dois decide o que é um conflito.

> [!analogia] A partitura e os músicos
>
> A partitura não sabe se vai ser tocada por um piano ou por um violão. Ela só diz **quais notas** vêm depois de quais. Troque os músicos, e a música é a mesma. O domínio é a partitura; o React, a rede e o disco são os músicos.

```animacao
partitura-react
```

## Quem conhece quem

| Camada | Pergunta que responde | Pode conhecer |
| --- | --- | --- |
| `dominio` | O que é um lugar, um conflito, um desfazer? | Ninguém |
| `aplicacao` | Em que ordem as coisas acontecem? | O domínio |
| `infra` e `ui` | Com que ferramenta? | As duas de cima |

O servidor também importa o `dominio`. A mesma função que decide um conflito roda nos testes e lá, sem cópia.

## A ordem dos cartões

A primeira ideia é numerar: 1, 2, 3. Mas pôr um cartão no topo mudaria o número dos outros dois mil, e seriam duas mil mudanças para enviar.

Usamos um texto. Entre `b` e `c` cabe `bi`, e entre `bi` e `c` cabe `br`. **Sempre cabe mais um**, como entre 1,4 e 1,5 cabe 1,45.

```ts src/dominio/ordem.ts
const DIGITOS = '0123456789abcdefghijklmnopqrstuvwxyz'

/** Devolve um texto que fica entre `a` e `b` na ordem alfabética. `b` nulo quer dizer "até o fim". */
export function entre(a: string, b: string | null): string {
  let teto = b
  let saida = ''
  for (let i = 0; ; i++) {
    const baixo = i < a.length ? DIGITOS.indexOf(a[i]) : 0
    const alto = teto !== null && i < teto.length ? DIGITOS.indexOf(teto[i]) : DIGITOS.length
    if (alto - baixo > 1) return saida + DIGITOS[Math.floor((baixo + alto) / 2)]
    // Sem espaço nesta casa: copia o dígito e procura na próxima, como em 1,4 e 1,5 → 1,45.
    saida += DIGITOS[baixo]
    if (alto !== baixo) teto = null
  }
}
```

## As regras

```ts src/dominio/quadro.ts
import { entre } from './ordem.ts'

export const COLUNAS = ['planejar', 'comprar', 'executar', 'vistoriar', 'entregar'] as const
export type Coluna = (typeof COLUNAS)[number]

export type Lugar = { coluna: Coluna; ordem: string }
export type Cartao = { id: string; titulo: string; lugar: Lugar; versao: number }

/** Uma mudança mexe em um campo só e lembra como ele estava antes. */
type Mudanca =
  | { campo: 'titulo'; antes: string; depois: string }
  | { campo: 'lugar'; antes: Lugar; depois: Lugar }
export type Operacao = { id: string; cartao: string } & Mudanca

export type Resposta = { op: string; situacao: 'aceita' | 'conflito' | 'invalida'; cartao: Cartao | null }

export function igual(a: string | Lugar, b: string | Lugar): boolean {
  if (typeof a === 'string' || typeof b === 'string') return a === b
  return a.coluna === b.coluna && a.ordem === b.ordem
}

export const aplicar = (cartao: Cartao, op: Operacao): Cartao => ({ ...cartao, [op.campo]: op.depois })

export const inverter = (op: Operacao, id: string): Operacao =>
  ({ ...op, id, antes: op.depois, depois: op.antes }) as Operacao

/** Conflito é quando o campo já não está como a pessoa o viu ao mudar. */
export function decidir(atual: Cartao, op: Operacao): 'aceita' | 'conflito' {
  const valor = atual[op.campo]
  return igual(valor, op.antes) || igual(valor, op.depois) ? 'aceita' : 'conflito'
}

/** Confere o que chega de fora, porque um tipo do TypeScript não existe na rede. */
export function valida(op: Operacao): boolean {
  if (op.campo === 'titulo') return typeof op.depois === 'string' && /\S/.test(op.depois) && op.depois.length <= 120
  if (op.campo !== 'lugar') return false
  const { coluna, ordem } = op.depois ?? {}
  return COLUNAS.includes(coluna) && typeof ordem === 'string' && /^[0-9a-z]{1,200}$/.test(ordem)
}

export function porLugar(a: Cartao, b: Cartao): number {
  if (a.lugar.ordem !== b.lugar.ordem) return a.lugar.ordem < b.lugar.ordem ? -1 : 1
  return a.id < b.id ? -1 : 1 // empate: todas as telas desempatam do mesmo jeito
}

/** O lugar entre dois vizinhos. Só o cartão movido muda; os outros ficam como estão. */
export function lugarEntre(coluna: Coluna, acima?: Cartao, abaixo?: Cartao): Lugar {
  return { coluna, ordem: entre(acima?.lugar.ordem ?? '', abaixo?.lugar.ordem ?? null) }
}
```

Repare em três pontos:

- **`antes` e `depois` andam juntos.** Inverter os dois é desfazer. Comparar o `antes` com o valor atual é achar o conflito.
- **Uma operação mexe em um campo.** Ana muda o nome, Beto muda a coluna, e as duas mudanças convivem.
- **`valida` desconfia.** Os tipos do TypeScript somem na execução, e qualquer um pode mandar qualquer coisa para a API.

## As portas

O que a aplicação precisa do mundo, sem dizer quem faz:

```ts src/aplicacao/portas.ts
import type { Cartao, Operacao, Resposta } from '../dominio/quadro.ts'

export type Novidades = { versao: number; cartoes: Cartao[] }

export interface Servidor {
  /** Só o que mudou depois de `versao`. Com zero, vem o quadro inteiro. */
  buscar(versao: number): Promise<Novidades>
  enviar(lote: Operacao[]): Promise<Resposta[]>
}

/** A memória que sobrevive a fechar o navegador. */
export interface Caderno {
  ler(): Promise<{ quadro: Novidades; fila: Operacao[] }>
  anotar(op: Operacao): Promise<void>
  /** Guarda o que o servidor confirmou e risca da fila o que ele respondeu: tudo ou nada. */
  confirmar(novidades: Novidades, respondidas: string[]): Promise<void>
}

export type NovoId = () => string
export type Aviso = { texto: string; tentar?: () => void }
```

## Um adaptador

Este cumpre a parte do navegador: id, relógio e aviso de que algo mudou.

```ts src/infra/navegador.ts
let sequencia = 0

/** Um id único que, em ordem alfabética, também fica em ordem de criação. */
export function novoId(): string {
  const hora = Date.now().toString(36).padStart(9, '0')
  const vez = (sequencia++ % 1_679_616).toString(36).padStart(4, '0')
  return `${hora}-${vez}-${crypto.randomUUID().slice(0, 8)}`
}

/** Termina no prazo ou assim que a internet volta. */
export function esperar(ms: number): Promise<void> {
  return new Promise((resolve) => {
    const fim = () => {
      clearTimeout(relogio)
      removeEventListener('online', fim)
      resolve()
    }
    const relogio = setTimeout(fim, ms)
    addEventListener('online', fim)
  })
}

/** Chama `aoAvisar` quando alguém muda o quadro e a cada vez que a conexão volta. */
export function ouvirMudancas(aoAvisar: () => void) {
  const canal = new EventSource('/api/ao-vivo')
  canal.onopen = aoAvisar
  canal.onmessage = aoAvisar
}
```

O `ouvirMudancas` usa *Server-Sent Events*, uma resposta HTTP que não termina. O navegador reconecta sozinho, e o `onopen` cobre o que se perdeu durante a queda.

## A montagem

```tsx src/main.tsx
import { createRoot } from 'react-dom/client'
import { criarLoja } from './aplicacao/loja.ts'
import { criarSincronia } from './aplicacao/sincronia.ts'
import { cadernoIndexedDb } from './infra/caderno-indexeddb.ts'
import { esperar, novoId, ouvirMudancas } from './infra/navegador.ts'
import { servidorHttp } from './infra/servidor-http.ts'
import { LojaContexto } from './ui/contexto.ts'
import { Quadro } from './ui/Quadro.tsx'
import './ui/quadro.css'

// O único arquivo que conhece todas as peças.
const caderno = await cadernoIndexedDb()
const loja = criarLoja({
  novoId,
  async anotar(op) {
    await caderno.anotar(op).catch(() => loja.avisar({ texto: 'Sem espaço no aparelho: não feche a página antes de enviar.' }))
    void sincronia.entregar()
  },
})
const sincronia = criarSincronia({ loja, servidor: servidorHttp(), caderno, esperar })

const guardado = await caderno.ler()
loja.receber(guardado.quadro)
loja.retomar(guardado.fila)

createRoot(document.getElementById('raiz')!).render(
  <LojaContexto value={loja}>
    <Quadro />
  </LojaContexto>,
)

await sincronia.atualizar()
void sincronia.entregar()
ouvirMudancas(() => void sincronia.atualizar())
if (import.meta.env.PROD) void navigator.serviceWorker?.register('/sw.js')
```

A sequência importa. Primeiro o que está guardado no aparelho, para a tela aparecer logo. Depois a rede.

> [!nao] Regra dentro do useEffect
>
> Quando a decisão de conflito mora num componente, só dá para testá-la abrindo um navegador. Aqui ela é uma função de duas linhas, e o teste roda em menos de um milésimo de segundo.

> [!atencao] Nem todo projeto pede isso
>
> Uma tela que busca uma lista e mostra fica melhor com [TanStack Query](/conceitos/tanstack-query) e nada mais. Aqui há regra, fila e trabalho sem rede. Se o seu projeto não tem isso, estas pastas só atrapalham.
