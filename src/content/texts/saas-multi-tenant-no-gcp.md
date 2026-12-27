> [!definicao]
>
> Um sistema **multi-tenant** atende várias empresas com a mesma instalação. Cada empresa é um **tenant**, ou inquilino, e nunca pode ver os dados de outra.

> [!analogia] O prédio e as casas
>
> No **prédio**, todos dividem o elevador, a água e o porteiro: sai barato, e o vizinho barulhento incomoda. Na **casa**, nada é dividido, e o telhado é todo seu para consertar. Um condomínio pode ter **os dois**.

```animacao
predio-ou-casa
```

## Os três modelos

| Modelo | O que se divide | Custo por cliente | Isolamento |
| --- | --- | --- | --- |
| **Compartilhado** | Serviço e tabelas, com a coluna `tenant_id` | Baixíssimo | Depende do código e do banco |
| **Ponte** | Serviço dividido, um **banco** por cliente | Médio | Bom |
| **Separado** | Um **projeto** do Google Cloud por cliente | Alto | O maior |

É comum misturar: os pequenos no compartilhado, e o banco que exige contrato especial em um projeto só dele.

## O filtro que ninguém esquece

Contar que todo `SELECT` terá `WHERE tenant_id = ...` é contar que ninguém vai errar, nunca. Deixe o **PostgreSQL** filtrar:

```sql
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos FORCE ROW LEVEL SECURITY;

CREATE POLICY so_do_inquilino ON pedidos
  USING (tenant_id = current_setting('app.tenant_id')::uuid)
  WITH CHECK (tenant_id = current_setting('app.tenant_id')::uuid);
```

```ts inquilino.ts
import type { Pool, PoolClient } from "pg";

export async function comInquilino<T>(
  banco: Pool,
  tenantId: string, // vem do token já verificado, e nunca da URL
  fazer: (c: PoolClient) => Promise<T>,
): Promise<T> {
  const c = await banco.connect();
  try {
    await c.query("BEGIN");
    // o "true" faz valer só até o fim da transação
    await c.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
    const r = await fazer(c);
    await c.query("COMMIT");
    return r;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
```

> [!atencao] Sem o `true`, a conexão vaza o inquilino
>
> A conexão volta para o *pool* lembrando do cliente anterior. O próximo pedido lê os dados de **outra empresa**. É o pior erro possível em um SaaS, e só aparece com movimento.

> [!atencao] O dono da tabela ignora a regra
>
> Por isso o `FORCE`. E a aplicação usa um usuário comum: um administrador do banco passa por cima de tudo.

## O vizinho barulhento

| Recurso | Limite por cliente |
| --- | --- |
| Pedidos por segundo | [Cloud Armor](/conceitos/cloud-armor) ou API Gateway, pela chave do cliente |
| Tarefas em segundo plano | Uma fila do Cloud Tasks para os grandes |
| Consultas pesadas | Tempo máximo por consulta e réplica de leitura |
| Armazenamento | Uma cota no plano contratado, medida todo dia |

## Um projeto por cliente

A [fábrica de projetos](/conceitos/platform-engineering-no-gcp) cria cada um igual. Os ganhos: a conta sai separada, o acesso também, e **apagar o cliente** é apagar o projeto. O preço: atualizar 300 projetos, em ondas, com um painel que diga em que versão cada um está.

> [!nao] Um caso especial no código para cada cliente grande
>
> `if (cliente === "acme")` começa com um. Com vinte, ninguém sabe o que o sistema faz. Diferença entre clientes é **configuração**, ou é um recurso que todos podem comprar.

> [!dominio]
>
> Ponha o `tenant_id` em **todo** registro, rastro e métrica de custo desde o primeiro dia. Com ele, você responde "o problema é de todos ou da Acme?" em dez segundos, e descobre que o cliente que paga R$ 500 custa R$ 900. Sem ele, as duas respostas levam uma semana.
