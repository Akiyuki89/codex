> [!definicao]
>
> **Particionar** é dividir uma tabela grande em pedaços menores, aqui um por mês. Para quem consulta, continua parecendo **uma tabela só**.

> [!analogia] O arquivo do consultório
>
> Fichas de cinco anos numa caixa só fazem a secretária virar a caixa inteira. Com **uma gaveta por mês**, ela abre janeiro e pronto. E, no fim do prazo de guarda, não separa ficha por ficha: tira **a gaveta inteira** e leva embora.

```animacao
gaveta-por-mes-postgresql
```

## Criar as gavetas

```sql sql/002-particoes.sql
-- Cria as partições do mês atual até alguns meses à frente. Pode rodar todo dia.
CREATE FUNCTION criar_particoes(desde date, ate date) RETURNS int
LANGUAGE plpgsql AS $$
DECLARE
  mes date;
  nome text;
  criadas int := 0;
BEGIN
  FOR mes IN SELECT generate_series(date_trunc('month', desde), date_trunc('month', ate), '1 month')::date LOOP
    nome := 'consultas_' || to_char(mes, 'YYYY_MM');
    CONTINUE WHEN to_regclass(nome) IS NOT NULL;
    -- Nasce solta e só depois é encaixada: a agenda segue atendendo enquanto isso.
    EXECUTE format('CREATE TABLE %I (LIKE consultas INCLUDING DEFAULTS INCLUDING CONSTRAINTS)', nome);
    EXECUTE format('ALTER TABLE consultas ATTACH PARTITION %I FOR VALUES FROM (%L) TO (%L)', nome, mes, mes + interval '1 month');
    criadas := criadas + 1;
  END LOOP;
  RETURN criadas;
END $$;

SELECT criar_particoes(current_date, (current_date + interval '6 months')::date);
```

A função pode rodar todo dia sem medo, pois pula o mês que já existe. A migração a chama sempre que roda.

Por que não criar a partição direto, com `CREATE TABLE … PARTITION OF`? Porque esse comando pede uma trava total na tabela mãe, e **ninguém** lê nem grava enquanto ele espera a vez. Criar solta e encaixar com `ATTACH` pede uma trava leve.

> [!nao] Esquecer de criar o próximo mês
>
> Sem gaveta, a gravação falha com `no partition of relation "consultas" found for row`. Criamos seis meses à frente e pomos um alerta para quando restarem dois.

## Dois milhões de consultas

Para medir, é preciso volume. Este arquivo inventa dois anos de agenda e monta três desenhos: a ingênua, a mesma com índices, e a nossa.

```sql carga/semear.sql
-- Dois anos de agenda: 40 clínicas, 400 profissionais, 100 mil pacientes, 2 milhões de consultas.
SELECT setseed(0.42);
SELECT criar_particoes((current_date - interval '18 months')::date, (current_date + interval '6 months')::date);

INSERT INTO clinicas SELECT n, 'Clínica ' || n FROM generate_series(1, 40) n;
INSERT INTO profissionais
SELECT n, 'Profissional ' || n, (ARRAY['cardiologia', 'pediatria', 'dermatologia', 'ortopedia'])[1 + n / 40 % 4]
FROM generate_series(1, 400) n;
INSERT INTO vinculos SELECT 1 + n % 40, n FROM generate_series(1, 400) n;
INSERT INTO pacientes (clinica_id, id, nome, telefone)
SELECT 1 + n % 40, n, 'Paciente ' || n, '1190000' || n FROM generate_series(1, 100000) n;

INSERT INTO consultas (id, clinica_id, profissional_id, paciente_id, dia, periodo, situacao)
SELECT gen_random_uuid(), v.clinica_id, v.profissional_id,
       v.clinica_id - 1 + 40 * (1 + floor(random() * 2499))::int, d::date, tstzrange(inicio, inicio + interval '30 minutes'),
       CASE WHEN random() < 0.1 THEN 'cancelada' WHEN d < current_date THEN 'realizada' ELSE 'marcada' END
FROM generate_series(date_trunc('month', current_date - interval '18 months'), current_date + interval '6 months', '1 day') d
CROSS JOIN vinculos v
CROSS JOIN generate_series(0, 19) vaga
CROSS JOIN LATERAL (SELECT (d::date + time '08:00' + vaga * interval '30 minutes') AT TIME ZONE 'America/Sao_Paulo') AS h (inicio)
WHERE extract(isodow FROM d) < 7 AND random() < 0.4;

-- A mesma agenda do jeito que quase todo mundo começa: uma tabela, um id e duas datas.
CREATE TABLE consultas_ingenua (
  id uuid PRIMARY KEY,
  clinica_id int, profissional_id int, paciente_id bigint,
  inicio timestamptz, fim timestamptz, situacao text
);
INSERT INTO consultas_ingenua
SELECT id, clinica_id, profissional_id, paciente_id, lower(periodo), upper(periodo), situacao FROM consultas;

-- E a mesma tabela única, agora com os índices certos.
CREATE TABLE consultas_indexada (LIKE consultas_ingenua INCLUDING ALL);
INSERT INTO consultas_indexada SELECT * FROM consultas_ingenua;
CREATE INDEX ON consultas_indexada (clinica_id, inicio);
CREATE INDEX ON consultas_indexada (paciente_id, inicio DESC);
CREATE INDEX ON consultas_indexada (inicio);

VACUUM ANALYZE;
```

```bash
docker exec agenda-banco createdb -U postgres agenda_carga
export DONO_URL=postgres://postgres:dono@127.0.0.1:5432/agenda_carga
SENHA_APP=app SENHA_LEMBRETES=lembretes npm run migrar
docker exec -i agenda-banco psql -U postgres -d agenda_carga < carga/semear.sql
docker exec -i agenda-banco psql -U postgres -d agenda_carga < carga/planos.sql
```

## O plano, antes e depois

O `EXPLAIN` mostra **como** o banco vai trabalhar. É a agenda de um dia, na clínica 7:

```sql carga/planos.sql
SELECT date_trunc('week', current_date + 7)::date AS dia \gset
\echo ANTES
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF)
SELECT * FROM consultas_ingenua
WHERE clinica_id = 7 AND (inicio AT TIME ZONE 'America/Sao_Paulo')::date = :'dia' ORDER BY inicio;
\echo DEPOIS
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF)
SELECT * FROM consultas WHERE clinica_id = 7 AND dia = :'dia' ORDER BY periodo;
```

Antes, resumido:

```text
Gather Merge (actual time=63.431..65.729 rows=93 loops=1)
  Workers Launched: 2
  Buffers: shared hit=116 read=23144
  ->  Parallel Seq Scan on consultas_ingenua (actual time=38.965..59.889 rows=31 loops=3)
        Rows Removed by Filter: 692669
Execution Time: 65.820 ms
```

Depois:

```text
Sort (actual time=0.130..0.133 rows=93 loops=1)
  Buffers: shared hit=50
  ->  Bitmap Heap Scan on consultas_2027_01 consultas (actual time=0.028..0.084 rows=93 loops=1)
        ->  Bitmap Index Scan on consultas_2027_01_clinica_id_dia_profissional_id_situacao_idx
Execution Time: 0.168 ms
```

| O que ler | Antes | Depois |
| --- | --- | --- |
| Tabelas abertas | A inteira | Só janeiro de 2027 |
| Blocos lidos (`Buffers`) | 23.260 | 50 |
| Linhas jogadas fora | 692.669 por ajudante | Nenhuma |

A linha “Rows Removed by Filter” é a que denuncia: três processos leram dois milhões de fichas para entregar 93.

## Os buracos da agenda

Procurar horário livre costuma virar um laço no programa: uma consulta por médico, por dia. O PostgreSQL faz com uma conta:

```ts src/infra/agenda-no-postgres.ts
-- O expediente inteiro, menos tudo o que já está ocupado: sobram os buracos.
SELECT tstzmultirange(tstzrange(
         greatest(now(), (d.dia + time '08:00') AT TIME ZONE 'America/Sao_Paulo'),
         greatest(now(), (d.dia + time '18:00') AT TIME ZONE 'America/Sao_Paulo')
       )) - coalesce(range_agg(c.periodo), '{}') AS buracos
FROM consultas c
WHERE c.profissional_id = p.id AND c.dia = d.dia AND c.situacao <> 'cancelada'
  AND c.dia BETWEEN $2 AND $3 -- repetido de propósito: deixa o banco descartar os outros meses antes de começar
```

`range_agg` junta as consultas do dia num **conjunto de intervalos** (*multirange*). O sinal de menos tira esse conjunto do expediente, e o que sobra são os buracos.

```text
expediente     08:00 ─────────────────────── 18:00
ocupado        08:00-10:00   10:20-11:00
o que sobra    10:00-10:20   11:00-18:00
```

Buscar uma semana inteira de uma especialidade levou **2,3 ms**. A primeira versão levava um segundo, por dois motivos que valem anotar:

1. O dia vinha de `generate_series`, e o banco não sabia de antemão quais meses abrir. O `BETWEEN` repetido contou a ele.
2. O PostgreSQL gastou a maior parte do tempo **compilando** a consulta, um recurso chamado JIT, útil em relatórios longos. Para perguntas curtas, desligamos com `jit=off`.

> [!atencao] Partição não é índice
>
> Com os mesmos índices, a tabela única respondeu tão rápido quanto a dividida, e foi **mais rápida** no histórico do paciente, que precisa abrir todas as gavetas. Divida quando precisar descartar períodos inteiros ou quando a manutenção de uma tabela só ficar pesada. Os números estão no [artigo de desempenho](/conceitos/agenda-com-postgresql-desempenho).
