> [!definicao]
>
> Uma **chave de idempotência** é um código que a loja sorteia para cada compra e manda no cabeçalho `Idempotency-Key`. Pedir de novo com a mesma chave devolve a **mesma cobrança**, sem criar outra.

> [!analogia] O botão do semáforo
>
> Você aperta o botão do sinal de pedestres. Fica com pressa e aperta mais cinco vezes. O sinal abre **uma vez**. O botão não conta apertos: ele registra que **alguém quer atravessar**. A chave transforma o `POST` nesse botão.

```animacao
botao-do-semaforo-express
```

## O banco

```ts src/infra/banco.ts
import { DatabaseSync } from 'node:sqlite'

export function abrirBanco(caminho: string) {
  const banco = new DatabaseSync(caminho, { timeout: 5_000 })
  banco.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;

    CREATE TABLE IF NOT EXISTS lojistas (
      id TEXT PRIMARY KEY, chave_hash TEXT NOT NULL UNIQUE, url TEXT NOT NULL, segredo TEXT NOT NULL
    ) STRICT;

    CREATE TABLE IF NOT EXISTS cobrancas (
      id TEXT PRIMARY KEY,
      lojista TEXT NOT NULL REFERENCES lojistas (id),
      centavos INTEGER NOT NULL CHECK (centavos > 0),
      descricao TEXT NOT NULL,
      situacao TEXT NOT NULL CHECK (situacao IN ('pendente', 'paga', 'recusada'))
    ) STRICT, WITHOUT ROWID;

    CREATE TABLE IF NOT EXISTS chaves (
      lojista TEXT, chave TEXT, conteudo TEXT NOT NULL, cobranca TEXT NOT NULL,
      PRIMARY KEY (lojista, chave)
    ) STRICT, WITHOUT ROWID;

    CREATE TABLE IF NOT EXISTS lancamentos (
      movimento TEXT, conta TEXT, centavos INTEGER NOT NULL,
      PRIMARY KEY (movimento, conta)
    ) STRICT, WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS saldos (conta TEXT PRIMARY KEY, centavos INTEGER NOT NULL) STRICT, WITHOUT ROWID;

    CREATE TRIGGER IF NOT EXISTS somar_no_saldo AFTER INSERT ON lancamentos BEGIN
      INSERT INTO saldos VALUES (new.conta, new.centavos)
        ON CONFLICT (conta) DO UPDATE SET centavos = centavos + excluded.centavos;
    END;
    CREATE TRIGGER IF NOT EXISTS livro_nao_muda BEFORE UPDATE ON lancamentos
      BEGIN SELECT RAISE(ABORT, 'O livro não se apaga: lance o contrário'); END;
    CREATE TRIGGER IF NOT EXISTS livro_nao_some BEFORE DELETE ON lancamentos
      BEGIN SELECT RAISE(ABORT, 'O livro não se apaga: lance o contrário'); END;

    CREATE TABLE IF NOT EXISTS saida (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      destino TEXT NOT NULL, tipo TEXT NOT NULL, corpo TEXT NOT NULL,
      tentativas INTEGER NOT NULL DEFAULT 0,
      proxima_em INTEGER DEFAULT 0, -- NULL: desistimos, alguém precisa olhar
      erro TEXT
    ) STRICT;
    CREATE INDEX IF NOT EXISTS saida_prontas ON saida (proxima_em) WHERE proxima_em IS NOT NULL;
  `)
  return banco
}
export type Banco = ReturnType<typeof abrirBanco>
```

O que olhar nesse arquivo:

- **`PRIMARY KEY (lojista, chave)`**: a chave vale por loja. Uma loja nunca recebe a cobrança de outra.
- **`synchronous = FULL`**: o `COMMIT` só termina quando o disco confirma. Faltou luz? O que foi aceito continua lá.
- **`STRICT` e `CHECK`**: mesmo um erro nosso não grava valor negativo nem situação inventada.
- **Os gatilhos** (*triggers*) do livro ficam para o [artigo do livro-razão](/conceitos/cobrancas-com-express-livro-razao).

## As tabelas atrás das portas

```ts src/infra/tabelas.ts
import type { Mensagem, Tabelas } from '../aplicacao/portas.ts'
import type { Cobranca } from '../dominio/cobranca.ts'
import type { Banco } from './banco.ts'

const PAGINA = 1_000

/** Cada comando é preparado uma vez e reaproveitado em todos os pedidos. */
export function criarTabelas(banco: Banco): Tabelas {
  const criar = banco.prepare('INSERT INTO cobrancas VALUES (?, ?, ?, ?, ?)')
  const buscar = banco.prepare('SELECT * FROM cobrancas WHERE id = ?')
  const mudar = banco.prepare('UPDATE cobrancas SET situacao = ? WHERE id = ?')
  const pagina = banco.prepare('SELECT * FROM cobrancas WHERE id > ? AND id < ? ORDER BY id LIMIT ?')
  const buscarChave = banco.prepare('SELECT conteudo, cobranca FROM chaves WHERE lojista = ? AND chave = ?')
  const guardarChave = banco.prepare('INSERT INTO chaves VALUES (?, ?, ?, ?)')
  const lancar = banco.prepare('INSERT INTO lancamentos VALUES (?, ?, ?)')
  const saldo = banco.prepare('SELECT centavos FROM saldos WHERE conta = ?')
  const por = banco.prepare('INSERT INTO saida (destino, tipo, corpo) VALUES (?, ?, ?)')
  const apagar = banco.prepare('DELETE FROM saida WHERE id = ?')
  const adiar = banco.prepare('UPDATE saida SET tentativas = tentativas + 1, proxima_em = ?, erro = ? WHERE id = ?')
  const pegar = banco.prepare(`
    UPDATE saida SET proxima_em = :devolverEm
    WHERE id IN (
      SELECT id FROM saida
      WHERE proxima_em <= :agora AND destino NOT IN (SELECT value FROM json_each(:menos))
      ORDER BY proxima_em LIMIT :limite
    )
    RETURNING id, destino, tipo, corpo, tentativas
  `)

  return {
    cobrancas: {
      criar: (c) => void criar.run(c.id, c.lojista, c.centavos, c.descricao, c.situacao),
      buscar: (id) => buscar.get(id) as Cobranca | undefined,
      mudarSituacao: (c) => void mudar.run(c.situacao, c.id),
      // Página por página: nem a lista inteira na memória, nem uma leitura aberta por minutos.
      *entre(desde, ate) {
        for (let linhas; (linhas = pagina.all(desde, ate, PAGINA) as Cobranca[]).length > 0; desde = linhas.at(-1)!.id)
          yield* linhas
      },
    },
    chaves: {
      buscar: (lojista, chave) => buscarChave.get(lojista, chave) as { conteudo: string; cobranca: string } | undefined,
      guardar: (...valores) => void guardarChave.run(...valores),
    },
    livro: {
      lancar(movimento, linhas) {
        for (const l of linhas) lancar.run(movimento, l.conta, l.centavos)
      },
      saldo: (conta) => Number(saldo.get(conta)?.centavos ?? 0),
    },
    saida: {
      por: (m) => void por.run(m.destino, m.tipo, m.corpo),
      pegar: ({ menos, ...resto }) => pegar.all({ ...resto, menos: JSON.stringify(menos) }) as Mensagem[],
      apagar: (id) => void apagar.run(id),
      adiar: (id, para, erro) => void adiar.run(para === null ? null : Math.round(para), erro, id),
    },
  }
}
```

Os comandos SQL são **preparados uma vez**, quando o programa liga. O banco já sabe como executá-los e só recebe os valores. Isso economiza tempo e fecha a porta para [injeção de SQL](/conceitos/injecoes-no-express).

## Uma viagem para muitos pedidos

O `COMMIT` é a parte cara, porque espera o disco. Fazer um por pedido limita o servidor. Este arquivo junta os que chegaram quase ao mesmo tempo:

```ts src/infra/cofre-em-lote.ts
import type { Cofre, Tabelas } from '../aplicacao/portas.ts'
import type { Banco } from './banco.ts'

type Pedido = { trabalho: (t: Tabelas) => unknown; resolve: (valor: any) => void; reject: (erro: unknown) => void }

/** Junta as transações que chegaram juntas num COMMIT só. Cada uma continua sendo tudo ou nada. */
export function cofreEmLote(banco: Banco, tabelas: Tabelas): Cofre {
  const marcar = banco.prepare('SAVEPOINT pedido')
  const voltar = banco.prepare('ROLLBACK TO pedido')
  const soltar = banco.prepare('RELEASE pedido')
  let fila: Pedido[] = []

  function gravarLote() {
    const lote = fila
    fila = []
    const respostas: (() => void)[] = []
    try {
      banco.exec('BEGIN IMMEDIATE')
      for (const { trabalho, resolve, reject } of lote) {
        marcar.run()
        try {
          const valor = trabalho(tabelas)
          respostas.push(() => resolve(valor))
        } catch (erro) {
          voltar.run() // desfaz só este pedido; os vizinhos do lote ficam
          respostas.push(() => reject(erro))
        }
        soltar.run()
      }
      banco.exec('COMMIT')
    } catch (erro) {
      if (banco.isTransaction) banco.exec('ROLLBACK')
      for (const { reject } of lote) reject(erro)
      return
    }
    for (const responder of respostas) responder()
  }

  return {
    ler: (consulta) => consulta(tabelas),
    transacao(trabalho) {
      return new Promise((resolve, reject) => {
        if (fila.push({ trabalho, resolve, reject }) === 1) setImmediate(gravarLote)
      })
    },
  }
}
```

Aqui há um problema novo. Se quarenta pedidos dividem uma transação e um deles quebra uma regra, os outros não podem pagar por isso. O **`SAVEPOINT`** resolve: ele marca um ponto dentro da transação, e `ROLLBACK TO` volta só até ali.

**Um lote com um pedido ruim**

```fluxo
BEGIN
Pedido 1: marca, grava, solta
Pedido 2: marca, quebra uma regra, volta à marca
Pedido 3: marca, grava, solta
COMMIT: ficam o 1 e o 3
```

As respostas saem **depois** do `COMMIT`. Ninguém ouve “anotado” de algo que ainda pode sumir.

## As três respostas possíveis

| O que chegou | Resposta | Por quê |
| --- | --- | --- |
| Chave nova | `202` e `repetida: false` | Criamos a cobrança |
| Chave conhecida, mesmos dados | `202` e `repetida: true` | Devolvemos a que já existia, com a situação de agora |
| Chave conhecida, outros dados | `422` | A loja reaproveitou uma chave por engano |

> [!nao] Conferir a chave antes, fora da transação
>
> “Procura a chave; se não achar, grava” em dois passos deixa uma fresta. Dois pedidos iguais procuram juntos, os dois não acham, e os dois gravam. Aqui a busca e a gravação estão no **mesmo passo**, e a chave primária segura o que escapar.

> [!atencao] Chaves não vivem para sempre
>
> Esta tabela só cresce. Em produção, apague as chaves com mais de alguns dias, numa tarefa noturna. O prazo precisa ser maior que o tempo em que a loja ainda pode insistir.
