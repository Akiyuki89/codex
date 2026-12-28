> [!definicao]
>
> Nesta arquitetura, a **fila é um detalhe de transporte**. A regra da nota não importa o BullMQ, e a situação da nota não depende do Redis.

> [!analogia] A receita médica
>
> O papel que você leva à farmácia diz só o necessário. O **prontuário** fica no consultório. Se perder o papel, o médico olha o prontuário e escreve outro. A tarefa na fila é o papel. O arquivo é o prontuário.

```animacao
receita-e-prontuario-bullmq
```

## O que vai em cada lugar

| Lugar | O que guarda | Se sumir |
| --- | --- | --- |
| Arquivo (SQLite) | Notas, números, protocolos, situação | Perda grave: por isso há cópia de segurança |
| Fila (Redis) | "Autorize a nota padaria-17" | A fábrica olha o arquivo e refaz a fila |

A tarefa leva só o **código** da nota. Quem precisa dos dados vai ao arquivo e encontra a versão atual.

## As portas

```ts src/aplicacao/portas.ts
import type { Nota, Plano, Rascunho } from '../dominio/nota.ts'

export type NaFila = { id: string; senha: number }
export type Resumo = { lote: string; empresa: string; fechado: boolean; total: number; entregues: number; recusadas: { numero: number; motivo: string }[] }

/** A verdade mora aqui. A esteira só transporta. */
export interface Arquivo {
  plano(empresa: string): Plano | undefined
  /** Numera e grava o lote inteiro, ou nada. Se o lote já existe, não grava de novo. */
  receber(lote: string, empresa: string, notas: (Rascunho & { imposto: number })[], senha: (posicao: number) => number): void
  nota(id: string): Nota | undefined
  /** Só muda se a nota ainda estiver na situação `de`. */
  mudar(id: string, de: Nota['situacao'], para: Nota['situacao'], dados?: Partial<Pick<Nota, 'assinatura' | 'protocolo' | 'motivo'>>): boolean
  /** As senhas das notas de um lote, na ordem dos números. */
  senhas(lote: string): NaFila[]
  abertos(): string[]
  resumo(lote: string): Resumo | undefined
  fechar(lote: string): void
}

/** Leva as notas de um lote de posto em posto. Mandar o mesmo lote duas vezes não duplica nada. */
export interface Esteira {
  enviar(lote: string, notas: NaFila[]): Promise<void>
  tem(lote: string): Promise<boolean>
}
export interface Assinador {
  assinar(texto: string): Promise<string>
}
/** Pedir duas vezes a mesma nota devolve o mesmo protocolo. */
export interface Secretaria {
  autorizar(nota: Nota): Promise<{ protocolo: string } | { recusa: string }>
}
export interface Correio {
  mandar(chave: string, para: string, texto: string): Promise<void>
}

/** O serviço pediu calma. A nota não tem culpa: a fila inteira espera. */
export class Calma extends Error {
  readonly ms: number
  constructor(ms: number) {
    super(`O serviço pediu ${ms} ms de espera`)
    this.ms = ms
  }
}
```

- **`mudar(id, de, para)`** só altera se a nota ainda estiver onde se espera. É a proteção contra dois operários com a mesma nota.
- **`Calma`** é um erro especial: o serviço pediu para esperar. Ele não fala em fila, e quem está fora decide o que parar.

## Os postos

```ts src/aplicacao/fabrica.ts
import { conferir, imposto, RegraQuebrada, senha, textoDaNota, type Rascunho } from '../dominio/nota.ts'
import type { Arquivo, Assinador, Correio, Esteira, Secretaria } from './portas.ts'

type Pecas = { arquivo: Arquivo; esteira: Esteira; assinador: Assinador; secretaria: Secretaria; correio: Correio }

export function criarFabrica({ arquivo, esteira, assinador, secretaria, correio }: Pecas) {
  const pegar = (id: string) => {
    const nota = arquivo.nota(id)
    if (!nota) throw new RegraQuebrada('inexistente', id)
    return nota
  }

  /** Procura lotes abertos que não estão na esteira. Conserta uma queda no meio do caminho, ou a perda da esteira toda. */
  async function recolher() {
    for (const lote of arquivo.abertos()) if (!(await esteira.tem(lote))) await esteira.enviar(lote, arquivo.senhas(lote))
  }

  function resumo(lote: string) {
    const achado = arquivo.resumo(lote)
    if (!achado) throw new RegraQuebrada('inexistente', lote)
    return achado
  }

  return {
    recolher,
    resumo,

    async receber(lote: string, empresa: string, rascunhos: Rascunho[]) {
      conferir(rascunhos)
      const plano = arquivo.plano(empresa)
      if (!plano) throw new RegraQuebrada('empresa', empresa)
      arquivo.receber(lote, empresa, rascunhos.map((r) => ({ ...r, imposto: imposto(r.centavos) })), (posicao) => senha(posicao, plano))
      // Se a esteira estiver fora do ar, o lote já está salvo e será recolhido depois.
      await esteira.enviar(lote, arquivo.senhas(lote)).catch((erro) => console.error('Esteira:', erro.message))
    },

    // Os postos. Cada um confere a situação antes: repetir um posto não repete o efeito.
    async assinar(id: string) {
      const nota = pegar(id)
      if (nota.situacao === 'recebida') arquivo.mudar(id, 'recebida', 'assinada', { assinatura: await assinador.assinar(textoDaNota(nota)) })
    },
    async autorizar(id: string) {
      const nota = pegar(id)
      if (nota.situacao !== 'assinada') return
      const resposta = await secretaria.autorizar(nota)
      // Recusa é uma resposta, e não uma falha: a nota sai da linha e o lote segue.
      if ('recusa' in resposta) arquivo.mudar(id, 'assinada', 'recusada', { motivo: resposta.recusa })
      else arquivo.mudar(id, 'assinada', 'autorizada', { protocolo: resposta.protocolo })
    },
    async entregar(id: string) {
      const nota = pegar(id)
      if (nota.situacao !== 'autorizada') return
      await correio.mandar(`nota-${id}`, nota.email, `Sua nota ${nota.numero} foi autorizada: ${nota.protocolo}`)
      arquivo.mudar(id, 'autorizada', 'entregue')
    },
    async fechar(lote: string) {
      const { fechado, empresa, total, entregues, recusadas } = resumo(lote)
      if (fechado) return
      await correio.mandar(`lote-${lote}`, `${empresa}@clientes.exemplo`, `Lote ${lote}: ${entregues} de ${total} entregues, ${recusadas.length} recusadas`)
      arquivo.fechar(lote)
    },
  }
}
export type Fabrica = ReturnType<typeof criarFabrica>
```

### Repetir sem repetir

Filas entregam cada tarefa [pelo menos uma vez](/conceitos/entrega-pelo-menos-uma-vez). Às vezes, duas. Cada posto começa com a mesma pergunta: "a nota já passou por aqui?".

Sobra uma fresta: autorizar, cair e não anotar. A nota continua `assinada`, e a repetição pede de novo. Por isso a porta `Secretaria` promete que **a mesma nota devolve o mesmo protocolo**. Sem essa promessa do lado de lá, nenhum código do lado de cá resolve.

### Salvar antes de enfileirar

O `receber` grava o lote e **depois** o põe na fila. Se o Redis estiver fora, o lote está salvo, e o `recolher` o encontra mais tarde. Na ordem contrária, existiriam tarefas de notas que ninguém gravou. É a ideia da [caixa de saída](/conceitos/outbox-e-inbox), usando a própria tabela de lotes como caixa.

## O lugar que monta tudo

```ts src/montar.ts
import { criarFabrica } from './aplicacao/fabrica.ts'
import type { Plano } from './dominio/nota.ts'
import { criarServidor } from './http/servidor.ts'
import { arquivoNoSqlite } from './infra/arquivo-no-sqlite.ts'
import { assinadorRsa } from './infra/assinador-rsa.ts'
import { esteiraNoBullmq } from './infra/esteira-no-bullmq.ts'
import { ligarOperarios, type Ritmo } from './infra/operarios.ts'
import { correioHttp, secretariaHttp } from './infra/vizinhos-http.ts'

export type Ajustes = { redis: string; arquivo: string; empresas: Record<string, Plano>; chave: string; secretaria: string; correio: string; prefixo?: string }

function montarBase(a: Ajustes) {
  const arquivo = arquivoNoSqlite(a.arquivo, a.empresas)
  const esteira = esteiraNoBullmq(a.redis, a.prefixo)
  const fabrica = criarFabrica({ arquivo, esteira, assinador: assinadorRsa(a.chave), secretaria: secretariaHttp(a.secretaria), correio: correioHttp(a.correio) })
  return { arquivo, esteira, fabrica }
}

/** O balcão: recebe lotes e responde perguntas. */
export function montarSite(ajustes: Ajustes) {
  const { arquivo, esteira, fabrica } = montarBase(ajustes)
  const servidor = criarServidor(fabrica, esteira)
  return {
    servidor,
    async fechar() {
      await new Promise((pronto) => servidor.close(pronto))
      await esteira.fechar()
      arquivo.fecharArquivo()
    },
  }
}

/** Os postos de trabalho. Pode haver vários programas destes. */
export async function montarOperarios(ajustes: Ajustes, ritmo: Ritmo) {
  const { arquivo, esteira, fabrica } = montarBase(ajustes)
  await esteira.pronta()
  // De minuto em minuto, alguém recolhe lotes esquecidos. O nome fixo impede duas agendas iguais.
  await esteira.filas.lotes.upsertJobScheduler('recolher', { every: 60_000 }, { name: 'recolher', opts: { removeOnComplete: true, removeOnFail: 10 } })
  const { operarios, desligar } = ligarOperarios(ajustes.redis, fabrica, esteira, ritmo, ajustes.prefixo)
  return {
    operarios,
    esteira,
    async desligar() {
      await desligar()
      await esteira.fechar()
      arquivo.fecharArquivo()
    },
  }
}
```

O balcão e os operários usam a mesma base e ligam partes diferentes. O `upsertJobScheduler` agenda a ronda do `recolher`: o nome fixo faz com que dez operários criem **uma** agenda.

> [!nao] Guardar o resultado na própria tarefa
>
> É tentador ler `job.returnvalue` semanas depois. Só que tarefas prontas são apagadas para o Redis não encher. O resultado que importa vai para o banco, e a fila pode ser esvaziada sem medo.

> [!atencao] SQLite prende tudo a uma máquina
>
> O arquivo é compartilhado pelos programas do mesmo computador. Para espalhar operários por várias máquinas, escreva outro adaptador da porta `Arquivo`, com PostgreSQL, por exemplo. As funções da porta são diretas, sem `await`; você terá de torná-las assíncronas, e esse é um custo honesto da escolha.
