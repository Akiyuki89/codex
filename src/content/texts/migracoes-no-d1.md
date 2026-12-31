> [!definicao]
>
> Uma **migração** é um arquivo SQL que muda a estrutura do banco: cria tabela, acrescenta coluna. Os arquivos têm **número**, e o D1 anota numa tabela quais já rodaram. Assim, o banco do seu computador, o de testes e o de produção chegam ao **mesmo desenho**.

> [!analogia] O diário de obra
>
> O mestre escreve: dia 1, subi a parede; dia 2, abri a janela. Outra equipe que comece do zero segue as páginas **na ordem** e chega à mesma casa. Ninguém arranca a página do dia 1 para mudar a parede. Escreve-se o dia 3: derrubei a parede.

```animacao
diario-de-obra-cloudflare
```

## Do primeiro arquivo à mudança

```bash
npx wrangler d1 migrations create biblioteca inicio
```

O comando cria `migrations/0001_inicio.sql` vazio. Você escreve o SQL:

```sql migrations/0001_inicio.sql
CREATE TABLE livros (id INTEGER PRIMARY KEY, titulo TEXT NOT NULL);
INSERT INTO livros (titulo) VALUES ('Dom Casmurro'), ('A Hora da Estrela');
```

```text npx wrangler d1 migrations apply biblioteca --local
│ name            │ status │
├─────────────────┼────────┤
│ 0001_inicio.sql │ ✅     │
└─────────────────┴────────┘
```

Semanas depois, os livros precisam de um campo novo:

```sql migrations/0002_paginas.sql
ALTER TABLE livros ADD COLUMN paginas INTEGER;
UPDATE livros SET paginas = 256 WHERE titulo = 'Dom Casmurro';
```

```text o que falta, aplicar e conferir
Migrations to be applied:
┌──────────────────┐
│ Name             │
├──────────────────┤
│ 0002_paginas.sql │
└──────────────────┘
│ name             │ status │
├──────────────────┼────────┤
│ 0002_paginas.sql │ ✅     │
└──────────────────┴────────┘

{"id":1,"titulo":"Dom Casmurro","paginas":256}
{"id":2,"titulo":"A Hora da Estrela","paginas":null}

aplicar de novo:
✅ No migrations to apply!
```

A segunda rodada aplicou **só o arquivo novo**. A terceira não fez nada. Os livros antigos continuaram lá.

## Onde fica a memória

O D1 cria uma tabela dele no seu banco:

```text a tabela d1_migrations
{"id":1,"name":"0001_inicio.sql"}
{"id":2,"name":"0002_paginas.sql"}
```

É por ela que ele sabe o que já rodou. Se alguém **edita** o arquivo `0001` depois, nada acontece no seu banco, e tudo muda no banco novo do colega. Os dois ficam diferentes sem aviso.

## Local e remoto

| Comando | Muda qual banco |
| --- | --- |
| `... apply biblioteca --local` | O do seu computador |
| `... apply biblioteca --remote` | O da Cloudflare |

Escreva sempre um dos dois. Pela documentação de dezembro de 2026, o Wrangler trabalha no local quando você não diz nada, e a CLI nova, `cf`, trabalha no **remoto**.

## Trocar uma coluna com o site no ar

Durante a publicação, o código velho e o novo convivem por instantes. Uma mudança brusca quebra um dos dois. O caminho seguro tem três publicações:

**Renomear "fone" para "telefone"**

```fluxo
Migração: acrescenta a coluna telefone, vazia
Código: grava nas duas e lê da nova, ou da velha se a nova estiver vazia
Migração: copia o que faltava da velha para a nova
Código: usa só a nova
Dias depois, migração: remove a coluna fone
```

## Se a migração falhar

Um erro no meio de um arquivo desfaz **aquele arquivo**, e ele continua na lista do que falta. Os anteriores ficam.

```sql migrations/0003_autor.sql com o nome da tabela errado
ALTER TABLE livro ADD COLUMN autor TEXT;
```

```text aplicar e olhar o que ficou pendente
✘ [ERROR] no such table: livro: SQLITE_ERROR
Migrations to be applied:
┌────────────────┐
│ Name           │
├────────────────┤
│ 0003_autor.sql │
└────────────────┘
```

Corrija o arquivo e rode de novo. Como ele nunca foi aplicado, editar é permitido.

> [!nao] O SQLite não muda tudo com ALTER
>
> Trocar o tipo de uma coluna pede outro caminho: criar a tabela nova, copiar os dados, apagar a antiga e renomear. Faça isso num arquivo só e teste com uma cópia dos dados.

> [!atencao] Antes da migração, anote o ponto de volta
>
> Rode `npx wrangler d1 time-travel info biblioteca` e guarde o marcador que ele mostra. Se a mudança estragar algo, o [Time Travel](/conceitos/time-travel-no-d1) volta o banco para aquele instante.
