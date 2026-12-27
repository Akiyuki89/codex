> [!definicao]
>
> **Paginar** é entregar uma lista grande **aos pedaços**. Há dois jeitos: pedir a **página 40**, ou pedir **os próximos vinte depois deste**. O segundo se chama **cursor**.

> [!analogia] O marcador de página
>
> Para voltar à leitura, você pode **contar folhas** desde a capa até a 400, ou abrir direto onde está o **marcador**. Contar demora mais quanto mais longe você foi. E se alguém arrancar uma folha do começo, a contagem **cai no lugar errado**. O marcador não erra.

```animacao
marcador-de-pagina-express
```

## Por cursor

```ts livros.ts
import { DatabaseSync } from 'node:sqlite'

const banco = new DatabaseSync(':memory:')
banco.exec('CREATE TABLE livros (id INTEGER PRIMARY KEY, titulo TEXT, ano INTEGER) STRICT')

const inserir = banco.prepare('INSERT INTO livros (titulo, ano) VALUES (?, ?)')
for (let i = 1; i <= 50; i++) inserir.run(`Livro ${i}`, 1970 + i)

export interface Livro { id: number; titulo: string; ano: number }

const depoisDe = banco.prepare(`
  SELECT id, titulo, ano FROM livros
  WHERE id > ? AND ano >= ?
  ORDER BY id
  LIMIT ?
`)

export function listar(depois: number, anoMinimo: number, limite: number) {
  // pede um a mais, só para saber se há próxima
  const linhas = depoisDe.all(depois, anoMinimo, limite + 1) as unknown as Livro[]
  const itens = linhas.slice(0, limite)
  const proximo = linhas.length > limite ? itens.at(-1)!.id : null
  return { itens, proximo }
}
```

```ts app.ts
import express from 'express'
import { z } from 'zod'
import { listar } from './livros.ts'

const Consulta = z.object({
  depois: z.coerce.number().int().min(0).default(0),
  desde: z.coerce.number().int().default(0),
  limite: z.coerce.number().int().min(1).max(100).default(20),
})

const app = express()

app.get('/livros', (req, res) => {
  const { depois, desde, limite } = Consulta.parse(req.query)
  res.json(listar(depois, desde, limite))
})

app.listen(3000)
```

```bash
curl 'http://localhost:3000/livros?limite=2'
curl 'http://localhost:3000/livros?limite=2&depois=2'
curl 'http://localhost:3000/livros?desde=2019&limite=2'
```

```json Resposta
{"itens":[{"id":1,"titulo":"Livro 1","ano":1971},{"id":2,"titulo":"Livro 2","ano":1972}],"proximo":2}
{"itens":[{"id":3,"titulo":"Livro 3","ano":1973},{"id":4,"titulo":"Livro 4","ano":1974}],"proximo":4}
{"itens":[{"id":49,"titulo":"Livro 49","ano":2019},{"id":50,"titulo":"Livro 50","ano":2020}],"proximo":null}
```

O cliente devolve o `proximo` no campo `depois`. Quando ele vem `null`, acabou. Note que **filtro e paginação** convivem: o filtro entra no `WHERE`, e o cursor continua valendo.

## Por página

```sql
SELECT id, titulo FROM livros ORDER BY titulo, id LIMIT 20 OFFSET 780
```

O banco **lê e joga fora** 780 linhas para entregar 20. E, se alguém cadastra um livro enquanto a pessoa navega, uma linha aparece repetida.

| | Página (`OFFSET`) | Cursor |
| --- | --- | --- |
| Pular para a página 40 | Sim | Não |
| Mostrar “página 3 de 90” | Sim | Só com outra consulta |
| Velocidade no fim da lista | Cai | A mesma |
| Lista que muda o tempo todo | Repete ou pula | Certa |
| Combina com | Tabelas de administração | Rolagem infinita e APIs públicas |

## Ordenar pelo que a pessoa escolher

O nome de coluna **não** pode ser um [parâmetro da consulta](/conceitos/injecoes-no-express). A saída é um mapa com o que é permitido:

```ts ordem.ts
const ORDENS = {
  titulo: 'titulo, id',
  ano: 'ano, id',
  '-ano': 'ano DESC, id DESC',
} as const

export type Ordem = keyof typeof ORDENS

export function sqlDaLista(ordem: Ordem): string {
  return `SELECT id, titulo FROM livros ORDER BY ${ORDENS[ordem]} LIMIT ?`
}
```

No esquema do Zod, use `z.enum(['titulo', 'ano', '-ano']).default('titulo')`. O texto do visitante só **escolhe** uma opção, e nunca entra no SQL.

O `id` no fim da ordem não é enfeite. Dois livros do mesmo ano precisam de um **desempate**, ou a ordem entre eles muda de uma página para a outra.

## Cursor com outra ordem

Para ordenar por data, o cursor precisa dos **dois** valores, a data e o `id`:

```sql
SELECT id, titulo FROM livros
WHERE (criado_em, id) < ($1, $2)
ORDER BY criado_em DESC, id DESC
LIMIT 20
```

Junte os dois em um texto só para o cliente, que não deve se importar com o que há dentro. O artigo de [cursor](/conceitos/paginacao-por-cursor) mostra o índice que deixa isso rápido.

> [!nao] Confiar no limite que veio
>
> `?limite=1000000` derruba o servidor com um pedido. O `.max(100)` é o que segura.

> [!atencao] Contar é caro
>
> O `COUNT(*)` de uma tabela enorme pode custar mais do que a própria página. Se a tela não mostra o total, não calcule. Se mostra, guarde o número por alguns minutos no [cache](/conceitos/cache-no-express).
