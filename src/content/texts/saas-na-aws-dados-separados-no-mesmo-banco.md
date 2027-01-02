> [!definicao]
>
> Todas as empresas gravam nas **mesmas tabelas**, e uma coluna diz de quem é cada linha. O perigo é uma consulta esquecer de filtrar por ela. A **segurança por linha** do PostgreSQL resolve isso no lugar certo: o próprio banco acrescenta o filtro.

> [!analogia] O arquivo com atendente
>
> Em um arquivo aberto, cada funcionário promete olhar só as pastas da própria empresa. Um dia alguém pega a pasta errada. No arquivo com **atendente**, a pessoa mostra o crachá e só recebe as pastas daquela empresa. Pedir "todas as pastas" devolve todas **as dela**.

```animacao
atendente-do-arquivo-aws
```

## A regra no banco

```sql 001-empresas.sql
CREATE TABLE pedidos (
  empresa_id uuid NOT NULL REFERENCES empresas,
  id         bigint GENERATED ALWAYS AS IDENTITY,
  cliente    text NOT NULL,
  total      numeric(10,2) NOT NULL,
  criado     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (empresa_id, id) -- a empresa vem primeiro em tudo
);
CREATE INDEX pedidos_recentes ON pedidos (empresa_id, criado DESC);

-- a parede: o banco acrescenta este filtro em toda leitura e toda escrita
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos FORCE ROW LEVEL SECURITY; -- vale também para a dona da tabela
CREATE POLICY so_da_empresa ON pedidos
  USING      (empresa_id = (SELECT current_setting('app.empresa')::uuid))
  WITH CHECK (empresa_id = (SELECT current_setting('app.empresa')::uuid));
```

Parte por parte:

- `USING` decide o que pode ser **lido**, alterado e apagado;
- `WITH CHECK` decide o que pode ser **gravado**: sem ele, a empresa A criaria um pedido em nome da B;
- `FORCE` faz a regra valer também para quem é dono da tabela;
- `current_setting('app.empresa')` é um bilhete preso à transação, com o número da empresa;
- o `(SELECT …)` em volta faz o banco ler o bilhete uma vez por consulta, e não uma vez por linha.

## Quem entra no banco

```sql o papel da API
-- a API entra com este papel: sem superpoderes e sem ser dona de nada
DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'api_saas') THEN CREATE ROLE api_saas LOGIN NOBYPASSRLS; END IF;
END $$;
GRANT SELECT, INSERT, UPDATE, DELETE ON pedidos TO api_saas;
GRANT SELECT ON empresas TO api_saas;
```

Superusuário e papel com `BYPASSRLS` **ignoram** a regra inteira. No RDS, o usuário criado com o banco cuida das migrações; a API usa outro, sem poder nenhum além de ler e gravar.

## Dizer a empresa, uma vez só

```js banco.js
/** Tudo o que roda dentro enxerga uma empresa só. Fora daqui, ninguém recebe uma conexão. */
export async function comEmpresa(empresa, fazer) {
  const con = await pool.connect();
  try {
    await con.query("BEGIN");
    await con.query("SELECT set_config('app.empresa', $1, true)", [empresa]); // true: some no fim da transação
    const r = await fazer(con);
    await con.query("COMMIT");
    return r;
  } catch (erro) {
    await con.query("ROLLBACK").catch(() => {});
    throw erro;
  } finally {
    con.release();
  }
}
```

O `true` no `set_config` é o detalhe que segura tudo. As conexões são **reaproveitadas**: a mesma linha atende a empresa A agora e a B no instante seguinte. Com `true`, o bilhete some no fim da transação. Com `false`, ele ficaria grudado na conexão, e a próxima empresa leria os dados da anterior.

O resto do código recebe a conexão já dentro da função. Não existe outro caminho até o banco.

## A prova

Duas empresas: o mercado A com 300 pedidos e o B com 20 mil. A API esquece o filtro de propósito:

```text resultado, em um PostgreSQL 17
SELECT sem WHERE, mercado A: 300 pedidos de 1 empresa
SELECT sem WHERE, mercado B: 20000 pedidos de 1 empresa
A grava em nome de B:        new row violates row-level security policy for table "pedidos"
A apaga tudo, sem WHERE:     300 linhas, todas dela
conexão sem empresa:         unrecognized configuration parameter "app.empresa"
1.000 chamadas misturadas, 10 conexões: respostas trocadas: 0
```

A terceira linha é o banco recusando a gravação. A quinta mostra o melhor dos defeitos: quem esquece de dizer a empresa recebe um **erro**, e não uma lista com tudo.

Guarde esse teste no projeto e rode a cada mudança. Uma tabela nova sem a regra é o jeito mais comum de a parede ganhar um buraco.

## Tabela nova sem regra

Uma consulta ao catálogo do banco encontra as esquecidas:

```sql rode no pipeline, e falhe se vier alguma linha
SELECT c.relname
  FROM pg_class c
  JOIN pg_attribute a ON a.attrelid = c.oid AND a.attname = 'empresa_id'
 WHERE c.relkind = 'r'
   AND NOT (c.relrowsecurity AND c.relforcerowsecurity);
```

## E a velocidade?

Como a empresa é a primeira coluna do índice, o banco vai direto às linhas dela:

```text plano da consulta "20 pedidos mais recentes", sem WHERE
Limit (actual rows=20 loops=1)
  InitPlan 1
    ->  Result (actual rows=1 loops=1)
  ->  Index Scan using pedidos_recentes on pedidos (actual rows=20 loops=1)
        Index Cond: (empresa_id = (InitPlan 1).col1)
```

Os 20 mil pedidos do vizinho não são nem visitados.

## Com o RDS Proxy no meio

O [RDS Proxy](/conceitos/rds-proxy) divide poucas conexões entre muitas funções. Quando uma sessão muda uma configuração com `SET` ou `set_config`, ele **prende** aquela conexão ao cliente até a sessão acabar, e a vantagem encolhe. Duas saídas:

```ramos
Como a API se conecta ao banco?
API no ECS, com conexões próprias -> não precisa do proxy; o pool do programa resolve
Muitas Lambdas -> vigie a métrica DatabaseConnectionsCurrentlySessionPinned antes de contar com a economia
```

## O que foi testado

A regra, as tentativas de furar e as mil chamadas misturadas rodaram em PostgreSQL. O comportamento do proxy vem da documentação da AWS.

A seguir, [cada empresa com o próprio domínio](/conceitos/saas-na-aws-dominio-proprio-por-cliente).

> [!atencao] A regra não cobre tudo
>
> Visões antigas rodam com o poder de quem as criou e podem furar a regra: crie-as com `security_invoker = true`. Arquivos no S3, filas e cache também não conhecem o banco: neles, a empresa precisa estar na **chave** de cada objeto.
