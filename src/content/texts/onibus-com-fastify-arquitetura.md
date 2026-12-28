> [!definicao]
>
> Na **arquitetura limpa**, a regra fica no centro e não importa nenhuma ferramenta. O Fastify, o banco e a rede ficam em volta e conversam com ela por **portas**, que são listas curtas de promessas.

> [!analogia] A partitura
>
> A partitura diz quais notas tocar e quando. Ela **não diz** se é piano, violão ou o teclado do celular. A música é a mesma. Se a orquestra trocar um músico, ninguém reescreve a partitura. O domínio é a partitura deste projeto.

```animacao
partitura-do-dominio-fastify
```

## Quem pode conhecer quem

| Camada | Pergunta que responde | Pode importar |
| --- | --- | --- |
| Domínio | Esta posição faz sentido? | Nada de fora dele |
| Aplicação | Quando guardar, quando recusar? | O domínio |
| Infra e HTTP | Com que ferramenta? | As duas de cima |

## Uma posição que faz sentido

```ts src/dominio/posicao.ts
export type Leitura = { instante: number; lat: number; lon: number; velocidade: number }
export type Posicao = Leitura & { onibus: string; linha: string }

export class RegraQuebrada extends Error {}

const MINUTO = 60_000
const DIA = 24 * 60 * MINUTO
const VELOCIDADE_MAXIMA = 40 // metros por segundo, ou 144 km/h

/** Distância pela superfície da Terra (fórmula de haversine). */
export function metrosEntre(a: Leitura, b: Leitura) {
  const rad = Math.PI / 180
  const seno = (graus: number) => Math.sin((graus * rad) / 2) ** 2
  const h = seno(b.lat - a.lat) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * seno(b.lon - a.lon)
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h))
}

/** Relógio do aparelho errado: hora no futuro ou velha demais. */
export const horaImpossivel = (l: Leitura, agora: number) => l.instante > agora + MINUTO || l.instante < agora - DIA

/** O GPS às vezes "teleporta" o ônibus. Nenhum ônibus anda tão rápido. */
export function saltoImpossivel(antes: Leitura, depois: Leitura) {
  const segundos = Math.abs(depois.instante - antes.instante) / 1_000
  return metrosEntre(antes, depois) > 100 + VELOCIDADE_MAXIMA * segundos // 100 m é o erro comum do GPS
}

export function conferirJanela(de: number, ate: number) {
  if (ate <= de) throw new RegraQuebrada('O fim da janela vem antes do começo')
  if (ate - de > DIA) throw new RegraQuebrada('Peça no máximo 24 horas por vez')
}
```

- **`metrosEntre`** usa a fórmula de *haversine*, a conta da distância entre dois pontos numa esfera. Medir em linha reta no mapa plano erra, porque um grau de longitude encolhe perto dos polos.
- **`saltoImpossivel`** pergunta: “para chegar ali nesse tempo, a que velocidade ele teria ido?”. Mais de 144 km/h, e a posição é erro do GPS.
- **`conferirJanela`** impede que alguém peça dez anos de uma vez.

## A frota

```ts src/dominio/frota.ts
import { horaImpossivel, saltoImpossivel, type Posicao } from './posicao.ts'

/** Onde cada ônibus está agora. É a memória do sistema, e cabe nela: uma posição por ônibus. */
export function criarFrota(iniciais: Iterable<Posicao> = []) {
  const ultimas = new Map<string, Posicao>()
  const linhas = new Map<string, Map<string, Posicao>>()
  const saltos = new Map<string, number>()

  function mover(p: Posicao) {
    const antes = ultimas.get(p.onibus)
    if (antes && antes.linha !== p.linha) linhas.get(antes.linha)?.delete(p.onibus)
    ultimas.set(p.onibus, p)
    let daLinha = linhas.get(p.linha)
    if (!daLinha) linhas.set(p.linha, (daLinha = new Map()))
    daLinha.set(p.onibus, p)
  }
  for (const p of iniciais) mover(p)

  return {
    /** "nova" move o ônibus no mapa. "atrasada" só completa a história. */
    registrar(p: Posicao, agora: number): 'nova' | 'atrasada' | 'descartada' {
      if (horaImpossivel(p, agora)) return 'descartada'
      const antes = ultimas.get(p.onibus)
      if (antes && saltoImpossivel(antes, p)) {
        const seguidos = (saltos.get(p.onibus) ?? 0) + 1
        saltos.set(p.onibus, seguidos)
        // Três leituras insistindo no lugar novo: quem estava errada era a antiga.
        if (seguidos < 3) return 'descartada'
      }
      saltos.delete(p.onibus)
      if (antes && p.instante <= antes.instante) return 'atrasada'
      mover(p)
      return 'nova'
    },
    naLinha: (linha: string): Posicao[] => [...(linhas.get(linha)?.values() ?? [])],
  }
}

export type Frota = ReturnType<typeof criarFrota>
```

Uma posição pode ter três destinos:

| Destino | Quando | Efeito |
| --- | --- | --- |
| `nova` | É a mais recente | Move o ônibus no mapa e vai para a história |
| `atrasada` | Saiu do túnel e mandou o passado | Só completa a história |
| `descartada` | Teleporte ou relógio errado | Some |

Repare na contagem de **três saltos**. Imagine que a **primeira** posição do dia veio errada, no meio do oceano. Sem essa saída, todas as certas pareceriam teleporte, e o ônibus sumiria por horas. Se três leituras seguidas insistem no lugar novo, a errada era a antiga.

A memória não cresce com o tempo. São cinco mil ônibus, então são cinco mil posições, hoje e daqui a um ano.

## As portas

```ts src/aplicacao/portas.ts
import type { Posicao } from '../dominio/posicao.ts'

export interface Historico {
  /** Grava tudo ou nada. Gravar de novo a mesma posição não a duplica. */
  gravar(leva: Posicao[]): Promise<void>
  /** O caminho de um ônibus em ordem de hora, em páginas, para nunca caber tudo na memória. */
  trajeto(onibus: string, de: number, ate: number): Iterable<Posicao[]>
}

export interface Transmissao {
  mexeu(p: Posicao): void
}

export type Relogio = () => number
```

`trajeto` devolve **páginas**, e não uma lista. A promessa de caber na memória está escrita no tipo, e quem fizer outro adaptador não consegue esquecê-la.

> [!nao] Validar geografia no schema
>
> O schema sabe que latitude vai de −90 a 90. Ele não sabe onde o ônibus estava há dez segundos. Formato se confere na porta, e sentido se confere no domínio. Misturar os dois espalha a regra.

> [!atencao] Domínio com memória
>
> A `Frota` guarda estado, e isso é permitido. O que ela não pode é saber **de onde** ele veio. Ela recebe as posições iniciais prontas, e tanto faz se saíram de um banco ou de um teste.
