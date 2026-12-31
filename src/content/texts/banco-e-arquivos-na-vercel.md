> [!definicao]
>
> O **Marketplace** da Vercel liga serviços de outras empresas ao seu projeto. O **Vercel Blob** guarda arquivos: fotos, PDFs, relatórios.

> [!analogia] O prédio e a farmácia ao lado
>
> O prédio não vende remédio. Mas fez **convênio** com a farmácia da esquina: você pede na portaria, e ela já sabe o seu apartamento. A conta e o telefone continuam sendo da farmácia.

```animacao
convenio-com-a-farmacia-vercel
```

## Criar um Postgres

Pelo painel, abra **Storage** no projeto e escolha um banco. Pelo terminal:

```bash
vercel install neon
vercel env pull
```

O segundo comando traz as variáveis para o `.env.local`. Confira o nome: costuma ser `DATABASE_URL`.

## Usar no Recados

Tire a lista da memória e ponha o acesso ao banco em um arquivo só dele:

```js api/banco.js
import pg from "pg";

const banco = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });

export async function listar() {
  const { rows } = await banco.query("SELECT id, texto FROM recados ORDER BY id");
  return rows;
}

export async function criar(texto) {
  const { rows } = await banco.query(
    "INSERT INTO recados (texto) VALUES ($1) RETURNING id, texto",
    [texto],
  );
  return rows[0];
}
```

As rotas passam a esperar a resposta do banco:

```js api/app.js
app.get("/recados", async (req, res) => {
  res.json(await listar());
});
```

O `$1` manda o texto separado do comando. É a proteção contra injeção de SQL.

## Criar a tabela

```js api/migrar.js
import pg from "pg";

const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL });
await cliente.connect();
await cliente.query(`
  CREATE TABLE IF NOT EXISTS recados (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    texto text NOT NULL
  )
`);
await cliente.end();
console.log("Tabela pronta.");
```

Rode do seu computador, com a variável de produção, **antes** do deploy que usa a tabela. Os três arquivos foram testados com Postgres 17.

## Guardar arquivos

```js api/foto.js
import { put } from "@vercel/blob";

export async function POST(request) {
  const arquivo = await request.blob();
  const { url } = await put(`fotos/${crypto.randomUUID()}.webp`, arquivo, {
    access: "public",
  });
  return Response.json({ url }, { status: 201 });
}
```

Pela função, o limite é de 4,5 MB. Arquivos maiores devem ir **direto do navegador** para o Blob, com o envio pelo cliente que a documentação descreve.

> [!sim] Use o endereço com pool
>
> O Neon mostra dois endereços. O que tem `pooler` no nome aguenta muitas cópias da função.

> [!nao] `max: 50` conexões por cópia
>
> Dez cópias pedem quinhentas conexões, e o banco começa a recusar.

> [!atencao] Quem cobra é o parceiro
>
> O banco tem plano, limite e regra dele. Banco grátis costuma **dormir** depois de um tempo parado, e a primeira consulta demora.
