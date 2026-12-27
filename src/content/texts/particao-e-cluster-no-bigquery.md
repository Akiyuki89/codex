> [!definicao]
>
> **Particionar** é dividir uma tabela em pedaços por uma coluna, como a data. **Agrupar**, ou *cluster*, é ordenar as linhas dentro de cada pedaço. Os dois fazem a consulta **ler menos**.

> [!analogia] O arquivo do escritório
>
> Há uma **caixa para cada dia**. Dentro dela, as pastas estão em **ordem de estado**. "Pedidos da Bahia, em 3 de dezembro": pega-se **uma** caixa e abre-se **um** pedaço dela. Sem isso, alguém revira o arquivo inteiro.

```animacao
caixa-por-dia
```

## As duas juntas

```sql
CREATE TABLE vendas.pedidos_novo
PARTITION BY DATE(criado_em)
CLUSTER BY estado, cliente_id
OPTIONS (
  require_partition_filter = TRUE,
  partition_expiration_days = 1825 -- cinco anos
)
AS SELECT * FROM vendas.pedidos_antigo;
```

| | Partição | Cluster |
| --- | --- | --- |
| Por | Uma coluna: data, hora ou número | Até **4** colunas, em ordem |
| Sabe-se antes quanto vai ler? | **Sim** | Só depois de rodar |
| Apagar um pedaço | De graça, na hora | Não se aplica |
| Bom para | Datas | Colunas com muitos valores: cliente, produto |

## O filtro que funciona

```sql
-- lê um dia
SELECT COUNT(*) FROM vendas.pedidos
WHERE criado_em >= TIMESTAMP '2026-12-03'
  AND criado_em < TIMESTAMP '2026-12-04';

-- leria a tabela INTEIRA: a data só é descoberta depois.
-- com require_partition_filter, a consulta nem começa
SELECT COUNT(*) FROM vendas.pedidos
WHERE FORMAT_TIMESTAMP('%Y-%m-%d', criado_em) = '2026-12-03';
```

> [!atencao] A ordem do cluster importa
>
> Com `CLUSTER BY estado, cliente_id`, filtrar por `estado` ajuda. Filtrar **só** por `cliente_id` ajuda pouco. É como a lista telefônica: em ordem de sobrenome, ela não serve para achar pelo nome.

> [!atencao] Partição pequena demais
>
> Dividir por hora uma tabela de 1 GB cria milhares de pedaços minúsculos, e a consulta gasta mais tempo abrindo caixas do que lendo. Se o dia tem poucos megas, divida por **mês**, ou use só o cluster.

## A resposta pronta

O painel da diretoria faz a mesma soma a cada minuto. Uma **visão materializada** guarda o resultado e soma só o que chegou depois:

```sql
CREATE MATERIALIZED VIEW vendas.por_dia
PARTITION BY dia
AS
SELECT
  DATE(criado_em) AS dia,
  estado,
  COUNT(*) AS pedidos,
  SUM(total) AS receita
FROM vendas.pedidos
GROUP BY dia, estado;
```

O melhor: a consulta antiga, na tabela original, passa a usar a visão **sozinha** quando dá.

> [!nao] `LIMIT 10` para economizar
>
> O limite corta o que **aparece**, e não o que é **lido**. `SELECT * FROM tabela LIMIT 10` em uma tabela sem cluster é cobrado pela tabela inteira. Para espiar, use a aba de prévia, que é de graça.

> [!dominio]
>
> Escolha só as colunas que precisa. Em uma tabela de cem colunas, trocar `SELECT *` por três delas costuma economizar mais do que qualquer partição. É a otimização mais barata e a mais esquecida.
