> [!definicao]
>
> O **PostGIS** ensina **geografia** ao PostgreSQL: distâncias, áreas, “o que está perto”. O **TimescaleDB** o prepara para **medições no tempo**: sensores, métricas, preços por segundo.

> [!analogia] O taxista e o guarda do farol
>
> O taxista tem o **mapa** na cabeça: “a farmácia mais perto fica a duas quadras”. O guarda do farol anota a **hora** de cada navio, todo dia, há anos, e guarda os cadernos velhos bem apertados. São dois especialistas que você contrata para o mesmo banco.

```animacao
taxista-e-faroleiro
```

## PostGIS: perto de mim

```sql
CREATE EXTENSION postgis;

CREATE TABLE lojas (nome TEXT, onde geography(Point, 4326));
INSERT INTO lojas VALUES
  ('Boa Vista', ST_MakePoint(-34.889, -8.059)),
  ('Olinda',    ST_MakePoint(-34.855, -8.009)),
  ('São Paulo', ST_MakePoint(-46.633, -23.551));
CREATE INDEX lojas_onde_idx ON lojas USING gist (onde);

-- lojas a até 10 km do Marco Zero, no Recife
SELECT nome,
       round(ST_Distance(onde, ST_MakePoint(-34.871, -8.063)::geography)::numeric / 1000, 1) AS km
FROM lojas
WHERE ST_DWithin(onde, ST_MakePoint(-34.871, -8.063)::geography, 10000)
ORDER BY km;
```

| nome | km |
| --- | --- |
| Boa Vista | 2.0 |
| Olinda | 6.2 |

- **`geography`** — considera que a Terra é redonda e responde em **metros**.
- **`4326`** — o sistema do GPS.
- **`ST_DWithin`** — “a até esta distância”. É ele que usa o índice. `ST_Distance(...) < 10000` não usa.

> [!nao] Trocar a ordem
>
> É **longitude, latitude**: x, depois y. O contrário do que se fala. Se a loja do Recife aparece no meio do oceano, foi isso.

## TimescaleDB: medições sem fim

```sql
CREATE EXTENSION timescaledb;

CREATE TABLE leituras (
  quando TIMESTAMPTZ NOT NULL,
  sensor_id INTEGER NOT NULL,
  temperatura DOUBLE PRECISION
) WITH (tsdb.hypertable, tsdb.partition_column = 'quando');

SELECT time_bucket('15 minutes', quando) AS quarto_de_hora, avg(temperatura)
FROM leituras
WHERE sensor_id = 7 AND quando > now() - INTERVAL '1 day'
GROUP BY 1 ORDER BY 1;
```

Por baixo, são [partições](/conceitos/particionamento-de-tabelas) por tempo que ele cria sozinho. Ele também **comprime** as antigas, mantém resumos em dia e descarta o que venceu.

## Preciso mesmo?

| Situação | Caminho |
| --- | --- |
| Mostrar um pino no mapa | Duas colunas numéricas bastam |
| “As 10 mais próximas”, áreas de entrega | PostGIS |
| Alguns milhões de medições | Partições comuns e [BRIN](/conceitos/tipos-de-indice-no-postgresql) |
| Milhares de medições por segundo, por anos | TimescaleDB |

> [!atencao] Leia a licença e a lista
>
> Parte do TimescaleDB tem licença própria, que impede provedores de revendê-lo. Por isso alguns serviços gerenciados o oferecem incompleto ou não o oferecem. O PostGIS está em quase todos.
