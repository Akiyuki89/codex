> [!definicao]
>
> O serviço **api** guarda as regras: estoque, preço, pedido. Ele é um programa Node.js comum em um contêiner. O que o torna pronto para produção são cinco cuidados que não aparecem em tutorial.

> [!analogia] O estoquista cuidadoso
>
> O estoquista da Jandira não olha a prateleira, volta ao balcão e **depois** pega a cesta: nesse meio tempo, outro a levou. Ele põe a mão na cesta e diz "é minha" **em um gesto só**. E anota o número do pedido: se o mesmo papel chegar de novo, ele responde "esse já saiu".

```animacao
estoquista-cuidadoso-aws
```

## 1. O estoque em um gesto só

```js servidor.js, o pedido
"POST /api/pedidos": async (req) => {
  const { cesta, quantidade } = await lerCorpo(req);
  const chave = req.headers["idempotency-key"];
  if (!chave || !Number.isInteger(cesta) || !(quantidade > 0 && quantidade <= 20)) return [400, { erro: "pedido inválido" }];

  const cliente = await banco.connect();
  try {
    await cliente.query("BEGIN");
    const repetido = await cliente.query("SELECT id FROM pedidos WHERE chave = $1", [chave]);
    if (repetido.rowCount) { await cliente.query("ROLLBACK"); return [200, { pedido: repetido.rows[0].id, repetido: true }]; }

    const baixa = await cliente.query(
      "UPDATE cestas SET estoque = estoque - $2 WHERE id = $1 AND estoque >= $2 RETURNING preco_centavos", [cesta, quantidade]);
    if (!baixa.rowCount) { await cliente.query("ROLLBACK"); return [409, { erro: "sem estoque" }]; }

    const novo = await cliente.query(
      "INSERT INTO pedidos (chave, cesta, quantidade, total_centavos) VALUES ($1, $2, $3, $4) RETURNING id",
      [chave, cesta, quantidade, baixa.rows[0].preco_centavos * quantidade]);
    await cliente.query("COMMIT");
    return [201, { pedido: novo.rows[0].id }];
  } catch (erro) {
    await cliente.query("ROLLBACK").catch(() => {});
    if (erro.code !== "23505") throw erro; // 23505: a mesma chave chegou duas vezes no mesmo instante
    const { rows } = await cliente.query("SELECT id FROM pedidos WHERE chave = $1", [chave]);
    return [200, { pedido: rows[0].id, repetido: true }];
  } finally {
    cliente.release();
  }
}
```

A linha importante é `UPDATE … WHERE estoque >= $2`. Conferir e baixar acontecem **dentro do banco, juntos**. Dois clientes não conseguem levar a última cesta.

Sessenta pedidos ao mesmo tempo, para uma cesta com 25 no estoque:

```text 60 pedidos, 25 cestas
25 vendas (201)
35 recusas por falta de estoque (409)
estoque no fim: 0
```

Nem uma a mais.

## 2. O clique repetido

O mesmo pedido, mandado duas vezes com a mesma chave:

```text saída
{"pedido":"1"} → 201
{"pedido":"1","repetido":true} → 200
```

O segundo devolve o número do primeiro. Quem garante é a regra `UNIQUE` na coluna `chave`, e não o `if`. Se dois iguais chegarem **no mesmo instante**, os dois passam pelo `SELECT`, um grava, e o banco recusa o outro. A ideia geral está em [idempotência](/conceitos/idempotencia).

## 3. Desligar com educação

Numa publicação, o ECS manda um aviso (`SIGTERM`) e espera até `stopTimeout` antes de cortar. O programa usa esse tempo:

```js servidor.js, o fim
servidor.keepAliveTimeout = 65_000; // maior que os 60 s do balanceador

servidor.headersTimeout = 66_000;

// o ECS avisa com SIGTERM antes de desligar
process.on("SIGTERM", () => {
  log("info", { mensagem: "terminando os pedidos em andamento" });
  servidor.close(async () => { await banco.end(); process.exit(0); });
  servidor.closeIdleConnections();
});
```

```text Ao receber o aviso
{"nivel":"info","hora":"…","mensagem":"terminando os pedidos em andamento"}
código de saída: 0
```

Os 65 segundos de `keepAliveTimeout` também têm motivo. O balanceador guarda conexões por 60 segundos. Se o programa fechar **antes**, uma visita cai em uma conexão morta e vira um [502](/conceitos/502-503-e-504-no-balanceador-na-aws) por dia que ninguém explica.

## 4. A senha que ninguém digita

```hcl ecs.tf, trecho da tarefa da API
environment = [
  { name = "BANCO_HOST", value = aws_db_instance.loja.address },
  { name = "BANCO_NOME", value = "loja" },
  { name = "CACHE_URL", value = "rediss://${aws_elasticache_replication_group.loja.primary_endpoint_address}:6379" }
]

secrets = [
  { name = "BANCO_USUARIO", valueFrom = "${aws_db_instance.loja.master_user_secret[0].secret_arn}:username::" },
  { name = "BANCO_SENHA", valueFrom = "${aws_db_instance.loja.master_user_secret[0].secret_arn}:password::" }
]
```

`manage_master_user_password` faz o RDS **criar e guardar** a senha no Secrets Manager. O ECS a lê na hora de ligar a tarefa e entrega como variável. Ela não passa pelo repositório, pelo Terraform nem pelo GitHub.

Dois papéis diferentes trabalham aqui, e confundir os dois é o erro mais comum do ECS:

| Papel | Quem usa | Para quê |
|---|---|---|
| `execution_role` (preparo) | o ECS, **antes** de ligar | baixar a imagem, ler a senha, abrir o log |
| `task_role` (api) | o **seu código**, rodando | chamar SQS, S3 e o que precisar |

A senha troca a cada 7 dias por padrão, e a tarefa só a lê ao ligar. O programa precisa [lidar com a troca](/conceitos/rotacao-automatica-de-senhas-na-aws): a solução comum é ler o segredo de novo quando a conexão for recusada, ou publicar logo depois da troca.

## 5. Uma migração por vez

```js migrar.js
import { readdir, readFile } from "node:fs/promises";
import { banco } from "./banco.js";

const cliente = await banco.connect();
await cliente.query("SELECT pg_advisory_lock(812)"); // uma migração por vez
await cliente.query("CREATE TABLE IF NOT EXISTS migracoes (nome text PRIMARY KEY, quando timestamptz DEFAULT now())");
const feitas = new Set((await cliente.query("SELECT nome FROM migracoes")).rows.map((l) => l.nome));

for (const nome of (await readdir("migracoes")).sort()) {
  if (feitas.has(nome)) { console.log("já feita:", nome); continue; }
  await cliente.query("BEGIN");
  await cliente.query(await readFile(`migracoes/${nome}`, "utf8"));
  await cliente.query("INSERT INTO migracoes (nome) VALUES ($1)", [nome]);
  await cliente.query("COMMIT");
  console.log("aplicada:", nome);
}
cliente.release(true);
await banco.end();
```

Ela roda em uma **tarefa avulsa**, antes do código novo, com a mesma imagem. A tranca `pg_advisory_lock` impede que duas rodem juntas. Rodar duas vezes não faz mal:

```text Primeira e segunda vez
aplicada: 001-cestas-e-pedidos.sql

já feita: 001-cestas-e-pedidos.sql
```

Migrar ao ligar a API parece mais prático. Com 12 tarefas ligando juntas, são 12 migrações disputando a mesma tabela.

A seguir, [o CloudFront](/conceitos/web-no-ecs-cloudfront-na-frente-de-tudo).

> [!atencao] Apagar a coluna na mesma publicação
>
> Durante a troca, a versão antiga e a nova rodam **juntas** por alguns minutos. Se a migração apaga uma coluna que a antiga usa, metade dos clientes vê erro. Faça em duas publicações: na primeira, o código deixa de usar; na seguinte, a coluna sai.
