> [!definicao]
>
> Um **valor pré-calculado** é uma conta feita na hora de **gravar** para não ser refeita a cada leitura. A nota do restaurante é lida milhares de vezes por dia e muda algumas. Vale pagar um pouco mais na escrita.

> [!analogia] O placar do ginásio
>
> Ninguém reconta a partida do começo para saber quanto está o jogo. Quando sai uma cesta, o placar **soma dois**. Se o juiz anula, tira dois. Quem olha para cima vê o número pronto, seja uma pessoa ou dez mil.

```animacao
placar-do-ginasio-next
```

## O banco

```ts src/infra/banco.ts
import { DatabaseSync, type SQLInputValue } from 'node:sqlite'
import type { Guia } from '../aplicacao/portas.ts'
import type { Avaliacao } from '../dominio/avaliacao.ts'
import type { Filtros, Restaurante } from '../dominio/restaurante.ts'

export const POR_PAGINA = 24
export type Opiniao = Pick<Avaliacao, 'nota' | 'texto' | 'quando'> & { autor: string }

const ORDEM: Record<string, string> = { nota: 'nota DESC, votos DESC, slug', barato: 'preco, nota DESC, slug', nome: 'nome, slug' }
const CAMPOS = `slug, nome, bairro, cozinha, preco, descricao, foto, dono, votos, nota`

export function abrirBanco(arquivo: string) {
  const db = new DatabaseSync(arquivo, { timeout: 2_000 })
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    CREATE TABLE IF NOT EXISTS pessoas (id TEXT PRIMARY KEY, nome TEXT NOT NULL, senha TEXT NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS restaurantes (
      slug TEXT PRIMARY KEY, nome TEXT NOT NULL, bairro TEXT NOT NULL, cozinha TEXT NOT NULL,
      preco INTEGER NOT NULL CHECK (preco BETWEEN 1 AND 4), descricao TEXT NOT NULL, foto TEXT NOT NULL,
      dono TEXT NOT NULL, soma INTEGER NOT NULL DEFAULT 0, votos INTEGER NOT NULL DEFAULT 0,
      nota REAL GENERATED ALWAYS AS (CASE votos WHEN 0 THEN 0 ELSE round(1.0 * soma / votos, 1) END) STORED
    ) STRICT;
    CREATE TABLE IF NOT EXISTS avaliacoes (
      restaurante TEXT NOT NULL, pessoa TEXT NOT NULL, nota INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5),
      texto TEXT NOT NULL, quando INTEGER NOT NULL, PRIMARY KEY (restaurante, pessoa)
    ) STRICT, WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS por_nota ON restaurantes (nota DESC, votos DESC, slug);
    CREATE INDEX IF NOT EXISTS recentes ON avaliacoes (restaurante, quando DESC);
  `)
  return db
}

// O SQLite devolve objetos sem protótipo, e o React só leva do servidor ao navegador objetos comuns.
const uma = <T>(linha: unknown) => (linha ? ({ ...linha } as T) : undefined)
const varias = <T>(linhas: unknown[]) => linhas.map((linha) => ({ ...(linha as T) }))

/** Tudo o que o guia lê e grava. As consultas ficam preparadas, prontas para repetir. */
export function guiaNoSqlite(db: DatabaseSync) {
  const ficha = db.prepare(`SELECT ${CAMPOS} FROM restaurantes WHERE slug = ?`)
  const famosos = db.prepare('SELECT slug FROM restaurantes ORDER BY votos DESC, slug LIMIT ?')
  const doDono = db.prepare(`SELECT ${CAMPOS} FROM restaurantes WHERE dono = ? ORDER BY nome`)
  const opinioes = db.prepare(`
    SELECT a.nota, a.texto, a.quando, p.nome AS autor FROM avaliacoes a JOIN pessoas p ON p.id = a.pessoa
    WHERE a.restaurante = ? ORDER BY a.quando DESC LIMIT 10`)
  const minha = db.prepare('SELECT nota, texto FROM avaliacoes WHERE restaurante = ? AND pessoa = ?')
  const gravar = db.prepare(`
    INSERT INTO avaliacoes VALUES (:restaurante, :pessoa, :nota, :texto, :quando)
    ON CONFLICT DO UPDATE SET nota = excluded.nota, texto = excluded.texto, quando = excluded.quando`)
  const somar = db.prepare('UPDATE restaurantes SET soma = soma + ?, votos = votos + ? WHERE slug = ?')
  const mudar = db.prepare('UPDATE restaurantes SET descricao = ?, preco = ? WHERE slug = ?')

  return {
    ficha: (slug: string) => uma<Restaurante>(ficha.get(slug)),
    famosos: (quantos: number) => varias<{ slug: string }>(famosos.all(quantos)),
    doDono: (dono: string) => varias<Restaurante>(doDono.all(dono)),
    opinioes: (slug: string) => varias<Opiniao>(opinioes.all(slug)),
    minhaAvaliacao: (slug: string, pessoa: string) => uma<{ nota: number; texto: string }>(minha.get(slug, pessoa)),

    buscar(f: Filtros) {
      const partes: [string, SQLInputValue][] = []
      if (f.bairro) partes.push(['bairro = ?', f.bairro])
      if (f.cozinha) partes.push(['cozinha = ?', f.cozinha])
      if (f.preco) partes.push(['preco = ?', f.preco])
      if (f.texto) partes.push(["nome LIKE ? ESCAPE '\\'", `%${f.texto.replace(/[\\%_]/g, '\\$&')}%`])
      const onde = partes.map(([sql]) => sql).join(' AND ') || '1'
      const consulta = db.prepare(`SELECT ${CAMPOS} FROM restaurantes WHERE ${onde} ORDER BY ${ORDEM[f.ordem]} LIMIT ? OFFSET ?`)
      // Pede um a mais para saber se existe próxima página, sem contar tudo.
      const limites = [POR_PAGINA + 1, (f.pagina - 1) * POR_PAGINA]
      const achados = varias<Restaurante>(consulta.all(...partes.map(([, valor]) => valor), ...limites))
      return { itens: achados.slice(0, POR_PAGINA), temMais: achados.length > POR_PAGINA }
    },

    donoDe: async (slug: string) => uma<Restaurante>(ficha.get(slug))?.dono ?? null,
    async mudarFicha(slug, { descricao, preco }) {
      mudar.run(descricao, preco, slug)
    },
    async guardarAvaliacao(a) {
      db.exec('BEGIN IMMEDIATE')
      try {
        const antes = uma<{ nota: number }>(minha.get(a.restaurante, a.pessoa))
        gravar.run(a)
        somar.run(a.nota - (antes?.nota ?? 0), antes ? 0 : 1, a.restaurante)
        db.exec('COMMIT')
      } catch (erro) {
        db.exec('ROLLBACK')
        throw erro
      }
    },
  } satisfies Guia & Record<string, unknown>
}
```

O que olhar:

- **`nota ... GENERATED`** é uma coluna que o próprio SQLite calcula a partir de `soma` e `votos`. Não há como a nota discordar dos votos.
- **`PRIMARY KEY (restaurante, pessoa)`** impede a segunda avaliação da mesma pessoa. O `ON CONFLICT` troca a antiga pela nova.
- **`guardarAvaliacao`** soma só a **diferença**. Quem mudou de 1 para 4 acrescenta 3, e o número de votos fica igual.
- **`POR_PAGINA + 1`** pede um item a mais. Se ele veio, existe próxima página, e ninguém precisou contar a tabela.
- **O índice `por_nota`** guarda os restaurantes já em ordem. A página inicial lê os primeiros 24 e para.

## O objeto que não atravessa

A nossa primeira construção falhou com `params.hasOwnProperty is not a function`. O `node:sqlite` devolve objetos **sem protótipo**, uma precaução contra nomes de coluna maliciosos. O Next.js e o React esperam objetos comuns.

As funções `uma` e `varias` copiam cada linha com `{ ...linha }`. Ficam no arquivo do banco, e o resto do projeto nem sabe que o problema existiu.

## Dados de mentira, no tamanho de verdade

Com dez restaurantes, tudo é rápido. O programa abaixo cria o volume que revela os defeitos:

```ts ferramentas/semear.ts
import { randomFillSync } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import sharp from 'sharp'
import { BAIRROS, COZINHAS } from '../src/dominio/restaurante.ts'
import { abrirBanco } from '../src/infra/banco.ts'
import { guardarSenha } from '../src/infra/senhas.ts'

const FOTOS = 8
const RESTAURANTES = 2_000
const PESSOAS = 500
const OPINIOES = 60 // por restaurante
const NOMES = ['Tempero', 'Panela', 'Fogão', 'Varanda', 'Quintal', 'Horta', 'Brasa', 'Cais']
const FRASES = ['Comida quente e atendimento rápido.', 'Voltaria pelo tempero, não pela fila.', 'Sobremesa para dividir em três.']

mkdirSync('dados', { recursive: true })
mkdirSync('public/fotos', { recursive: true })
for (let i = 0; i < FOTOS; i++) await pintar(`public/fotos/${i}.jpg`)

/** Foto de mentira: manchas grandes, médias e pequenas somadas, para pesar como uma de verdade. */
async function pintar(arquivo: string) {
  const [largura, altura] = [2400, 1600]
  const soma = new Float32Array(largura * altura * 3)
  for (const [detalhe, peso] of [[12, 0.55], [60, 0.25], [300, 0.15], [1200, 0.05]]) {
    const raw = { width: detalhe, height: (detalhe * 2) / 3, channels: 3 } as const
    const manchas = randomFillSync(Buffer.alloc(raw.width * raw.height * 3))
    const camada = await sharp(manchas, { raw }).resize(largura, altura).raw().toBuffer()
    for (let p = 0; p < soma.length; p++) soma[p] += camada[p] * peso
  }
  const pronta = Buffer.from(Uint8ClampedArray.from(soma))
  await sharp(pronta, { raw: { width: largura, height: altura, channels: 3 } }).jpeg({ quality: 85 }).toFile(arquivo)
}

const db = abrirBanco(process.env.BANCO ?? 'dados/guia.db')
const senha = await guardarSenha('abacaxi-com-hortela')
const pessoa = db.prepare('INSERT INTO pessoas VALUES (?, ?, ?)')
const restaurante = db.prepare('INSERT INTO restaurantes (slug, nome, bairro, cozinha, preco, descricao, foto, dono) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
const opiniao = db.prepare('INSERT INTO avaliacoes VALUES (?, ?, ?, ?, ?)')

db.exec('BEGIN')
for (let p = 0; p < PESSOAS; p++) pessoa.run(`p${p}`, `Pessoa ${p}`, senha)
for (let r = 0; r < RESTAURANTES; r++) {
  const nome = `${NOMES[r % NOMES.length]} ${r + 1}`
  const [bairro, cozinha] = [BAIRROS[r % 5], COZINHAS[Math.floor(r / 5) % 5]]
  const descricao = `Cozinha ${cozinha} no bairro ${bairro}, com mesas na calçada e cardápio do dia.`
  restaurante.run(`r${r + 1}`, nome, bairro, cozinha, 1 + (r % 4), descricao, `/fotos/${r % FOTOS}.jpg`, `p${r % PESSOAS}`)
  for (let o = 1; o <= OPINIOES; o++) {
    const nota = 1 + ((r * 7 + o * o) % 5)
    opiniao.run(`r${r + 1}`, `p${(r + o) % PESSOAS}`, nota, FRASES[o % 3], 1_790_000_000_000 + o * 3_600_000)
  }
}
db.exec(`UPDATE restaurantes SET (soma, votos) = (SELECT sum(nota), count(*) FROM avaliacoes WHERE restaurante = slug)`)
db.exec('COMMIT; ANALYZE')
console.log(`${RESTAURANTES} restaurantes e ${RESTAURANTES * OPINIOES} avaliações`)
```

```bash
npm install
npm run semear
```

```text
2000 restaurantes e 120000 avaliações
```

Para ver o site enquanto monta, use dois terminais: `npm run reservas` em um e `npm run dev` no outro. Ele abre em `http://localhost:4100`.

As fotos também são inventadas: manchas de vários tamanhos, somadas até pesarem cerca de 500 KB. Uma foto lisa comprimiria tanto que a medição mentiria.

Todas as pessoas, de `p0` a `p499`, entram com a senha `abacaxi-com-hortela`. O dono do restaurante `r1` é `p0`, o do `r2` é `p1`, e assim por diante.

> [!nao] Somar sem transação
>
> Gravar a avaliação e, depois, atualizar a soma em dois comandos soltos funciona por meses. No dia em que o programa cair entre um e outro, a nota fica errada **para sempre**, sem nenhum erro no registro.

> [!atencao] SQLite aguenta um site?
>
> Para leitura num servidor só, aguenta muito. O limite é outro: as consultas são **síncronas**, e enquanto uma roda, o Node.js não atende mais ninguém. Aqui cada uma leva frações de milissegundo. Com consultas pesadas ou vários servidores, troque o adaptador por [PostgreSQL](/tecnologias/postgresql).
