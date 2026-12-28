> [!definicao]
>
> Medir SQL é rodar **a mesma pergunta**, com os mesmos dados, em jeitos diferentes de escrever. O resultado precisa ser igual. O tempo é que muda.

> [!analogia] A mudança de apartamento
>
> Levar uma caixa por viagem, dez caixas por viagem ou contratar um caminhão: **as mesmas caixas chegam**. Antes de comparar o tempo, confira se chegaram todas. Quem perdeu metade no caminho também terminou depressa.

```animacao
mudanca-de-apartamento-sql
```

## Um ano de vida inventado

```sql carga/semear.sql
-- Um ano de vida do banco: 20 mil clientes, 2 milhões de movimentos. A conta 1001 é uma loja movimentada.
\set ON_ERROR_STOP on
SELECT setseed(0.42);
INSERT INTO contas (id, nome, tipo, limite) SELECT 1000 + n, 'Cliente ' || n, 'cliente', 0 FROM generate_series(1, 20000) n;
INSERT INTO operacoes (chave, tipo)
SELECT 'semente-' || n, CASE WHEN n <= 20000 THEN 'deposito' ELSE 'transferencia' END FROM generate_series(1, 2000000) n;

-- Cada cliente começa com cem mil reais.
INSERT INTO movimentos (operacao_id, de, para, centavos, dia, criado_em)
SELECT id, 1, 1000 + id, 10000000, inicio, inicio
FROM operacoes CROSS JOIN (SELECT date_trunc('month', CURRENT_DATE) - INTERVAL '12 months' AS inicio) i
WHERE id <= 20000;

-- Um em cada vinte envios vai para a loja. Os valores vão de 1 a 300 reais.
INSERT INTO movimentos (operacao_id, de, para, centavos, dia, criado_em)
SELECT id, de, CASE WHEN de <> 1001 AND random() < 0.05 THEN 1001 ELSE 1001 + (de - 1000 + salto) % 20000 END,
       100 + floor(random() * 29900)::int, quando, quando
FROM (
  SELECT id, 1001 + floor(random() * 20000)::int AS de, floor(random() * 19999)::int AS salto,
         date_trunc('month', CURRENT_DATE) - INTERVAL '12 months'
           + (id - 20000) / 1980000.0 * (CURRENT_TIMESTAMP - date_trunc('month', CURRENT_DATE) + INTERVAL '12 months') AS quando
  FROM operacoes WHERE id > 20000
) s;

-- Três contas com algo estranho, para os detetives acharem.
INSERT INTO operacoes (chave, tipo) SELECT 'estranho-' || n, 'transferencia' FROM generate_series(1, 11) n;
INSERT INTO movimentos (operacao_id, de, para, centavos, criado_em)
SELECT id, 2001, 2002 + n, 5000, CURRENT_TIMESTAMP - n * INTERVAL '1 minute' FROM operacoes, LATERAL (SELECT CAST(substr(chave, 10) AS int) AS n) x
WHERE chave LIKE 'estranho-%' AND n <= 6
UNION ALL
SELECT id, 3001, 3002, 98000, CURRENT_TIMESTAMP - n * INTERVAL '1 second' FROM operacoes, LATERAL (SELECT CAST(substr(chave, 10) AS int) AS n) x
WHERE chave LIKE 'estranho-%' AND n BETWEEN 7 AND 10
UNION ALL
SELECT id, 4001, 4002, 5000000, CURRENT_TIMESTAMP FROM operacoes WHERE chave = 'estranho-11';

UPDATE contas SET saldo = s.soma FROM (SELECT conta_id, SUM(valor) AS soma FROM lancamentos GROUP BY conta_id) s WHERE s.conta_id = contas.id;
VACUUM ANALYZE;
```

São 20 mil clientes e 2 milhões de movimentos. Uma loja, a conta 1001, tem perto de 100 mil. E três contas fazem coisas estranhas, para os detetives.

## Quem envia ao mesmo tempo

O `pgbench` vem com o PostgreSQL e finge ser muitos caixas. Cada um repete este roteiro:

```sql carga/transferir.sql
\set de random(1001, 1000 + :contas)
\set para 1001 + (:de - 1000 + random(0, :contas - 2)) % :contas
\set gaveta 9000000001 + :de % :gavetas
\set chave random(1, 9000000000000000000)
BEGIN;
SELECT id FROM contas WHERE id IN (:de, :para) ORDER BY id FOR UPDATE;
SELECT CASE WHEN saldo >= 1010 THEN 1 ELSE 0 END AS tem FROM contas WHERE id = :de \gset
\if :tem
INSERT INTO operacoes (chave, tipo) VALUES (CAST(:chave AS VARCHAR), 'transferencia') RETURNING id AS operacao \gset
INSERT INTO movimentos (operacao_id, de, para, centavos) VALUES (:operacao, :de, :para, 1000), (:operacao, :de, :gaveta, 10);
UPDATE contas SET saldo = saldo - 1010 WHERE id = :de;
UPDATE contas SET saldo = saldo + 1000 WHERE id = :para;
UPDATE contas SET saldo = saldo + 10 WHERE id = :gaveta;
\endif
COMMIT;
```

É a mesma transferência da pasta `operacoes`, na linguagem do `pgbench`. A novidade é o `\if`: com a conta travada, o roteiro lê o saldo e desiste com educação, antes de o `CHECK` precisar reclamar.

## O programa de medição

```bash carga/medir.sh
#!/bin/bash
# Roda dentro do contêiner: docker compose exec -w /livro banco bash carga/medir.sh
export PGUSER=postgres PGDATABASE=livro_carga PGOPTIONS='-c client_min_messages=warning'
mes=$(date +%Y-%m-01) ontem=$(date -d '@'$(($(date +%s) - 86400)) +%Y-%m-%d) amanha=$(date -d '@'$(($(date +%s) + 86400)) +%Y-%m-%d)

tempo() { # nome, quantas vezes, argumentos do psql: mostra a melhor
  local nome=$1 vezes=$2; shift 2
  local ms; ms=$(for i in $(seq "$vezes"); do psql -Xq -v conta=1001 -v desde="$ontem" -v ate="$amanha" -c '\timing on' "$@" | sed -n 's/^Time: \([0-9.]*\) ms.*/\1/p' | tail -1; done | sort -n | head -1)
  printf '%-52s %10.1f ms\n' "$nome" "$ms"
}
envios() { # nome, arquivo, gavetas, outras opções
  local nome=$1 arquivo=$2 gavetas=$3; shift 3
  local saida; saida=$(pgbench -n -c 32 -j 2 -T 8 -D contas=20000 -D gavetas="$gavetas" -f "$arquivo" "$@" 2>&1)
  printf '%-52s %10.0f por segundo %8.1f ms\n' "$nome" "$(sed -n 's/^tps = \([0-9.]*\).*/\1/p' <<<"$saida")" "$(sed -n 's/^latency average = \([0-9.]*\).*/\1/p' <<<"$saida")"
}

echo '— Extrato de dois dias da loja'
psql -Xqc "DELETE FROM fechamentos"
tempo 'subconsulta por linha' 1 -f carga/extrato-ingenuo.sql
tempo 'janela, desde o primeiro dia' 3 -f carga/extrato-janela.sql
TIMEFORMAT='fechar o mês de 20 mil contas, uma vez                      %3R s'
time psql -Xq -v ate="$mes" -f operacoes/fechar-mes.sql >/dev/null
tempo 'janela, a partir da foto do mês' 3 -f operacoes/extrato.sql

echo '— Procurar rajadas em um ano de livro'
tempo 'cruzando a tabela com ela mesma' 1 -f carga/rajada-ingenua.sql
tempo 'com LAG' 3 -c 'SELECT * FROM suspeita_rajada'

echo '— 32 caixas mandando dinheiro ao mesmo tempo'
envios 'soma o livro, sem travar' carga/sem-trava.sql 1
PGOPTIONS="$PGOPTIONS -c default_transaction_isolation=serializable" envios 'soma o livro, em SERIALIZABLE' carga/sem-trava.sql 1 --max-tries=100
envios 'trava a conta, uma gaveta de tarifas' carga/transferir.sql 1
envios 'trava a conta, dezesseis gavetas' carga/transferir.sql 16

echo '— 20 contas com 10 reais cada, e 32 caixas mandando 10 reais entre elas'
disputa() { # nome, arquivo
  export PGDATABASE=livro_disputa
  dropdb --if-exists livro_disputa; createdb livro_disputa
  psql -Xq -f sql/montar.sql
  psql -Xqc "INSERT INTO contas (id, nome, tipo) SELECT 1000 + n, 'Cliente ' || n, 'cliente' FROM generate_series(1, 20) n"
  for n in $(seq 1001 1020); do
    psql -Xq -v de=1 -v para="$n" -v centavos=1010 -v tarifa=0 -v chave="d$n" -f operacoes/transferir.sql >/dev/null
  done
  pgbench -n -c 32 -j 2 -t 50 -D contas=20 -D gavetas=16 -f "$2" >/dev/null 2>&1
  psql -XAt -v nome="$1" <<'SQL'
SELECT rpad(:'nome', 52) || lpad(CAST(COUNT(*) AS text), 5) || ' contas no vermelho, devendo ' || CAST(COALESCE(-SUM(soma), 0) / 100 AS numeric(9, 2)) || ' reais'
FROM (SELECT SUM(valor) AS soma FROM lancamentos WHERE conta_id BETWEEN 1001 AND 1020 GROUP BY conta_id) t
WHERE soma < 0
SQL
  export PGDATABASE=livro_carga
}
disputa 'soma o livro, sem travar' carga/sem-trava.sql
disputa 'trava a conta' carga/transferir.sql
dropdb livro_disputa
```

```bash
docker compose exec banco createdb -U postgres livro_carga
docker compose exec -w /livro banco psql -Xq -U postgres -d livro_carga -f sql/montar.sql
docker compose exec -w /livro banco psql -Xq -U postgres -d livro_carga -f carga/semear.sql
docker compose exec -w /livro banco bash carga/medir.sh
```

Semear leva uns dois minutos, e medir, outros dois.

## O resultado

Uma de duas rodadas seguidas, com PostgreSQL 17 em contêiner num computador de 16 processadores lógicos:

```text
— Extrato de dois dias da loja
subconsulta por linha                                    7627.9 ms
janela, desde o primeiro dia                               89.8 ms
fechar o mês de 20 mil contas, uma vez                      0.844 s
janela, a partir da foto do mês                           16.9 ms
— Procurar rajadas em um ano de livro
cruzando a tabela com ela mesma                         49437.9 ms
com LAG                                                  1830.9 ms
— 32 caixas mandando dinheiro ao mesmo tempo
soma o livro, sem travar                                   5440 por segundo      5.9 ms
soma o livro, em SERIALIZABLE                               430 por segundo     74.2 ms
trava a conta, uma gaveta de tarifas                        767 por segundo     41.7 ms
trava a conta, dezesseis gavetas                           4416 por segundo      7.2 ms
— 20 contas com 10 reais cada, e 32 caixas mandando 10 reais entre elas
soma o livro, sem travar                                4 contas no vermelho, devendo 39.60 reais
trava a conta                                           0 contas no vermelho, devendo 0.00 reais
```

## Ler os números

| Mudança | Ganho | Por quê |
| --- | --- | --- |
| Subconsulta para janela | Cerca de 85 vezes | Uma passada, no lugar de uma soma por linha |
| Janela para janela com foto | Cerca de 5 vezes | Lê um mês, no lugar de doze |
| Cruzamento para `LAG` | Cerca de 27 vezes | Ordena uma vez e olha para trás |
| Uma gaveta para dezesseis | Quase 6 vezes | Os envios param de esperar a mesma linha |

A foto parece ganhar pouco. Só que o tempo da janela sem foto **cresce todo mês**, e o da janela com foto fica parado. No décimo ano, a diferença seria outra.

## A linha que engana

A versão sem travas fez 5.440 envios por segundo, **mais que a nossa**. E criou dinheiro: quatro contas gastaram o que não tinham. A vantagem dela também não é toda mérito, pois não cobra tarifa nem atualiza saldo.

A versão em `SERIALIZABLE` está correta e foi a mais lenta. Ela soma o livro a cada envio, e as leituras largas conflitam umas com as outras. Correção é a primeira coluna da tabela. Velocidade é a segunda.

> [!nao] Dar a culpa ao banco antes de olhar a pergunta
>
> O mesmo PostgreSQL, com os mesmos índices, respondeu ao extrato em 7,6 segundos e em 17 milésimos. Antes de pedir uma máquina maior, veja se a consulta não está relendo o livro a cada linha.

> [!atencao] O que esta medição esconde
>
> Tudo está no mesmo computador, então a rede não aparece. Uma transferência tem nove idas ao banco. Com o servidor longe, cada ida custa, e a conta fica travada durante todas. Nesse caso, vale juntar os comandos numa [procedure](/conceitos/stored-procedures), que faz tudo em uma ida, ao preço de deixar o padrão SQL.
