> [!definicao]
>
> O bronze guarda tudo o que chegou: repetido, fora de ordem e, às vezes, errado. A **prata** tem uma linha por pedido, conferida. Entre as duas acontece a limpeza, e é nela que um relatório ganha ou perde a confiança das pessoas.

> [!analogia] A triagem da cozinha
>
> Os caixotes chegam da feira. Alguém separa os legumes **estragados**, põe à parte e anota o defeito. Dos pacotes repetidos, fica o mais novo. Só então vai para a geladeira. Se metade do caixote veio ruim, ninguém cozinha: liga-se para o fornecedor.

```animacao
triagem-da-cozinha-aws
```

## Por que Iceberg

Um arquivo no S3 não se altera: só se troca inteiro. Mudar o status de um pedido exigiria reescrever o arquivo do mês. O **Iceberg** é um formato de tabela por cima dos arquivos, com um índice do que vale agora. Ele permite:

- `UPDATE`, `DELETE` e `MERGE` em dados no S3;
- que quem lê nunca veja uma carga pela metade;
- voltar a ver a tabela como ela era ontem.

```sql athena-tabelas.sql
CREATE TABLE prata.pedidos (
  id bigint, loja string, cliente bigint, status string,
  total_centavos bigint, criado_em timestamp, atualizado_em timestamp)
PARTITIONED BY (month(criado_em))
LOCATION 's3://quitanda-lago-123456789012/prata/pedidos/'
TBLPROPERTIES ('table_type' = 'ICEBERG', 'format' = 'parquet', 'write_compression' = 'zstd');
```

O `month(criado_em)` separa os arquivos por mês, e quem consulta nem precisa saber disso: filtrar por data já pula os outros meses.

## A limpeza, em três tempos

```sql prata.sql
-- 1. Lê o que chegou e dá um motivo a cada linha recusada
create or replace temp table chegou as
select *,
       case
         when id is null                                       then 'sem número'
         when total_centavos < 0                               then 'total negativo'
         when status not in ('pago', 'entregue', 'cancelado')  then 'status desconhecido'
         when criado_em > atualizado_em                        then 'mudou antes de existir'
       end as motivo
  from bronze;

insert into quarentena select * from chegou where motivo is not null;

-- 2. Do mesmo pedido, fica a versão mais nova
create or replace temp table novos as
select * exclude (motivo) from chegou
 where motivo is null
qualify row_number() over (partition by id order by atualizado_em desc) = 1;

-- 3. Junta com o que já existia; versão velha não apaga versão nova
merge into pedidos p using novos n on p.id = n.id
 when matched and n.atualizado_em > p.atualizado_em then update
 when not matched then insert;
```

1. Cada linha ganha um motivo de recusa, ou nenhum. As recusadas vão para a **quarentena**, com o texto do motivo.
2. Das repetidas, fica a de `atualizado_em` maior.
3. O `MERGE` atualiza o que existe e cria o que não existe. A condição `n.atualizado_em > p.atualizado_em` impede que um arquivo velho, reprocessado, desfaça uma mudança nova.

```text três cargas: número, status, centavos e hora da última mudança
chegaram 5 linhas:
   1 entregue 9000 10:50
   2 pago 4500 10:30

chegou uma versão velha do 1 e uma nova do 2:
   1 entregue 9000 10:50
   2 cancelado 4500 11:10
o mesmo arquivo de novo:
   1 entregue 9000 10:50
   2 cancelado 4500 11:10
quarentena:
   3 status desconhecido
   4 total negativo
```

A última carga é o mesmo arquivo de novo, e nada mudou. Esse é o teste que permite repetir qualquer passo depois de uma falha, sem medo.

## A mesma junção no Athena

```sql athena-prata.sql
MERGE INTO prata.pedidos p
USING (
  SELECT id, loja, cliente, status, total_centavos, criado_em, atualizado_em
    FROM (SELECT b.*, row_number() OVER (PARTITION BY id ORDER BY atualizado_em DESC) AS ordem
            FROM bronze.pedidos b
           WHERE dia >= date_format(current_date - interval '1' day, '%Y-%m-%d')
             AND id IS NOT NULL
             AND total_centavos >= 0
             AND status IN ('pago', 'entregue', 'cancelado')
             AND criado_em <= atualizado_em)
   WHERE ordem = 1
) n ON p.id = n.id
WHEN MATCHED AND n.atualizado_em > p.atualizado_em THEN UPDATE SET
  status = n.status, total_centavos = n.total_centavos, atualizado_em = n.atualizado_em
WHEN NOT MATCHED THEN INSERT (id, loja, cliente, status, total_centavos, criado_em, atualizado_em)
  VALUES (n.id, n.loja, n.cliente, n.status, n.total_centavos, n.criado_em, n.atualizado_em)
```

Ele relê ontem e hoje a cada hora. Parece desperdício, e é o que cobre a virada do dia e um arquivo atrasado. Como a junção é repetível, reler custa centavos e nenhum susto.

## A porta

```py conferir.py
REGRAS = {
    "recusados abaixo de 1%": "select count(*) filter (where motivo is not null) <= 0.01 * count(*) from chegou",
    "nenhum pedido repetido": "select count(*) = count(distinct id) from pedidos",
    "chegou coisa nova": "select count(*) > 0 from chegou",
    "total perto da origem": "select abs(sum(total_centavos) - $origem) <= 0.001 * $origem from pedidos",
}

def conferir(consultar, origem):
    resultado = {nome: bool(consultar(sql, {"origem": origem} if "$origem" in sql else {})) for nome, sql in REGRAS.items()}
    return all(resultado.values()), resultado
```

```text o primeiro lote, com 2 linhas ruins em 5
porta depois do primeiro lote:
  FALHOU  recusados abaixo de 1%
  passou  nenhum pedido repetido
  passou  chegou coisa nova
  passou  total perto da origem
```

```text um lote limpo, mas a origem diz outro total
porta, origem com 200,00:
  passou  recusados abaixo de 1%
  passou  nenhum pedido repetido
  passou  chegou coisa nova
  FALHOU  total perto da origem
```

A última regra pega o que as outras não pegam: linhas que **nunca chegaram**. Ela soma a origem e compara. Foi assim que a transação lenta do artigo anterior apareceria no mesmo dia, e não em março.

Um por cento é um ponto de partida. Olhe a quarentena por duas semanas e ajuste.

## A quarentena não é lixeira

| Motivo | Quem resolve |
|---|---|
| status desconhecido | o time da loja criou um status novo e esqueceu de contar |
| total negativo | pode ser estorno: talvez a regra esteja errada, e não o dado |
| sem número | defeito na extração |

Alguém precisa olhar. Mande a contagem por motivo no aviso da manhã.

## Manter a tabela em forma

Cada carga cria arquivos pequenos. Em um mês, são centenas, e cada consulta abre todos. Duas ordens cuidam disso:

```sql uma vez por dia
OPTIMIZE prata.pedidos REWRITE DATA USING BIN_PACK;
VACUUM prata.pedidos;
```

A primeira junta os pequenos em arquivos maiores. A segunda apaga versões antigas, que também ocupam espaço. O Glue pode fazer as duas sozinho, com a manutenção automática de tabelas.

## O que foi testado

As três cargas e a porta rodaram em DuckDB, que aceita o mesmo `MERGE` com pequenas diferenças de sintaxe. O SQL do Athena foi escrito pela documentação e não rodou.

A seguir, [o painel e o custo de cada consulta](/conceitos/vendas-na-aws-painel-e-custo-por-consulta).

> [!atencao] Voltar no tempo guarda o que foi apagado
>
> A tabela Iceberg lembra das versões anteriores. Quando um cliente pede a exclusão dos dados, o `DELETE` esconde a linha, e ela continua nos arquivos velhos até o `VACUUM`. E o bronze também tem uma cópia.
