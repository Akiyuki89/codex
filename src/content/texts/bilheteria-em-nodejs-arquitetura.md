> [!definicao]
>
> **Arquitetura limpa** é guardar a regra do negócio no centro e deixar banco, rede e relógio do lado de fora, ligados por **portas**. A regra continua igual quando a tecnologia muda.

> [!analogia] A tomada da parede
>
> O liquidificador não sabe se a energia vem de uma usina ou de um painel solar. Ele só conhece **a tomada**. Troque a usina, e o suco sai igual. Aqui, a regra é o liquidificador, a **porta** é a tomada, e o SQLite é uma das usinas possíveis.

```animacao
tomada-da-parede-node
```

## Três camadas

| Camada | Pergunta que responde | Pode conhecer |
| --- | --- | --- |
| Domínio | O que é permitido? | Ninguém |
| Aplicação | Em que ordem as coisas acontecem? | O domínio |
| Infraestrutura e HTTP | Com que ferramenta? | As duas de cima |

## O domínio: só regras

Um assento está em **um** de três estados. O TypeScript impede combinações impossíveis, como um assento livre que tem dono.

```ts src/dominio/assento.ts
export type Assento =
  | { id: string; situacao: 'livre' }
  | { id: string; situacao: 'reservado'; cliente: string; desde: number; expiraEm: number }
  | { id: string; situacao: 'vendido'; cliente: string }

export class RegraQuebrada extends Error {
  readonly motivo: 'inexistente' | 'ocupado' | 'expirada' | 'recusado'
  constructor(motivo: RegraQuebrada['motivo'], mensagem: string) {
    super(mensagem)
    this.motivo = motivo
  }
}

export const VALIDADE_DA_RESERVA = 5 * 60_000

const estaLivre = (a: Assento, agora: number) =>
  a.situacao === 'livre' || (a.situacao === 'reservado' && a.expiraEm <= agora)

export function reservar(a: Assento, cliente: string, agora: number): Assento {
  if (!estaLivre(a, agora)) throw new RegraQuebrada('ocupado', `O assento ${a.id} já foi escolhido`)
  return { id: a.id, situacao: 'reservado', cliente, desde: agora, expiraEm: agora + VALIDADE_DA_RESERVA }
}

/** Garante um minuto de folga para o pagamento, sem encurtar a reserva. */
export function segurar(a: Assento, cliente: string, agora: number): Assento {
  const vendido = vender(a, cliente, agora)
  return a.situacao === 'reservado' ? { ...a, expiraEm: Math.max(a.expiraEm, agora + 60_000) } : vendido
}

export function liberar(a: Assento, cliente: string): Assento {
  return a.situacao === 'reservado' && a.cliente === cliente ? { id: a.id, situacao: 'livre' } : a
}

export function vender(a: Assento, cliente: string, agora: number): Assento {
  if (a.situacao === 'vendido' && a.cliente === cliente) return a
  if (a.situacao !== 'reservado' || a.cliente !== cliente || a.expiraEm <= agora)
    throw new RegraQuebrada('expirada', `A reserva do assento ${a.id} não vale mais`)
  return { id: a.id, situacao: 'vendido', cliente }
}
```

Repare em três detalhes:

- **Nada aqui espera.** Não há `async`, banco nem `Date.now()`. A hora chega como parâmetro.
- **Nada aqui muda o que recebeu.** Cada função devolve um assento novo.
- **Vender duas vezes para a mesma pessoa não é erro.** Se a resposta se perder e o cliente repetir o pedido, ele recebe o mesmo resultado.

## As portas

O caso de uso escreve a lista do que precisa. Quem entrega vem depois.

```ts src/aplicacao/portas.ts
import type { Assento } from '../dominio/assento.ts'

/** Lê um assento, aplica a mudança e grava, sem ninguém no meio. */
export interface Assentos {
  mudar(id: string, mudanca: (atual: Assento) => Assento): Promise<Assento>
  todos(): Assento[]
}

export interface Pagamentos {
  cobrar(pedido: { chave: string; cliente: string; centavos: number }): Promise<'aprovado' | 'recusado'>
}

export interface Ingressos {
  emitir(assento: string, cliente: string): Promise<string>
}

export interface Avisos {
  publicar(assento: Assento): void
}

export type Relogio = () => number
```

A porta `mudar` merece atenção. Ela não oferece “ler” e “gravar” separados, porque entre um e outro alguém poderia se intrometer. A porta já nasce com a promessa certa: **ler, mudar e gravar de uma vez**.

## O caso de uso

```ts src/aplicacao/bilheteria.ts
import { liberar, RegraQuebrada, reservar, segurar, vender } from '../dominio/assento.ts'
import type { Assentos, Avisos, Ingressos, Pagamentos, Relogio } from './portas.ts'

const PRECO = 12_000 // em centavos

type Pecas = {
  assentos: Assentos
  pagamentos: Pagamentos
  ingressos: Ingressos
  avisos: Avisos
  agora: Relogio
}

export function criarBilheteria({ assentos, pagamentos, ingressos, avisos, agora }: Pecas) {
  return {
    async reservar(id: string, cliente: string) {
      const assento = await assentos.mudar(id, (atual) => reservar(atual, cliente, agora()))
      avisos.publicar(assento)
      return assento
    },

    async comprar(id: string, cliente: string) {
      let assento = await assentos.mudar(id, (atual) => segurar(atual, cliente, agora()))

      if (assento.situacao === 'reservado') {
        // A mesma reserva usa sempre a mesma chave: repetir o pedido não cobra de novo.
        const chave = `${id}:${assento.desde}`
        const resposta = await pagamentos.cobrar({ chave, cliente, centavos: PRECO })
        if (resposta === 'recusado') {
          avisos.publicar(await assentos.mudar(id, (atual) => liberar(atual, cliente)))
          throw new RegraQuebrada('recusado', 'O pagamento foi recusado e o assento voltou a ficar livre')
        }
        assento = await assentos.mudar(id, (atual) => vender(atual, cliente, agora()))
        avisos.publicar(assento)
      }
      return { assento, ingresso: await ingressos.emitir(id, cliente) }
    },
  }
}

export type Bilheteria = ReturnType<typeof criarBilheteria>
```

Dá para ler em voz alta: segura o assento, cobra, vende, avisa, emite. Não aparece SQL, status HTTP nem *thread*.

> [!nao] Pasta com nome bonito não é arquitetura
>
> Se `assento.ts` importar o banco, a pasta `dominio` vira enfeite. O teste é olhar os `import`: no domínio, nenhum pode apontar para fora dele.

> [!atencao] Vale para todo projeto?
>
> Não. Num cadastro de três telas, essas camadas dão mais trabalho do que retorno. Aqui há regra de verdade, dinheiro e concorrência, e a separação vai pagar a conta no [artigo de desempenho](/conceitos/bilheteria-em-nodejs-desempenho): trocamos três peças sem tocar em uma linha de regra.
