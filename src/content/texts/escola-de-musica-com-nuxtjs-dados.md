> [!definicao]
>
> O **SQLite** é um banco de dados que mora num arquivo e já vem no Node.js. Para uma escola num servidor só, ele sobra. O resto do código não sabe que é ele: conhece apenas a **porta** `Banco`.

> [!analogia] A caneta do livro de presença
>
> O livro de presença tem **uma caneta só**, presa por um barbante. Quem pega a caneta lê a última linha, escreve a sua e devolve. Se houvesse duas, duas pessoas leriam “37 presentes” e as duas escreveriam 38. A transação é a caneta.

```animacao
caneta-do-livro-nuxtjs
```

## As portas

```ts server/aplicacao/portas.ts
import type { Aluno, AoVivo, Aula, Curso } from '../../shared/dominio/escola.ts'
import type { Trecho } from '../../shared/dominio/progresso.ts'

export type Andamento = { trechos: Trecho[]; vistoEm: number; concluida: boolean }

export interface Banco {
  cursos(): Pick<Curso, 'slug' | 'nome' | 'instrumento' | 'nivel' | 'preco' | 'resumo'>[]
  curso(slug: string): Curso | null
  aulas(curso: string): Aula[]
  aula(id: string): Aula | null
  agenda(depoisDe: number): AoVivo[]

  conta(email: string): (Aluno & { senha: string }) | null
  guardarSessao(resumo: string, aluno: string, ate: number): void
  alunoDaSessao(resumo: string, agora: number): Aluno | null
  apagarSessao(resumo: string): void

  matriculas(aluno: string): { curso: string; nome: string; ate: number }[]
  andamentos(aluno: string, curso: string): Map<string, Andamento>
  /** Lê, decide e grava sem que outro pedido entre no meio. */
  mudarAndamento(aluno: string, aula: string, mudar: (atual: Andamento | null) => Andamento): Andamento
}

export interface Segredos {
  conferirSenha(senha: string, guardada: string | null): Promise<boolean>
  novaChave(): string
  resumir(chave: string): string
  assinar(texto: string): string
  assinaturaConfere(texto: string, assinatura: string): boolean
}
```

Repare no `mudarAndamento`. Ele não recebe o valor novo: recebe **uma função** que olha o valor atual e devolve o novo. Assim quem usa não consegue ler num momento e gravar em outro.

## O banco

```ts server/infra/banco.ts
import { DatabaseSync } from 'node:sqlite'
import type { Aluno, AoVivo, Aula, Curso } from '../../shared/dominio/escola.ts'
import type { Andamento, Banco } from '../aplicacao/portas.ts'

type Linha = Record<string, string | number | null>
const andamento = (l: Linha): Andamento => ({ trechos: JSON.parse(l.trechos as string), vistoEm: l.vistoEm as number, concluida: l.concluida === 1 })

export function abrirBanco(caminho: string): Banco & { fechar(): void } {
  const db = new DatabaseSync(caminho)
  db.exec(`
    PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 2000;
    CREATE TABLE IF NOT EXISTS cursos (slug TEXT PRIMARY KEY, nome TEXT, instrumento TEXT, nivel INTEGER, preco INTEGER, resumo TEXT, descricao TEXT) STRICT;
    CREATE TABLE IF NOT EXISTS aulas (id TEXT PRIMARY KEY, curso TEXT, ordem INTEGER, titulo TEXT, duracao REAL, arquivo TEXT, UNIQUE (curso, ordem)) STRICT;
    CREATE TABLE IF NOT EXISTS aoVivo (curso TEXT, inicio INTEGER, vagas INTEGER, PRIMARY KEY (inicio, curso)) STRICT;
    CREATE TABLE IF NOT EXISTS alunos (id TEXT PRIMARY KEY, email TEXT UNIQUE, nome TEXT, senha TEXT) STRICT;
    CREATE TABLE IF NOT EXISTS sessoes (resumo TEXT PRIMARY KEY, aluno TEXT, ate INTEGER) STRICT;
    CREATE TABLE IF NOT EXISTS matriculas (aluno TEXT, curso TEXT, ate INTEGER, PRIMARY KEY (aluno, curso)) STRICT;
    CREATE TABLE IF NOT EXISTS andamentos (aluno TEXT, aula TEXT, trechos TEXT, vistoEm INTEGER, concluida INTEGER, PRIMARY KEY (aluno, aula)) STRICT;
  `)
  const prontas = new Map<string, ReturnType<DatabaseSync['prepare']>>()
  const sql = (texto: string) => {
    let pronta = prontas.get(texto)
    if (!pronta) prontas.set(texto, (pronta = db.prepare(texto)))
    return pronta
  }
  const uma = <T>(texto: string, ...valores: (string | number)[]) => {
    const linha = sql(texto).get(...valores)
    return linha ? ({ ...linha } as T) : null
  }
  const varias = <T>(texto: string, ...valores: (string | number)[]) => sql(texto).all(...valores).map((l) => ({ ...l }) as T)

  return {
    cursos: () => varias('SELECT slug, nome, instrumento, nivel, preco, resumo FROM cursos ORDER BY instrumento, nivel'),
    curso: (slug) => uma<Curso>('SELECT * FROM cursos WHERE slug = ?', slug),
    aulas: (curso) => varias<Aula>('SELECT * FROM aulas WHERE curso = ? ORDER BY ordem', curso),
    aula: (id) => uma<Aula>('SELECT * FROM aulas WHERE id = ?', id),
    agenda: (depois) =>
      varias<AoVivo>('SELECT curso, nome, inicio, vagas FROM aoVivo JOIN cursos ON slug = curso WHERE inicio > ? ORDER BY inicio LIMIT 20', depois),

    conta: (email) => uma<Aluno & { senha: string }>('SELECT id, nome, senha FROM alunos WHERE email = ?', email),
    guardarSessao: (resumo, aluno, ate) => void sql('INSERT INTO sessoes VALUES (?, ?, ?)').run(resumo, aluno, ate),
    alunoDaSessao: (resumo, agora) =>
      uma<Aluno>('SELECT id, nome FROM sessoes JOIN alunos ON id = aluno WHERE resumo = ? AND ate > ?', resumo, agora),
    apagarSessao: (resumo) => void sql('DELETE FROM sessoes WHERE resumo = ?').run(resumo),

    matriculas: (aluno) => varias('SELECT curso, nome, ate FROM matriculas JOIN cursos ON slug = curso WHERE aluno = ? ORDER BY nome', aluno),
    andamentos: (aluno, curso) =>
      new Map(
        varias<Linha>('SELECT a.* FROM andamentos a JOIN aulas ON id = aula WHERE aluno = ? AND curso = ?', aluno, curso).map((l) => [l.aula as string, andamento(l)]),
      ),
    mudarAndamento(aluno, aula, mudar) {
      db.exec('BEGIN IMMEDIATE')
      try {
        const linha = uma<Linha>('SELECT * FROM andamentos WHERE aluno = ? AND aula = ?', aluno, aula)
        const novo = mudar(linha && andamento(linha))
        sql('INSERT OR REPLACE INTO andamentos VALUES (?, ?, ?, ?, ?)').run(aluno, aula, JSON.stringify(novo.trechos), novo.vistoEm, novo.concluida ? 1 : 0)
        db.exec('COMMIT')
        return novo
      } catch (erro) {
        db.exec('ROLLBACK')
        throw erro
      }
    },
    fechar: () => db.close(),
  }
}
```

| Linha | Para que serve |
| --- | --- |
| `journal_mode = WAL` | Quem lê não espera quem grava |
| `busy_timeout = 2000` | Se outro processo está gravando, espera até dois segundos |
| `STRICT` | Texto numa coluna de número vira erro, e não surpresa |
| `BEGIN IMMEDIATE` | Pega a caneta **antes** de ler |
| `?` nas consultas | O que a pessoa digitou nunca vira comando |

As consultas prontas ficam num `Map`. Preparar uma consulta custa tempo, e o texto delas não muda.

## A montagem

O Nuxt importa sozinho tudo o que está em `server/utils`. Por isso as rotas usam `atender` e `usarEscola` sem `import`:

```ts server/utils/escola.ts
import type { H3Event } from 'h3'
import { Recusa, type Motivo } from '../../shared/dominio/escola.ts'
import { criarEscola, type Escola } from '../aplicacao/escola.ts'
import { abrirBanco } from '../infra/banco.ts'
import { criarLimitador } from '../infra/limitador.ts'
import { criarSegredos } from '../infra/segredos.ts'

let escola: Escola | undefined

/** O único lugar que conhece todas as peças. A pasta `server/utils` é importada sozinha pelo Nuxt. */
export function usarEscola(): Escola {
  const { pasta, segredo, validadeDoLink } = useRuntimeConfig()
  return (escola ??= criarEscola({ banco: abrirBanco(`${pasta}/escola.db`), segredos: criarSegredos(segredo), validadeDoLink }))
}

export const limitador = criarLimitador()

const NUMERO: Record<Motivo, number> = {
  'nao-existe': 404,
  senha: 401,
  'sem-login': 401,
  'sem-matricula': 403,
  vencida: 403,
  trancada: 403,
  link: 403,
  dados: 400,
  ritmo: 422,
}

/** Traduz o “não” da escola para HTTP. Erro que não é recusa segue adiante e vira 500. */
export const atender = <T>(fazer: (event: H3Event) => T | Promise<T>) =>
  defineEventHandler(async (event) => {
    try {
      return await fazer(event)
    } catch (erro) {
      if (erro instanceof Recusa) throw createError({ statusCode: NUMERO[erro.motivo], statusMessage: erro.motivo })
      throw erro
    }
  })

export function alunoDe(event: H3Event) {
  const aluno = event.context.aluno
  if (!aluno) throw new Recusa('sem-login')
  return aluno
}
```

A escola nasce no primeiro uso e vale para o processo inteiro. O `atender` envolve cada rota: uma `Recusa` vira um número com significado, e qualquer outro erro segue adiante e vira 500, **sem contar detalhes** a quem está de fora.

| Motivo | Número | Em palavras |
| --- | --- | --- |
| `sem-login` | 401 | Não sei quem você é |
| `trancada` | 403 | Sei quem você é, e não pode |
| `nao-existe` | 404 | Não há nada aqui |
| `ritmo` | 422 | Entendi o pedido, e ele não faz sentido |

## Sem o segredo, não liga

```ts server/plugins/conferir.ts
export default defineNitroPlugin(() => {
  if (!import.meta.prerender && useRuntimeConfig().segredo.length < 32) {
    console.error('Defina NUXT_SEGREDO com pelo menos 32 caracteres.')
    process.exit(1)
  }
})
```

O Nuxt troca `runtimeConfig.segredo` pela variável `NUXT_SEGREDO` ao ligar. Se ela faltar, os links de vídeo seriam assinados com um texto vazio, e **qualquer um os falsificaria**. Melhor não ligar do que ligar assim. No *build*, o `import.meta.prerender` dispensa a conferência, porque ali não se assina nada.

> [!nao] Banco aberto em cada rota
>
> Abrir a conexão dentro do `defineEventHandler` funciona no primeiro dia. Com movimento, são centenas de arquivos abertos e nenhuma consulta reaproveitada. Um lugar abre, todos usam.

> [!atencao] Quando sair do SQLite
>
> Este arquivo vive num disco, numa máquina. Se a escola crescer para dois servidores, escreva um segundo adaptador, para PostgreSQL, cumprindo a mesma porta. As consultas mudam e passam a ser assíncronas, o que pede `await` nos casos de uso. As regras ficam.
