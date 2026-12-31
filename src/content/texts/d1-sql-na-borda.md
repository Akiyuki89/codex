> [!definicao]
>
> O **D1** é um banco de dados com **tabelas e SQL**. Por dentro ele usa o **SQLite**, o banco que já vive no seu telefone. Você não instala, não atualiza e não paga por hora: o custo vem das **linhas lidas e gravadas**.

> [!analogia] O fichário do consultório
>
> Cada paciente tem uma ficha com os mesmos campos: nome, telefone, retorno. A atendente pede "todos os retornos de quinta" e recebe a pilha pronta. É mais organizado que uma gaveta de bilhetes, porque as fichas **têm o mesmo formato** e se ligam umas às outras.

```animacao
fichario-do-consultorio-cloudflare
```

## A primeira tabela

```sql migrations/0001_inicio.sql
CREATE TABLE pacientes (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  telefone TEXT NOT NULL UNIQUE
);
CREATE TABLE consultas (
  id INTEGER PRIMARY KEY,
  paciente_id INTEGER NOT NULL REFERENCES pacientes(id),
  dia TEXT NOT NULL
);
```

```json wrangler.jsonc
{
  "name": "consultorio",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "d1_databases": [{ "binding": "BANCO", "database_name": "consultorio" }]
}
```

```js index.js
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "POST") {
      const { nome, telefone, dia } = await request.json();
      try {
        const [novo] = await env.BANCO.batch([
          env.BANCO.prepare("INSERT INTO pacientes (nome, telefone) VALUES (?1, ?2) RETURNING id").bind(nome, telefone),
          env.BANCO.prepare("INSERT INTO consultas (paciente_id, dia) VALUES (last_insert_rowid(), ?1)").bind(dia),
        ]);
        return Response.json({ paciente: novo.results[0].id }, { status: 201 });
      } catch (e) {
        if (e.message.includes("UNIQUE")) return Response.json({ erro: "telefone já cadastrado" }, { status: 409 });
        throw e;
      }
    }
    const { results, meta } = await env.BANCO.prepare(
      `SELECT p.nome, c.dia FROM consultas c JOIN pacientes p ON p.id = c.paciente_id
       WHERE c.dia = ?1 ORDER BY p.nome`,
    ).bind(url.searchParams.get("dia")).run();
    return Response.json({ results, linhas_lidas: meta.rows_read });
  },
};
```

```text no computador, com o D1 local
{"paciente":1}
{"paciente":2}
{"erro":"telefone já cadastrado"}

{"results":[{"nome":"Ana","dia":"quinta"},{"nome":"Rui","dia":"quinta"}],"linhas_lidas":6}
{"results":[],"linhas_lidas":3}
```

O terceiro cadastro repetiu o telefone. O banco recusou, e a consulta de sexta **também não entrou**: o `batch` é tudo ou nada.

## Os três comandos do código

| Chamada | Devolve | Use quando |
| --- | --- | --- |
| `.run()` | `results`, `meta` e `success` | Sempre serve |
| `.first()` | Só a primeira linha, ou `null` | Buscar um item pelo número |
| `.raw()` | As linhas como listas, sem nomes | Muitas linhas e pressa |

E `env.BANCO.batch([...])` manda vários de uma vez. É uma viagem só até o banco, e conta como **uma** consulta no limite por pedido.

## Por que prepare e bind

O `?1` é um espaço reservado. O valor viaja **separado** do SQL, e nunca é lido como comando. Montar a frase com `+` abre a porta para a [SQL injection](/conceitos/sql-injection):

```js trecho
env.BANCO.prepare("SELECT * FROM pacientes WHERE nome = ?1").bind(nome);        // certo
env.BANCO.prepare("SELECT * FROM pacientes WHERE nome = '" + nome + "'");       // nunca
```

## Criar o banco de verdade

```bash
npx wrangler d1 create consultorio
npx wrangler d1 migrations apply consultorio --remote
```

O primeiro cria o banco e mostra o número de identificação. O segundo cria as tabelas. O `--remote` diz "na Cloudflare": **sem ele, o comando mexe no banco do seu computador**.

## Tamanho e preço

De **dezembro de 2026**:

| | Grátis | Pago |
| --- | --- | --- |
| Tamanho de um banco | 500 MB | 10 GB, sem aumento |
| Quantidade de bancos | 10 | Até 1 milhão; 100 mil incluídos |
| Linhas lidas | 5 milhões por dia | 25 bilhões por mês, depois US$ 0,001 por milhão |
| Linhas gravadas | 100 mil por dia | 50 milhões por mês, depois US$ 1,00 por milhão |
| Espaço | 5 GB no total | 5 GB, depois US$ 0,75 por GB |

O D1 foi pensado para **muitos bancos pequenos**, como um por cliente do seu sistema. Cada um atende **uma consulta por vez**: se ela leva 1 milissegundo, cabem cerca de mil por segundo.

```ramos
O D1 serve para o meu caso?
Olhe o tamanho e o ritmo
Site, blog, loja pequena, painel -> sim
Um banco por cliente -> sim, é o ponto forte
Um banco único com 200 GB -> não: Postgres com Hyperdrive
Milhares de gravações por segundo na mesma tabela -> não
```

> [!nao] O SQLite aceita quase tudo
>
> A coluna é `INTEGER`, e ele aceita a palavra "dez". Crie a tabela com `STRICT` no fim, `CREATE TABLE ... ( ... ) STRICT`, e o tipo errado passa a ser recusado.

> [!atencao] Uma lista de telas, uma lista de consultas
>
> O D1 mora num lugar do mundo, e cada consulta é uma viagem. Vinte consultas em fila numa página são vinte viagens. Junte com `JOIN`, com `batch` ou aproxime o código do banco com o [Smart Placement](/conceitos/smart-placement).
