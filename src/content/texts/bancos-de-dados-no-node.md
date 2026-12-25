## A camada de dados

> [!definicao]
>
> A **camada de dados** é a parte da aplicação que conversa com o banco. O Node.js é rápido, mas, se o banco for mal usado, o sistema inteiro engasga.

São três preocupações: **gerenciar conexões**, **evitar injeção** e **escolher o nível de abstração**.

## O alicerce — drivers e connection pool

Abrir uma conexão com o banco a cada requisição é caro. Por isso, usamos um **pool**: um conjunto de conexões que ficam abertas.

```fluxo
Pega uma conexão emprestada
Executa a consulta
Devolve a conexão ao pool
```

### Com PostgreSQL

```js
import { Pool } from "pg";

// Um pool só para toda a aplicação
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20, // máximo de conexões deste processo
  idleTimeoutMillis: 30_000,
});

async function buscarUsuario(id) {
  // $1 é um marcador: o texto SQL e o valor seguem SEPARADOS
  const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  return rows[0];
}
```

> [!nao] Nunca concatene valores na consulta
>
> Os parâmetros (`$1`) são o que impede a **SQL injection**. Com concatenação, o valor pode virar parte do comando.

> [!atencao] O max é por processo
>
> Com 10 pods e `max: 20`, são até 200 conexões. O total precisa caber no limite do banco, que no PostgreSQL é de 100 por padrão.

### Com MongoDB

O `MongoClient` já tem um pool interno. Crie um e reutilize em toda a aplicação:

```js
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL);
await client.connect();

const db = client.db("loja");
await db.collection("logs").insertOne({ mensagem: "Iniciou", em: new Date() });
```

---

## O mundo SQL — Sequelize e Prisma

O banco fala em tabelas e linhas. O JavaScript fala em objetos. Um **ORM (Object-Relational Mapping)** traduz um para o outro.

### A velha guarda, Sequelize

Segue o padrão **Active Record**: o objeto é a linha do banco e sabe se salvar.

```js
const user = await User.findOne({ where: { email: "ana@exemplo.com" } });
user.name = "Novo nome";
await user.save();
```

### A nova guarda, Prisma

Gera um cliente **com tipos** a partir do esquema. O retorno é um objeto simples, e as operações ficam no cliente.

```ts
const user = await prisma.user.update({
  where: { email: "ana@exemplo.com" },
  data: { name: "Novo nome" },
});
```

---

| | Sequelize | Prisma |
| --- | --- | --- |
| Estilo | Active Record | Cliente gerado a partir do esquema |
| Tipos no TypeScript | Adaptados, mais verbosos | Automáticos e precisos |
| Migrations | Escritas à mão, com `up` e `down` | Calculadas a partir do esquema |
| Indicação | Manter sistemas existentes | Projetos novos com TypeScript |

> [!atencao] Cuidado com a versão do Prisma
>
> O exemplo acima vale até a versão 7. A 7 já tinha abandonado o antigo motor em Rust, e a 8 mudou também a forma de definir o esquema e os comandos. Fixe a versão no projeto e siga a documentação dela.

## O mundo NoSQL — Mongoose

O MongoDB aceita documentos de qualquer formato. Em uma aplicação grande, isso vira pesadelo. O **Mongoose** é um **ODM (Object Data Modeling)** e impõe um esquema do lado da aplicação.

- **Schema:** a definição da estrutura e das regras.
- **Model:** a classe criada a partir do Schema, com os métodos de consulta.
- **Middleware (hooks):** funções que rodam antes ou depois de uma operação.

```js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, select: false }, // não vem nas consultas
  role: { type: String, enum: ["admin", "dev"], default: "dev" },
});

// Antes de salvar, troca a senha pelo hash
userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await gerarHash(this.password);
  }
});

export const User = mongoose.model("User", userSchema);
```

> [!atencao] Duas pegadinhas
>
> O `unique` **não valida**: ele cria um índice único, e o erro vem do banco, com o código 11000. E o hook de `save` **não roda** em `updateOne()` nem em `findOneAndUpdate()`: uma troca de senha por esse caminho gravaria o texto puro.

## Armadilhas de performance

### 1. O problema N+1

Você busca uma lista e, para cada item, faz outra consulta.

- **Cenário:** 100 posts e seus autores.
- **Errado:** 1 consulta dos posts + 100 dos autores = **101 consultas**.
- **Certo:** trazer os autores junto, em 1 ou 2 consultas.

```ts
const posts = await prisma.post.findMany({ include: { author: true } });
```

### 2. Falta de índice

Nenhum ORM salva você disso. Os campos usados em `WHERE`, `JOIN` e `ORDER BY` são os candidatos. Mas não indexe tudo: cada índice ocupa espaço e deixa a escrita mais lenta. Confirme com o `EXPLAIN`.

### 3. Alterar o banco à mão

O código muda, e o banco também. Use **migrations**, para que cada mudança fique versionada no Git e seja aplicada pela esteira de deploy. Durante o deploy, a versão antiga e a nova convivem, então a mudança precisa funcionar com as duas.

---

## Resumo

1. **Driver ou ORM:** o ORM é produtivo no CRUD do dia a dia. Para relatórios complexos, use SQL ou um query builder, como o Knex.
2. **Projeto novo com TypeScript:** o Prisma é uma ótima escolha.
3. **MongoDB com regras de negócio:** o Mongoose garante a consistência dos dados.
4. **Um pool por processo:** nunca abra conexões dentro das rotas.
