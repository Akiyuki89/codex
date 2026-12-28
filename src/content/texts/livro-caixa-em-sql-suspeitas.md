> [!definicao]
>
> Um **movimento suspeito** é um que foge do padrão. As funções de janela comparam cada linha com as **vizinhas dela**, e é nessa comparação que o padrão aparece.

> [!analogia] O porteiro que conhece os moradores
>
> Dona Rosa sai todo dia às 7h. Às 3h da manhã, com cinco malas, o porteiro estranha. Não existe lei contra mala: ele compara **a Dona Rosa de hoje com a de sempre**. Para o músico do 402, chegar às 3h é normal.

```animacao
porteiro-atento-sql
```

## As três regras

```sql sql/03-suspeitas.sql
-- Cada regra é uma pergunta separada, com a mesma forma de resposta.

-- 1. Rajada: a quinta saída aconteceu menos de dez minutos depois da primeira.
CREATE VIEW suspeita_rajada AS
SELECT conta_id, dia, 'rajada' AS motivo, id AS movimento_id
FROM (
  SELECT conta_id, dia, id, criado_em,
         LAG(criado_em, 4) OVER (PARTITION BY conta_id ORDER BY criado_em, id) AS quatro_antes
  FROM envios
) e
WHERE criado_em < quatro_antes + INTERVAL '10' MINUTE;

-- 2. Fora do costume: mais de dez vezes a média das trinta saídas anteriores.
CREATE VIEW suspeita_valor AS
SELECT conta_id, dia, 'valor' AS motivo, id AS movimento_id
FROM (
  SELECT conta_id, dia, id, centavos,
         AVG(centavos) OVER anteriores AS media,
         COUNT(*) OVER anteriores AS quantas
  FROM envios
  WINDOW anteriores AS (PARTITION BY conta_id ORDER BY criado_em, id ROWS BETWEEN 30 PRECEDING AND 1 PRECEDING)
) e
WHERE quantas >= 10 AND centavos > 10 * media;

-- 3. Picadinho: três ou mais envios logo abaixo de mil reais, para a mesma conta, no mesmo dia.
CREATE VIEW suspeita_picadinho AS
SELECT conta_id, dia, 'picadinho' AS motivo, MIN(id) AS movimento_id
FROM envios
WHERE centavos BETWEEN 90000 AND 99999
GROUP BY conta_id, para, dia
HAVING COUNT(*) >= 3;

CREATE VIEW suspeitas AS
SELECT * FROM suspeita_rajada
UNION ALL SELECT * FROM suspeita_valor
UNION ALL SELECT * FROM suspeita_picadinho;
```

## Rajada: olhar quatro linhas para trás

`LAG(criado_em, 4)` traz o horário de **quatro saídas atrás**. Se a quinta aconteceu menos de dez minutos depois, foram cinco saídas em dez minutos.

| Saída | Horário | Quatro antes | Diferença |
| --- | --- | --- | --- |
| 1ª | 14:00 | | |
| 2ª | 14:01 | | |
| 3ª | 14:03 | | |
| 4ª | 14:04 | | |
| 5ª | 14:06 | 14:00 | **6 minutos** |

A versão que quase todo mundo escreve cruza a tabela com ela mesma e conta vizinhos:

```sql carga/rajada-ingenua.sql
-- Para cada envio, procura os outros envios dos dez minutos anteriores.
SELECT e.conta_id, e.dia, 'rajada' AS motivo, e.id AS movimento_id
FROM envios e
JOIN envios a ON a.conta_id = e.conta_id AND a.id <> e.id
  AND a.criado_em <= e.criado_em AND a.criado_em > e.criado_em - INTERVAL '10' MINUTE
GROUP BY e.conta_id, e.dia, e.id
HAVING COUNT(*) >= 4;
```

O resultado é o mesmo. Em um ano de livro, o cruzamento levou 49 segundos, e o `LAG`, menos de 2. O cruzamento compara cada linha com todas as da mesma conta. O `LAG` ordena uma vez e olha para trás.

## Fora do costume: cada um com a sua média

`ROWS BETWEEN 30 PRECEDING AND 1 PRECEDING` é a janela das trinta saídas **anteriores**, sem contar a atual. Se a atual entrasse, um valor enorme puxaria a própria média para cima e se esconderia nela.

O `quantas >= 10` dá um tempo para conhecer a pessoa. Na segunda compra da vida, qualquer valor é fora do costume.

A cláusula `WINDOW` dá nome à janela, e as duas contas a usam sem repetir a definição.

## Picadinho: contar grupos

Quem quer escapar de um limite de mil reais manda 980, 980 e 980. Aqui não é preciso olhar vizinhos: basta agrupar por origem, destino e dia, e contar com `HAVING`.

## O resultado

Escondemos três casos no meio de dois milhões de movimentos sorteados. As regras acharam os três:

```sql
SELECT motivo, COUNT(*) AS casos, MIN(conta_id) AS conta FROM suspeitas GROUP BY motivo;
```

```text
  motivo   | casos | conta
-----------+-------+------
 picadinho |     1 | 3001
 rajada    |     2 | 2001
 valor     |     1 | 4001
```

A rajada aparece duas vezes porque eram seis envios: a quinta saída e a sexta cumprem a regra.

> [!nao] Regra nova dentro da consulta antiga
>
> Juntar tudo num `WHERE` com seis `OR` economiza linhas e apaga o motivo. Com uma view por regra, dá para testar, medir e desligar cada uma, e quem investiga sabe **por que** aquela conta apareceu.

> [!atencao] A regra envelhece
>
> Quem frauda aprende. Meça toda semana quantos avisos de cada regra viraram caso de verdade. Se uma acerta 1 em 1.000, ela cansa a equipe e esconde as boas. Regras em SQL são um bom começo, e os casos confirmados viram os exemplos para um [modelo de classificação](/tecnologias/machine-learning) no futuro.
