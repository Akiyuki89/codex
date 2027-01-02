> [!definicao]
>
> No RDS não existe `postgresql.conf` para editar: as configurações ficam em um **grupo de parâmetros** ligado ao banco. Antes de mexer nelas, ou de comprar máquina, descubra **qual consulta** está pesando. Quase sempre são duas ou três.

> [!analogia] O cronômetro na cozinha
>
> A cozinha atrasa, e a primeira ideia é comprar outro fogão. A Jandira põe um **cronômetro** em cada prato por um dia. Descobre que um deles, a salada, obriga o cozinheiro a ir **até o depósito vinte vezes**. Ela põe a alface na bancada. O fogão era bom.

```animacao
cronometro-na-cozinha-aws
```

## O grupo de parâmetros

```bash grupo.sh
aws rds create-db-parameter-group --db-parameter-group-name quitanda-pg18 \
  --db-parameter-group-family postgres18 --description "parametros da quitanda" > /dev/null

aws rds modify-db-parameter-group --db-parameter-group-name quitanda-pg18 --parameters \
  ParameterName=log_min_duration_statement,ParameterValue=500,ApplyMethod=immediate \
  ParameterName=rds.force_ssl,ParameterValue=1,ApplyMethod=immediate \
  ParameterName=max_connections,ParameterValue=200,ApplyMethod=pending-reboot
```

```json saída
{
    "DBParameterGroupName": "quitanda-pg18"
}
```

O primeiro parâmetro manda registrar no log toda consulta que passar de **500 milissegundos**. O último exige reinício: o método `immediate` seria recusado, porque o banco só separa essa memória ao ligar.

O `default.postgres18` **não pode ser editado**. Crie o seu grupo no primeiro dia, mesmo igual ao padrão: trocar de grupo depois pede reinício.

## Achar quem pesa

Três lugares, do mais visual ao mais detalhado:

| Onde | O que responde |
|---|---|
| CloudWatch Database Insights | o que o banco está **esperando** agora, e por qual consulta |
| `pg_stat_statements` | quais consultas somam mais tempo no mês |
| Log de consultas lentas | o texto exato e a hora de cada uma |

O **Database Insights** substituiu o Performance Insights, encerrado em 31 de julho de 2026. O modo padrão guarda 7 dias sem custo, e o avançado guarda mais e mostra travas e planos.

A tela dele gira em torno de uma medida: **quantas sessões estão trabalhando ao mesmo tempo**. Se a máquina tem 2 processadores e há 9 sessões ativas, 7 estão na fila. A cor diz de quê: CPU, disco ou trava.

Já o [pg_stat_statements](/conceitos/pg-stat-statements) vem carregado no RDS. Falta ligar no seu banco:

```sql as cinco que mais somam tempo
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

SELECT calls, round(total_exec_time) AS ms_total, round(mean_exec_time, 1) AS ms_cada, query
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 5;
```

Ordene pelo **total**. Uma consulta de 8 ms chamada um milhão de vezes pesa mais que o relatório de 30 segundos do fim do mês.

## Da suspeita ao conserto

A campeã da lista procura os pedidos de um cliente. Em um PostgreSQL de verdade, com 100 mil pedidos:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM pedidos WHERE cliente_id = 812 ORDER BY criado_em DESC LIMIT 10;
```

```text Antes
Limit (actual rows=10 loops=1)
  Buffers: shared hit=640
  ->  Sort (actual rows=10 loops=1)
        Sort Key: criado_em DESC
        Sort Method: top-N heapsort  Memory: 26kB
        Buffers: shared hit=640
        ->  Seq Scan on pedidos (actual rows=50 loops=1)
              Filter: (cliente_id = 812)
              Rows Removed by Filter: 99950
              Buffers: shared hit=637
```

`Seq Scan` quer dizer que ele leu a tabela **inteira** e jogou fora 99.950 linhas para ficar com 50. É o cozinheiro indo ao depósito. Agora, com um índice:

```sql
CREATE INDEX CONCURRENTLY pedidos_por_cliente ON pedidos (cliente_id, criado_em DESC);
```

```text Depois
Limit (actual rows=10 loops=1)
  Buffers: shared hit=13
  ->  Index Scan using pedidos_por_cliente on pedidos (actual rows=10 loops=1)
        Index Cond: (cliente_id = 812)
        Buffers: shared hit=13
```

Compare os `Buffers`, que são blocos lidos: é a medida que não depende da velocidade da máquina. `CONCURRENTLY` cria o índice sem travar as gravações. Para ler qualquer plano, veja [EXPLAIN](/conceitos/explain-no-sql).

## Quando a máquina é mesmo o problema

```ramos
O que aparece no topo do Database Insights?
CPU, com uma consulta só -> Índice ou consulta mal escrita
Leitura de disco, o dia todo -> Falta memória: os dados quentes não cabem
Trava (Lock) -> Uma transação longa segura as outras
CPU, com cem consultas diferentes -> Aí sim: máquina maior ou réplica
```

Nas máquinas `t4g`, olhe também o saldo de [créditos de CPU](/conceitos/instancias-com-credito-de-cpu-t3-e-t4g-no-ec2). Banco que fica lento sempre às 15h e melhora de madrugada costuma ter gasto os créditos.

Dobrar a máquina tem preço conhecido, todo mês:

```text De db.t4g.small para db.t4g.medium
a maior         730 horas  US$    100,01
menos a atual  -730 horas  US$    -50,37
----------------------------------------
Total do mês               US$     49,64
```

> [!atencao] Copiar parâmetros de um artigo
>
> `work_mem = 1GB` funcionou para alguém com 256 GB de memória. Na sua máquina de 2 GB, dez ordenações juntas derrubam o banco. Mude **um** parâmetro por vez, com uma medida antes e outra depois.
