> [!definicao]
>
> O **extrato** mostra cada movimento com o saldo daquele momento. O **fechamento** é uma foto do saldo de todas as contas, para ninguém precisar somar desde o primeiro dia.

> [!analogia] O marcador de página
>
> Para continuar um livro, você não relê desde a capa: abre no **marcador** e segue. Sem ele, cada capítulo novo custa mais que o anterior. O fechamento é um marcador posto no começo de cada mês, em cada conta.

```animacao
marcador-de-pagina-sql
```

## O saldo de cada linha

A primeira ideia é, para cada linha, somar tudo até ela:

```sql carga/extrato-ingenuo.sql
-- Para cada linha do extrato, soma o livro inteiro de novo até ela.
SELECT l.dia, l.outra_conta, l.valor / 100.0 AS valor,
       (SELECT SUM(a.valor) FROM lancamentos a
        WHERE a.conta_id = l.conta_id AND (a.dia < l.dia OR (a.dia = l.dia AND a.id <= l.id))) / 100.0 AS saldo
FROM lancamentos l
WHERE l.conta_id = :conta AND l.dia >= DATE :'desde' AND l.dia < DATE :'ate'
ORDER BY l.dia, l.id;
```

Se o extrato tem 500 linhas e a conta tem 100 mil movimentos, são até 50 milhões de leituras. É reler o livro desde a capa **a cada parágrafo**.

A função de janela faz numa passada:

```sql carga/extrato-janela.sql
-- Uma passada só, com função de janela, mas desde o primeiro dia da conta.
SELECT dia, outra_conta, valor / 100.0 AS valor, saldo / 100.0 AS saldo
FROM (
  SELECT id, dia, outra_conta, valor, SUM(valor) OVER (ORDER BY dia, id) AS saldo
  FROM lancamentos WHERE conta_id = :conta AND dia < DATE :'ate'
) t
WHERE dia >= DATE :'desde'
ORDER BY dia, id;
```

`SUM(valor) OVER (ORDER BY dia, id)` quer dizer “some desta linha para trás, na ordem do dia”. O banco vai somando enquanto anda.

O `id` no `ORDER BY` desempata os movimentos do mesmo dia. Sem ele, os empatados receberiam todos o **mesmo** saldo, o do último do grupo.

## A foto do mês

Falta não ler a história toda. Entra o fechamento:

```sql operacoes/fechar-mes.sql
-- Uso: psql -v ate=2026-12-01 -f fechar-mes.sql   (fecha tudo o que veio antes desse dia 1º)
\set ON_ERROR_STOP on
BEGIN ISOLATION LEVEL REPEATABLE READ; -- a mesma foto do banco do começo ao fim

INSERT INTO fechamentos (conta_id, ate, saldo)
WITH anterior AS (
  SELECT COALESCE(MAX(ate), DATE '1900-01-01') AS ate FROM fechamentos WHERE ate < DATE :'ate'
)
SELECT c.id, DATE :'ate', COALESCE(f.saldo, 0) + COALESCE(m.soma, 0)
FROM contas c
CROSS JOIN anterior a
LEFT JOIN fechamentos f ON f.conta_id = c.id AND f.ate = a.ate
LEFT JOIN (
  SELECT conta_id, SUM(valor) AS soma FROM lancamentos
  WHERE dia >= (SELECT ate FROM anterior) AND dia < DATE :'ate'
  GROUP BY conta_id
) m ON m.conta_id = c.id;

-- O banco inteiro tem de somar zero. Se não somar, a divisão por zero cancela o fechamento.
SELECT COUNT(*) AS contas_fechadas, 1 / CASE WHEN SUM(saldo) = 0 THEN 1 ELSE 0 END AS confere
FROM fechamentos WHERE ate = DATE :'ate';
COMMIT;
```

Ele não recomeça do zero. Pega a foto **anterior** e soma só o mês que passou. Fechar o décimo ano custa o mesmo que fechar o segundo mês.

As duas últimas partes são a segurança:

- **`REPEATABLE READ`** faz o fechamento enxergar o banco parado num instante, mesmo com gente transferindo.
- **A divisão por zero** é um truque para dizer “se não bater, cancele” sem sair do SQL. Se a soma de todas as contas não for zero, a conta `1 / 0` falha, e nada é gravado.

```bash
./livro.sh -v ate=2026-12-01 -f operacoes/fechar-mes.sql
```

```text
 contas_fechadas | confere
-----------------+---------
              20 |       1
```

## O extrato final

```sql operacoes/extrato.sql
-- Uso: psql -v conta=1001 -v desde=2026-12-01 -v ate=2027-01-01 -f extrato.sql
WITH foto AS ( -- o último fechamento antes do período
  SELECT ate, saldo FROM fechamentos
  WHERE conta_id = :conta AND ate <= DATE :'desde'
  ORDER BY ate DESC
  FETCH FIRST 1 ROW ONLY
),
partida AS (
  SELECT COALESCE(MAX(ate), DATE '1900-01-01') AS dia, COALESCE(MAX(saldo), 0) AS saldo FROM foto
),
contado AS (
  SELECT l.id, l.operacao_id, l.dia, l.outra_conta, l.valor,
         p.saldo + SUM(l.valor) OVER (ORDER BY l.dia, l.id) AS saldo
  FROM lancamentos l
  CROSS JOIN partida p
  WHERE l.conta_id = :conta
    AND l.dia >= (SELECT dia FROM partida) AND l.dia < DATE :'ate'
)
SELECT c.dia, o.tipo, outra.nome AS com_quem,
       CAST(c.valor / 100.0 AS NUMERIC(14, 2)) AS valor, CAST(c.saldo / 100.0 AS NUMERIC(14, 2)) AS saldo
FROM contado c
JOIN operacoes o ON o.id = c.operacao_id
JOIN contas outra ON outra.id = c.outra_conta
WHERE c.dia >= DATE :'desde'
ORDER BY c.dia, c.id;
```

Leia as etapas como uma receita:

| Etapa | Pergunta |
| --- | --- |
| `foto` | Qual foi o último fechamento antes do período? |
| `partida` | E se não houver nenhum? Comece de zero |
| `contado` | Partindo da foto, qual é o saldo em cada linha? |
| Consulta final | Mostre só o período pedido, com nomes |

O filtro do período fica **fora** da etapa que soma. Se ficasse dentro, os dias entre a foto e o começo do período seriam pulados, e o saldo sairia errado.

O mesmo desenho responde “quanto eu tinha em 15 de março?”: troque as datas e olhe a última linha.

> [!sim] Quando fechar
>
> Não feche à meia-noite em ponto. Uma transferência que começou às 23h59 pode confirmar segundos depois, com a data de ontem, e ficaria fora da foto. Espere uma folga, como uma hora, e só então feche.

> [!nao] Refazer a foto depois
>
> Se um fechamento antigo estiver errado, a tentação é corrigi-lo. Ele já virou relatório e imposto. Escreva um movimento de ajuste no mês atual, com a explicação, e deixe a foto como está.

> [!atencao] A foto só vale se o passado não mudar
>
> Por isso o caixa não tem permissão para informar o `dia`. Um único movimento gravado com data antiga faria o extrato e a foto discordarem, e o erro apareceria meses depois.
