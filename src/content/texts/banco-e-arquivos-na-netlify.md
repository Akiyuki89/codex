> [!definicao]
>
> O **Netlify Database** é um banco **Postgres** que a plataforma cria para o seu projeto. O **Netlify Blobs** guarda arquivos e textos por um nome, como um guarda-volumes.

> [!analogia] O arquivo de fichas e o guarda-volumes
>
> No **arquivo de fichas**, tudo tem coluna certa, e você acha "todos os clientes de maio". No **guarda-volumes**, você entrega a mochila, recebe um número e só a encontra por ele.

```animacao
fichas-e-guarda-volumes-netlify
```

## Criar o banco

```bash
netlify database init
```

O comando faz perguntas, instala o pacote `@netlify/database` e cria a primeira migração. No computador, `netlify dev` sobe um Postgres local só para você.

## Criar a tabela

Uma **migração** é um arquivo SQL numerado. A Netlify aplica os que faltam, em ordem:

```sql netlify/database/migrations/0001_criar_recados.sql
CREATE TABLE recados (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  texto text NOT NULL
);
```

Em produção, a migração roda **antes** de o deploy ir ao ar. Se ela falha, o deploy não é publicado, e o site antigo continua.

## Usar na função

```js netlify/functions/recados.mjs
import { getDatabase } from "@netlify/database";

const banco = getDatabase();

export default async (req) => {
  if (req.method === "POST") {
    const { texto } = await req.json();
    const [novo] = await banco.sql`
      INSERT INTO recados (texto) VALUES (${texto}) RETURNING id, texto
    `;
    return Response.json(novo, { status: 201 });
  }

  const recados = await banco.sql`SELECT id, texto FROM recados ORDER BY id`;
  return Response.json(recados);
};

export const config = { path: "/api/recados" };
```

O `${texto}` dentro do `sql` vai como **parâmetro**, e não colado no comando. É a proteção contra injeção de SQL.

## Guardar arquivos

```js netlify/functions/foto.mjs
import { getStore } from "@netlify/blobs";

export default async (req) => {
  const fotos = getStore("fotos");
  await fotos.set("capa.webp", await req.arrayBuffer());
  return new Response("Guardada", { status: 201 });
};
```

## Um banco de fora também serve

Já tem um Postgres em outro lugar? Ponha o endereço em `DATABASE_URL` e use o pacote de sempre. Duas atenções:

- Funções abrem muitas conexões. Use o endereço com **pool** que o serviço oferece. Veja [pool de conexões](/conceitos/connection-pooling).
- Escolha a região do banco perto da região da função.

> [!sim] Teste a migração no preview
>
> O pull request cria uma cópia dos dados e aplica a mudança lá primeiro.

> [!nao] Gravar arquivo com `fs.writeFile`
>
> O disco da função é descartável. O arquivo some, sem aviso.

> [!atencao] O banco também gasta crédito
>
> O Netlify Database consome créditos de computação e tráfego enquanto está ativo. Em dezembro de 2026, o espaço em disco ainda não é cobrado.
