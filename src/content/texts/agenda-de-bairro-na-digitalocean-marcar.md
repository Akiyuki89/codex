> [!definicao]
>
> O **horário em dobro** nasce entre olhar e gravar. Os dois programas olham, os dois veem "livre", os dois gravam. A solução é não separar as duas coisas: **gravar é a pergunta**, e o banco responde sim ou não.

> [!analogia] Os ganchos do corredor
>
> Na creche há uma fileira de ganchos. A mochila pequena ocupa um, e a grande, com lancheira e casaco, ocupa **três seguidos**. Não é preciso lista nem fiscal: num gancho ocupado, a segunda mochila não entra. Se dos três um já tem dono, a família procura outro trecho e não deixa a lancheira pendurada sozinha.

```animacao
ganchos-do-corredor-digitalocean
```

## As tabelas

```sql sql/001-tabelas.sql
create table negocio (
  id      uuid primary key default gen_random_uuid(),
  apelido text not null unique check (apelido ~ '^[a-z0-9-]{3,40}$'),
  nome    text not null,
  fuso    text not null default 'America/Sao_Paulo',
  versao  bigint not null default 0 -- sobe a cada mudança na agenda
);

-- O crachá do dono. Guardamos só o resumo: quem copiar a tabela não entra em lugar nenhum.
create table acesso (
  resumo  bytea primary key,
  negocio uuid not null references negocio on delete cascade
);

create table servico (
  negocio uuid not null references negocio on delete cascade,
  id      text not null,
  nome    text not null,
  minutos int not null check (minutos between 15 and 480 and minutos % 15 = 0),
  primary key (negocio, id)
);

create table profissional (
  negocio uuid not null references negocio on delete cascade,
  id      text not null,
  nome    text not null,
  abre    time not null,
  fecha   time not null check (fecha > abre),
  dias    int[] not null, -- 1 é segunda-feira
  primary key (negocio, id)
);

create table marcacao (
  negocio      uuid not null references negocio on delete cascade,
  id           uuid not null default gen_random_uuid(),
  chave        text not null, -- o celular manda a mesma chave se precisar repetir o pedido
  profissional text not null,
  servico      text not null,
  cliente      text not null,
  telefone     text not null,
  inicio       timestamptz not null,
  estado       text not null default 'marcada' check (estado in ('marcada', 'cancelada')),
  primary key (negocio, id),
  unique (negocio, chave),
  -- A dupla impede marcar com o profissional de outro negócio.
  foreign key (negocio, profissional) references profissional,
  foreign key (negocio, servico) references servico
);

-- Cada quarto de hora ocupado é uma linha. A chave primária é a regra: não há duas iguais.
create table ocupado (
  negocio      uuid not null,
  profissional text not null,
  quando       timestamptz not null,
  marcacao     uuid not null,
  primary key (negocio, profissional, quando),
  foreign key (negocio, marcacao) references marcacao on delete cascade
);
create index on ocupado (negocio, marcacao);

create table lembrete (
  negocio    uuid not null,
  marcacao   uuid not null,
  tentar_em  timestamptz not null,
  tentativas int not null default 0,
  enviado_em timestamptz,
  primary key (negocio, marcacao),
  foreign key (negocio, marcacao) references marcacao on delete cascade
);
create index lembrete_pendente on lembrete (tentar_em) where enviado_em is null;
```

O que cada escolha compra:

| Trecho | O que garante |
| --- | --- |
| `ocupado` com chave (negócio, profissional, quando) | Um quarto de hora tem um dono só |
| Chaves estrangeiras com o negócio junto | Ninguém marca com a profissional de outro salão |
| `unique (negocio, chave)` | O pedido repetido é reconhecido |
| `versao` no negócio | Saber se a agenda mudou, sem olhar a agenda |
| `acesso.resumo` | Guardar o crachá embaralhado, e não o crachá |
| Índice só dos lembretes pendentes | A lista de enviados cresce sem atrapalhar |

O PostgreSQL tem uma ferramenta mais elegante para períodos, a restrição de exclusão, usada na [agenda de clínicas](/conceitos/agenda-com-postgresql). A grade de quinze minutos é mais simples, funciona em qualquer banco e combina com salão, que já trabalha em horários redondos. Em troca, não dá para marcar às 10h07.

## A gravação

```ts src/infra/negocios-postgres.ts
import { createHash } from 'node:crypto'
import type pg from 'pg'
import type { Agenda, Linha, Negocio, Negocios } from '../aplicacao/portas.ts'
import type { Profissional, Servico } from '../dominio/agenda.ts'
import { transacao } from './banco.ts'

class Ocupado extends Error {}

export const negociosPostgres = (banco: pg.Pool): Negocios => ({
  async achar(apelido) {
    const { rows } = await banco.query<Negocio>('select id, nome, fuso, versao from negocio where apelido = $1', [apelido])
    return rows[0]
  },

  async peloCracha(cracha) {
    const { rows } = await banco.query<Negocio>(
      'select n.id, n.nome, n.fuso, n.versao from acesso a join negocio n on n.id = a.negocio where a.resumo = $1',
      [createHash('sha256').update(cracha).digest()],
    )
    return rows[0]
  },

  agenda: (negocio) => agendaPostgres(banco, negocio),
})

/** O negócio entra uma vez, aqui. Nenhum método aceita outro, então ninguém esquece o filtro. */
const agendaPostgres = (banco: pg.Pool, negocio: string): Agenda => ({
  async servico(id) {
    const { rows } = await banco.query<Servico>('select id, nome, minutos from servico where negocio = $1 and id = $2', [negocio, id])
    return rows[0]
  },

  async equipe() {
    const { rows } = await banco.query<Profissional>(
      'select id, nome, abre::text, fecha::text, dias from profissional where negocio = $1 order by nome',
      [negocio],
    )
    return rows
  },

  async ocupados(de, ate) {
    const { rows } = await banco.query<{ profissional: string; quando: Date }>(
      'select profissional, quando from ocupado where negocio = $1 and quando >= $2 and quando < $3',
      [negocio, new Date(de), new Date(ate)],
    )
    const mapa = new Map<string, Set<number>>()
    for (const { profissional, quando } of rows) {
      const dele = mapa.get(profissional) ?? new Set()
      mapa.set(profissional, dele.add(quando.getTime()))
    }
    return mapa
  },

  async marcar(pedido, pedacos, lembrarEm) {
    try {
      return await transacao(banco, async (c) => {
        const nova = await c.query<{ id: string }>(
          `insert into marcacao (negocio, chave, profissional, servico, cliente, telefone, inicio)
           values ($1, $2, $3, $4, $5, $6, $7) on conflict (negocio, chave) do nothing returning id`,
          [negocio, pedido.chave, pedido.profissional, pedido.servico, pedido.cliente, pedido.telefone, new Date(pedido.inicio)],
        )
        if (!nova.rows[0]) {
          const antiga = await c.query<{ id: string }>('select id from marcacao where negocio = $1 and chave = $2', [negocio, pedido.chave])
          return antiga.rows[0]!
        }
        const { id } = nova.rows[0]
        // Sempre do mais cedo para o mais tarde: assim dois pedidos nunca esperam um pelo outro.
        const { rowCount } = await c.query(
          `insert into ocupado (negocio, profissional, quando, marcacao)
           select $1, $2, quando, $3 from unnest($4::timestamptz[]) as quando order by quando
           on conflict do nothing`,
          [negocio, pedido.profissional, id, pedacos.map((t) => new Date(t))],
        )
        if (rowCount !== pedacos.length) throw new Ocupado()
        await c.query('insert into lembrete (negocio, marcacao, tentar_em) values ($1, $2, $3)', [negocio, id, new Date(lembrarEm)])
        await c.query('update negocio set versao = versao + 1 where id = $1', [negocio])
        return { id }
      })
    } catch (erro) {
      if (erro instanceof Ocupado) return 'ocupado'
      throw erro
    }
  },

  cancelar: (id) =>
    transacao(banco, async (c) => {
      const { rowCount } = await c.query(
        "update marcacao set estado = 'cancelada' where negocio = $1 and id = $2 and estado = 'marcada'",
        [negocio, id],
      )
      if (!rowCount) return false
      await c.query('delete from ocupado where negocio = $1 and marcacao = $2', [negocio, id])
      await c.query('delete from lembrete where negocio = $1 and marcacao = $2', [negocio, id])
      await c.query('update negocio set versao = versao + 1 where id = $1', [negocio])
      return true
    }),

  async *tudo() {
    let depoisDe = '00000000-0000-0000-0000-000000000000'
    for (;;) {
      const { rows } = await banco.query<Omit<Linha, 'inicio'> & { inicio: Date }>(
        `select id, inicio, profissional, servico, cliente, telefone, estado from marcacao
         where negocio = $1 and id > $2 order by id limit 1000`,
        [negocio, depoisDe],
      )
      for (const linha of rows) yield { ...linha, inicio: linha.inicio.getTime() }
      if (rows.length < 1000) return
      depoisDe = rows.at(-1)!.id
    }
  },
})
```

Siga o método `marcar`:

1. **A marcação entra primeiro.** Se a chave já existe, é o mesmo pedido de novo, e devolvemos a antiga.
2. **Os quartos de hora entram em ordem.** `on conflict do nothing` pula os ocupados.
3. **Contamos.** Pedimos três e entraram dois? Alguém tem um deles. Desfazemos **tudo**.
4. **Lembrete e versão** fecham a mesma transação.

A **ordem** do passo 2 parece capricho. Imagine Ana gravando 10h e depois 10h15, e Bia gravando 10h15 e depois 10h. Cada uma segura um e espera o outro, para sempre. É o *deadlock*. Se todo mundo começa pelo mais cedo, a segunda espera na primeira linha, sem segurar nada que a outra queira.

## Quem pode mexer no quê

```sql sql/002-permissoes.sql
-- O programa usa o usuário web, que mexe em linhas. Mudar tabelas é só da migração.
grant usage on schema public to web;
grant select on negocio, acesso, servico, profissional to web;
grant update (versao) on negocio to web;
grant select, insert, update (estado) on marcacao to web;
grant select, insert, delete on ocupado to web;
grant select, insert, delete, update (tentar_em, tentativas, enviado_em) on lembrete to web;
```

O programa entra no banco como `web`, que não apaga marcação nem muda tabela. Se alguém encontrar uma falha no programa, o estrago tem limite. A dona das tabelas é a conta `doadmin`, usada só pela migração.

## A prova

```ts testes/agenda.test.ts (trecho)
test('trinta pessoas no mesmo horário, em duas cópias do programa: uma fica com ele', async () => {
  const respostas = await Promise.all(Array.from({ length: 30 }, (_, i) => marcar('10:00', {}, i % 2 ? web : outraCopia)))
  const estados = respostas.map((r) => r.status)
  assert.equal(estados.filter((s) => s === 201).length, 1)
  assert.equal(estados.filter((s) => s === 409).length, 29)
  assert.equal(await contar('ocupado'), 3) // 45 minutos, três quartos de hora
})
```

Os trinta pedidos entram por **duas cópias** do programa, cada uma com as próprias conexões. Um recebe 201, vinte e nove recebem 409, e o banco tem três linhas. Se a trava estivesse na memória do programa, cada cópia teria dado o horário a alguém.

## O pedido repetido

No metrô, o celular manda o pedido, e a resposta se perde no túnel. O aplicativo tenta de novo. Sem cuidado, o segundo pedido recebe "horário ocupado", **ocupado por ele mesmo**. A pessoa desiste, e o salão espera alguém que acha que não marcou.

A chave resolve. O celular sorteia um número antes do primeiro envio e usa o mesmo nas repetições.

> [!nao] Conferir antes e gravar depois
>
> `select` para ver se está livre, `if`, `insert`. Funciona em todos os testes feitos por uma pessoa só. Falha no dia em que a profissional mais procurada abre a agenda do mês, que é quando importa.

> [!atencao] Quinze minutos são uma decisão de negócio
>
> A grade está gravada no código e na tabela. Mudar para cinco minutos multiplica as linhas por três e pede uma migração. Pergunte aos clientes **antes**. Para um consultório que atende em blocos de sete minutos, este desenho seria o errado.
