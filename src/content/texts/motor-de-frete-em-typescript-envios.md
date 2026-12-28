> [!definicao]
>
> Uma **máquina de estados** diz em que situações algo pode estar e como passar de uma para outra. O envio nasce `contratado`, vira `coletado` e termina `entregue`, `extraviado` ou `cancelado`.

> [!analogia] A lagarta e a borboleta
>
> A lagarta tem patinhas e come folha. A borboleta tem asas. Não existe **lagarta com asas**, nem borboleta que volta para o casulo. Se você desenhasse um bicho só, com “asas (opcional)” e “patinhas (opcional)”, alguém acabaria criando um monstro.

```animacao
lagarta-e-borboleta-typescript
```

## O jeito que cria monstros

```ts
interface Envio {
  situacao: string
  entregueEm?: number
  recebidoPor?: string
  motivo?: string
}
```

Este tipo aceita um envio entregue sem data e um cancelado que alguém recebeu. Cada tela que o usa precisa adivinhar o que está preenchido.

## Uma forma para cada situação

```ts src/dominio/envio.ts
import type { Centavos } from './medidas.ts'

interface Base {
  id: string
  pedido: string
  servico: string
  preco: Centavos
}

/** Cada situação carrega só o que existe nela. Não há entrega sem data nem sem quem recebeu. */
export type Envio =
  | (Base & { situacao: 'contratado' })
  | (Base & { situacao: 'coletado'; coletadoEm: number })
  | (Base & { situacao: 'entregue'; coletadoEm: number; entregueEm: number; recebidoPor: string })
  | (Base & { situacao: 'extraviado'; coletadoEm: number; indenizacao: Centavos })
  | (Base & { situacao: 'cancelado'; motivo: string })

export type Evento =
  | { tipo: 'coletar' }
  | { tipo: 'entregar'; recebidoPor: string }
  | { tipo: 'extraviar'; indenizacao: Centavos }
  | { tipo: 'cancelar'; motivo: string }

export type Situacao = Envio['situacao']
type Na<S extends Situacao> = Extract<Envio, { situacao: S }>
type Do<T extends Evento['tipo']> = Extract<Evento, { tipo: T }>

/** A passagem recebe o envio e o evento já com o tipo exato daquela casa da tabela. */
type Passagens = { [S in Situacao]: { [T in Evento['tipo']]?: (envio: Na<S>, evento: Do<T>, agora: number) => Envio } }

const passagens: Passagens = {
  contratado: {
    coletar: (e, _, agora) => ({ ...e, situacao: 'coletado', coletadoEm: agora }),
    cancelar: (e, { motivo }) => ({ ...e, situacao: 'cancelado', motivo }),
  },
  coletado: {
    entregar: (e, { recebidoPor }, agora) => ({ ...e, situacao: 'entregue', entregueEm: agora, recebidoPor }),
    extraviar: (e, { indenizacao }) => ({ ...e, situacao: 'extraviado', indenizacao }),
  },
  entregue: {},
  extraviado: {},
  cancelado: {},
}

/** Devolve o envio novo, ou null quando o evento não cabe na situação atual. */
export function avancar(envio: Envio, evento: Evento, agora: number): Envio | null {
  // O TypeScript não liga sozinho as duas uniões; a tabela acima já garantiu o par.
  const passar = passagens[envio.situacao][evento.tipo] as ((e: Envio, ev: Evento, agora: number) => Envio) | undefined
  return passar?.(envio, evento, agora) ?? null
}
```

O que olhar neste arquivo:

- **`Extract`** pega, dentro da união, só a forma daquela situação. `Na<'coletado'>` tem `coletadoEm`, e `Na<'contratado'>` não.
- **`Passagens`** é uma tabela com linhas e colunas. O compilador preenche o tipo de cada casa: em `coletado.entregar`, o evento já tem `recebidoPor`.
- **Casas vazias são proibições.** `entregue: {}` diz que dali não se sai. Não foi preciso escrever um `if`.
- **`agora` é um parâmetro.** O teste escolhe a hora.

| Situação | coletar | entregar | extraviar | cancelar |
| --- | --- | --- | --- | --- |
| `contratado` | coletado | não | não | cancelado |
| `coletado` | não | entregue | extraviado | não |
| `entregue`, `extraviado`, `cancelado` | não | não | não | não |

## Guardar sem duplicar

```ts src/infra/envios-sqlite.ts
import { DatabaseSync } from 'node:sqlite'
import type { Envios } from '../aplicacao/fretes.ts'
import { ler } from '../contrato/esquema.ts'
import * as formas from '../contrato/formas.ts'
import type { Envio } from '../dominio/envio.ts'

/** O banco também é uma fronteira: o que sai dele passa pelo mesmo esquema. */
function abrir(linha: Record<string, unknown> | undefined): Envio | null {
  if (!linha) return null
  const lido = ler(formas.envio, JSON.parse(String(linha.estado)))
  if (!lido.ok) throw new Error(`Envio estragado no banco: ${lido.erros.join('; ')}`)
  return lido.valor
}

export function enviosNoSqlite(caminho: string): Envios {
  const banco = new DatabaseSync(caminho)
  banco.exec(`PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS envios (id TEXT PRIMARY KEY, pedido TEXT NOT NULL UNIQUE, estado TEXT NOT NULL) STRICT`)
  const inserir = banco.prepare('INSERT INTO envios VALUES (?, ?, ?) ON CONFLICT (pedido) DO NOTHING')
  const porPedido = banco.prepare('SELECT estado FROM envios WHERE pedido = ?')
  const porId = banco.prepare('SELECT estado FROM envios WHERE id = ?')
  const gravar = banco.prepare('UPDATE envios SET estado = ? WHERE id = ?')

  const buscar = (id: string) => abrir(porId.get(id))
  return {
    buscar,
    criar(envio) {
      inserir.run(envio.id, envio.pedido, JSON.stringify(envio))
      return abrir(porPedido.get(envio.pedido))!
    },
    mudar(id, mudar) {
      const atual = buscar(id)
      const novo = atual && mudar(atual)
      if (novo) gravar.run(JSON.stringify(novo), id)
      return novo
    },
  }
}
```

- `UNIQUE` no pedido e `ON CONFLICT DO NOTHING` fazem o banco ignorar a repetição. Em seguida, lemos **o que está gravado**, seja o novo ou o antigo.
- `mudar` recebe uma função. Como o `node:sqlite` é síncrono, nada entra entre a leitura e a gravação dentro deste processo.
- Se `avancar` devolver `null`, nada é gravado.

## A resposta que se perdeu

Este teste usa uma rede que entrega o pedido e **perde a volta** duas vezes:

```ts testes/motor.test.ts
test('a resposta se perde, o cliente repete, e existe um envio só', async () => {
  let vezes = 0
  const redeRuim: typeof fetch = async (...pedido) => {
    const res = await fetch(...pedido) // o servidor recebeu e gravou
    if (++vezes < 3) throw new TypeError('conexão caiu na volta')
    return res
  }
  const primeiro = await criarCliente(contrato, base, { fetch: redeRuim }).contratar(pedido('loja-1'))
```

Três chamadas chegaram ao servidor, e existe um envio. O cliente nem soube do tropeço.

E se a loja reaproveitar o mesmo número de pedido para outro serviço? Aí não é repetição, é engano, e a resposta é `pedido-ja-usado`.

> [!nao] Guardar a situação num texto livre
>
> `situacao: string` aceita `'Entregue'`, `'entregue '` e `'finalizado'`. Seis meses depois, há quatro jeitos de escrever a mesma coisa no banco, e nenhum relatório bate.

> [!atencao] Com vários processos
>
> Dois processos poderiam ler o mesmo envio e gravar por cima um do outro. Aí `mudar` precisa abrir uma transação com `BEGIN IMMEDIATE`, ou guardar um número de versão e conferi-lo no `UPDATE`. A porta não muda: ela já promete “ler, mudar e gravar sem ninguém no meio”.
