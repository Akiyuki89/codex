> [!definicao]
>
> O **problema N+1** é buscar uma lista e depois, para cada item, ir ao banco de novo. A solução em **lote** espera um instante, junta todos os pedidos parecidos e faz uma consulta só.

> [!analogia] O vizinho que vai ao mercado
>
> Num prédio de cinquenta apartamentos, falta pão em todos. Se cada um descer, são **cinquenta idas**. Seu Milton passa pelo corredor, anota o que cada porta quer e vai uma vez. Na volta, o trabalho é não trocar as sacolas.

```animacao
vizinho-com-a-lista-graphql
```

## Contar para saber

Toda consulta passa por um lugar só, que conta:

```ts src/dados/banco.ts
import { DatabaseSync, type SQLInputValue } from 'node:sqlite'

const tabelas = `
CREATE TABLE pessoas (id INTEGER PRIMARY KEY, nome TEXT NOT NULL) STRICT;
CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT NOT NULL UNIQUE, moderador INTEGER NOT NULL DEFAULT 0, senha_da_sessao TEXT UNIQUE) STRICT;
CREATE TABLE filmes (
  id INTEGER PRIMARY KEY, titulo TEXT NOT NULL, ano INTEGER NOT NULL, genero TEXT NOT NULL,
  diretor_id INTEGER NOT NULL REFERENCES pessoas,
  soma INTEGER NOT NULL DEFAULT 0, quantas INTEGER NOT NULL DEFAULT 0,
  ordem REAL GENERATED ALWAYS AS (CASE quantas WHEN 0 THEN -1.0 ELSE 1.0 * soma / quantas END) STORED
) STRICT;
CREATE INDEX filmes_melhores ON filmes (ordem DESC, id DESC);
CREATE INDEX filmes_por_genero ON filmes (genero, ordem DESC, id DESC);
CREATE TABLE criticas (
  id INTEGER PRIMARY KEY, filme_id INTEGER NOT NULL REFERENCES filmes, autor_id INTEGER NOT NULL REFERENCES usuarios,
  nota INTEGER NOT NULL, texto TEXT NOT NULL, criada_em TEXT NOT NULL, denuncias INTEGER NOT NULL DEFAULT 0,
  UNIQUE (filme_id, autor_id)
) STRICT;
CREATE INDEX criticas_novas ON criticas (filme_id, criada_em DESC, id DESC);
`

export type Banco = ReturnType<typeof abrirBanco>

/**
 * Tudo passa por `consultar`, que conta as idas ao banco. A demora imita um banco do outro
 * lado da rede, com dez ligações: quem passa da décima espera a vez.
 */
export function abrirBanco(arquivo = ':memory:', { demora = 0, ligacoes = 10 } = {}) {
  const db = new DatabaseSync(arquivo)
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON')
  if (!db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'filmes'").get()) db.exec(tabelas)
  const contas = { consultas: 0, linhas: 0 }
  let livres = ligacoes
  const espera: (() => void)[] = []

  async function consultar<T>(sql: string, ...valores: SQLInputValue[]): Promise<T[]> {
    contas.consultas++
    if (demora) {
      if (livres === 0) await new Promise<void>((vez) => espera.push(vez))
      else livres--
      await new Promise((pronto) => setTimeout(pronto, demora))
      const proximo = espera.shift()
      if (proximo) proximo()
      else livres++
    }
    const linhas = db.prepare(sql).all(...valores) as T[]
    contas.linhas += linhas.length
    return linhas
  }
  /** Ou tudo entra, ou nada entra. */
  function juntos<T>(fazer: () => T): T {
    db.exec('BEGIN IMMEDIATE')
    try {
      const resultado = fazer()
      db.exec('COMMIT')
      return resultado
    } catch (erro) {
      db.exec('ROLLBACK')
      throw erro
    }
  }
  return { db, contas, consultar, juntos }
}
```

A `demora` serve para medir. O SQLite roda dentro do próprio programa, e responde rápido demais para mostrar o problema. Um banco de verdade fica do outro lado de um cabo.

## Só listas

```ts src/dados/repositorio.ts
import type { Marca } from '../dominio/pagina.ts'
import type { Banco } from './banco.ts'

export type Filme = { id: number; titulo: string; ano: number; genero: string; diretor_id: number; soma: number; quantas: number; ordem: number }
export type Critica = { id: number; filme_id: number; autor_id: number; nota: number; texto: string; criada_em: string; denuncias: number }
export type Usuario = { id: number; nome: string; email: string; moderador: number }
export type Pessoa = { id: number; nome: string }

const interrogacoes = (lista: readonly unknown[]) => lista.map(() => '?').join()

/** Todo o SQL da casa. Nenhuma função daqui recebe um id só: quem quer um manda uma lista de um. */
export function criarRepositorio({ consultar, db, juntos }: Banco) {
  return {
    filmes: (ids: readonly number[]) => consultar<Filme>(`SELECT * FROM filmes WHERE id IN (${interrogacoes(ids)})`, ...ids),
    pessoas: (ids: readonly number[]) => consultar<Pessoa>(`SELECT * FROM pessoas WHERE id IN (${interrogacoes(ids)})`, ...ids),
    usuarios: (ids: readonly number[]) => consultar<Usuario>(`SELECT id, nome, email, moderador FROM usuarios WHERE id IN (${interrogacoes(ids)})`, ...ids),
    async usuarioDaSessao(senha: string) {
      return (await consultar<Usuario>('SELECT id, nome, email, moderador FROM usuarios WHERE senha_da_sessao = ?', senha))[0] ?? null
    },
    melhores(genero: string | null, limite: number, depois: Marca | null) {
      const onde = [genero && 'genero = ?', depois && '(ordem, id) < (?, ?)'].filter(Boolean).join(' AND ')
      return consultar<Filme>(`SELECT * FROM filmes ${onde && `WHERE ${onde}`} ORDER BY ordem DESC, id DESC LIMIT ?`, ...(genero ? [genero] : []), ...(depois ?? []), limite)
    },
    /** As primeiras críticas de vários filmes numa consulta só: a janela numera dentro de cada filme. */
    criticasDe(filmes: readonly number[], limite: number, depois: Marca | null) {
      return consultar<Critica>(
        `SELECT * FROM (
           SELECT *, row_number() OVER (PARTITION BY filme_id ORDER BY criada_em DESC, id DESC) AS lugar
           FROM criticas WHERE filme_id IN (${interrogacoes(filmes)}) ${depois ? 'AND (criada_em, id) < (?, ?)' : ''}
         ) WHERE lugar <= ? ORDER BY filme_id, lugar`,
        ...filmes, ...(depois ?? []), limite)
    },
    criticasDoAutor: (autorId: number, filmes: readonly number[]) =>
      consultar<Critica>(`SELECT * FROM criticas WHERE autor_id = ? AND filme_id IN (${interrogacoes(filmes)})`, autorId, ...filmes),
    /** A crítica e a média mudam juntas. */
    gravarCritica(filmeId: number, autorId: number, nota: number, texto: string): Critica | null {
      return juntos(() => {
        if (!db.prepare('SELECT 1 FROM filmes WHERE id = ?').get(filmeId)) return null
        const antes = db.prepare('SELECT nota FROM criticas WHERE filme_id = ? AND autor_id = ?').get(filmeId, autorId) as { nota: number } | undefined
        const critica = db.prepare(`INSERT INTO criticas (filme_id, autor_id, nota, texto, criada_em) VALUES (?, ?, ?, ?, ?)
          ON CONFLICT (filme_id, autor_id) DO UPDATE SET nota = excluded.nota, texto = excluded.texto RETURNING *`).get(filmeId, autorId, nota, texto, new Date().toISOString())
        db.prepare('UPDATE filmes SET soma = soma + ?, quantas = quantas + ? WHERE id = ?').run(nota - (antes?.nota ?? 0), antes ? 0 : 1, filmeId)
        return critica as unknown as Critica
      })
    },
  }
}
export type Repositorio = ReturnType<typeof criarRepositorio>
```

Repare que não existe `filme(id)`. Existe `filmes(ids)`. Quem quer um manda uma lista de um. Com isso, o desvio que leva ao N+1 **não está disponível** para quem chegar depois.

A função `criticasDe` resolve a parte mais difícil. Pedir “as críticas destes 50 filmes, 3 de cada” não é um `LIMIT` comum: ele cortaria o total. A janela `row_number()` numera as críticas **dentro de cada filme**, e o filtro fica com as três primeiras.

## Os carregadores

```ts src/api/carregadores.ts
import DataLoader from 'dataloader'
import type { Critica, Repositorio } from '../dados/repositorio.ts'
import { lerCursor } from '../dominio/pagina.ts'

/** Põe as linhas na ordem dos pedidos. Quem não veio vira nulo. */
async function porId<T extends { id: number }>(ids: readonly number[], buscar: (ids: readonly number[]) => Promise<T[]>) {
  const achados = new Map((await buscar(ids)).map((linha) => [linha.id, linha]))
  return ids.map((id) => achados.get(id) ?? null)
}
type PaginaDeCriticas = { filmeId: number; first: number; after: string | null }

/** Um conjunto novo por pedido. Se durasse mais, uma pessoa veria o que foi guardado para outra. */
export function criarCarregadores(repositorio: Repositorio, leitorId: number | null) {
  return {
    filmes: new DataLoader((ids: readonly number[]) => porId(ids, repositorio.filmes)),
    pessoas: new DataLoader((ids: readonly number[]) => porId(ids, repositorio.pessoas)),
    usuarios: new DataLoader((ids: readonly number[]) => porId(ids, repositorio.usuarios)),
    minhas: new DataLoader(async (filmes: readonly number[]) => {
      const minhas = new Map((leitorId ? await repositorio.criticasDoAutor(leitorId, filmes) : []).map((c) => [c.filme_id, c]))
      return filmes.map((id) => minhas.get(id) ?? null)
    }),
    criticas: new DataLoader(
      async (paginas: readonly PaginaDeCriticas[]) => {
        // Páginas com o mesmo tamanho e o mesmo ponto de partida cabem na mesma consulta.
        const grupos = Map.groupBy(paginas, ({ first, after }) => `${first}/${after}`)
        const achadas = new Map<PaginaDeCriticas, Critica[]>()
        await Promise.all([...grupos.values()].map(async (grupo) => {
          const { first, after } = grupo[0]!
          const linhas = Map.groupBy(await repositorio.criticasDe(grupo.map((p) => p.filmeId), first + 1, lerCursor(after)), (c) => c.filme_id)
          for (const pagina of grupo) achadas.set(pagina, linhas.get(pagina.filmeId) ?? [])
        }))
        return paginas.map((pagina) => achadas.get(pagina)!)
      },
      { cacheKeyFn: ({ filmeId, first, after }) => `${filmeId}/${first}/${after}` as unknown as PaginaDeCriticas },
    ),
  }
}
export type Carregadores = ReturnType<typeof criarCarregadores>
```

O DataLoader espera todos os campos daquele instante pedirem. Aí chama a função uma vez, com a lista inteira.

Dois cuidados são nossos:

- **Devolver na ordem dos pedidos.** O banco devolve na ordem que quiser. `porId` faz a entrega das sacolas nas portas certas.
- **Agrupar por argumento.** Quem pediu 3 críticas e quem pediu 10 não cabem na mesma consulta. `criticas` separa em grupos.

**A página inicial, em quatro idas**

```fluxo
Os 50 melhores filmes
As 50 diretoras
As 3 primeiras críticas de cada filme
As pessoas que escreveram as 150 críticas
```

A segunda e a terceira acontecem ao mesmo tempo. São três rodadas de espera.

> [!nao] Um carregador para o servidor inteiro
>
> Parece um bom cache. Só que ele guarda o que **uma** pessoa buscou e entrega a outra. `minhaCritica` mostraria a crítica do vizinho. E nada avisa quando o dado muda. Um conjunto por pedido, e joga fora.

> [!atencao] Quando não vale a pena juntar
>
> O lote trouxe 444 linhas, e o jeito ingênuo, 401. Pedimos uma linha a mais por filme, para saber se há próxima página. Em troca de 43 linhas, economizamos 247 viagens.
