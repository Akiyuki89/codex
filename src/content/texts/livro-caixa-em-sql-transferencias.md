> [!definicao]
>
> Uma **transferência segura** faz tudo dentro de uma transação e **trava as contas antes de olhar o saldo**. Quem chega depois espera a primeira terminar e já encontra o saldo novo.

> [!analogia] O provador da loja
>
> Dois clientes querem a mesma camisa, e só há uma. Se os dois olham na arara e vão para o caixa, um passa vergonha. Na loja organizada, **quem pega leva para o provador**. O segundo espera a porta abrir e só então descobre se a camisa voltou.

```animacao
camisa-no-provador-sql
```

## A brecha

O jeito que vem à cabeça soma o livro, confere e grava:

```sql carga/sem-trava.sql
-- O jeito que quase todo mundo escreve: soma o livro, confere e grava. Sem travar nada.
\set de random(1001, 1000 + :contas)
\set para 1001 + (:de - 1000 + random(0, :contas - 2)) % :contas
\set chave random(1, 9000000000000000000)
BEGIN;
SELECT CASE WHEN COALESCE(SUM(valor), 0) >= 1000 THEN 1 ELSE 0 END AS tem FROM lancamentos WHERE conta_id = :de \gset
\if :tem
INSERT INTO operacoes (chave, tipo) VALUES (CAST(:chave AS VARCHAR), 'transferencia') RETURNING id AS operacao \gset
INSERT INTO movimentos (operacao_id, de, para, centavos) VALUES (:operacao, :de, :para, 1000);
\endif
COMMIT;
```

Está tudo dentro de uma transação, e **mesmo assim falha**. Dois envios somam ao mesmo tempo, os dois veem 10 reais, os dois gastam 10 reais. Na nossa medição, contas com 10 reais ficaram devendo.

A transação garante que as **gravações** entrem juntas. Ela não impede, no modo comum, que dois leiam o mesmo saldo antigo.

## A transferência

```sql operacoes/transferir.sql
-- Uso: psql -v de=1001 -v para=1002 -v centavos=5000 -v tarifa=100 -v chave=pix-1 -f transferir.sql
\set ON_ERROR_STOP on
SELECT 9000000001 + MOD(:de, 16) AS gaveta \gset

BEGIN;
-- Sempre do menor número para o maior: duas transferências cruzadas não se travam.
SELECT id FROM contas WHERE id IN (:de, :para) ORDER BY id FOR UPDATE;

INSERT INTO operacoes (chave, tipo)
VALUES (:'chave', CASE WHEN :de = 1 THEN 'deposito' ELSE 'transferencia' END);
INSERT INTO movimentos (operacao_id, de, para, centavos)
SELECT id, :de, :para, :centavos FROM operacoes WHERE chave = :'chave'
UNION ALL
SELECT id, :de, :gaveta, :tarifa FROM operacoes WHERE chave = :'chave' AND :tarifa > 0;

UPDATE contas SET saldo = saldo - :centavos - :tarifa WHERE id = :de; -- o CHECK barra quem não tem
UPDATE contas SET saldo = saldo + :centavos WHERE id = :para;
UPDATE contas SET saldo = saldo + :tarifa WHERE id = :gaveta; -- por último: é a linha mais disputada
COMMIT;
```

São quatro decisões:

1. **`FOR UPDATE`** trava as linhas lidas. Outro envio da mesma conta para nesse comando e espera.
2. **`ORDER BY id`** põe todos na mesma ordem. Ana manda para Bia enquanto Bia manda para Ana: sem ordem, cada um segura uma conta e espera a outra para sempre. Isso é um [deadlock](/conceitos/deadlocks-no-postgresql).
3. **O `CHECK`** recusa o envio de quem não tem saldo. A transação inteira volta atrás.
4. **A tarifa vem por último**, pelo motivo a seguir.

## A linha que todos querem

Cada envio paga uma tarifa ao banco. Se houver **uma** conta de tarifas, todo envio do país atualiza a mesma linha. E uma linha só pode ser alterada por uma transação de cada vez, que a segura até o `COMMIT`.

Criamos **dezesseis contas** de tarifas. A conta de quem envia escolhe qual:

| Desenho | Envios por segundo, com 32 caixas |
| --- | --- |
| Uma conta de tarifas | 767 |
| Dezesseis contas | 4.416 |

É como abrir mais caixas no supermercado. Para saber quanto o banco ganhou, some as dezesseis:

```sql
SELECT CAST(SUM(saldo) / 100.0 AS NUMERIC(14, 2)) AS tarifas FROM contas WHERE tipo = 'banco';
```

Deixar a tarifa para o fim ajuda do mesmo jeito: a linha disputada fica presa pelo menor tempo possível.

## O estorno

```sql operacoes/estornar.sql
-- Uso: psql -v chave=pix-1 -f estornar.sql
-- O livro não se apaga: estornar é escrever a mesma coisa ao contrário.
\set ON_ERROR_STOP on
BEGIN;
SELECT id FROM contas
WHERE id IN (SELECT conta_id FROM lancamentos JOIN operacoes o ON o.id = operacao_id WHERE o.chave = :'chave')
ORDER BY id FOR UPDATE; -- a mesma ordem da transferência

INSERT INTO operacoes (chave, tipo, estorna)
SELECT 'estorno:' || chave, 'estorno', id FROM operacoes WHERE chave = :'chave';

INSERT INTO movimentos (operacao_id, de, para, centavos)
SELECT e.id, m.para, m.de, m.centavos
FROM operacoes e
JOIN movimentos m ON m.operacao_id = e.estorna
WHERE e.chave = 'estorno:' || :'chave';

UPDATE contas
SET saldo = saldo + (
  SELECT SUM(l.valor) FROM lancamentos l JOIN operacoes e ON e.id = l.operacao_id
  WHERE e.chave = 'estorno:' || :'chave' AND l.conta_id = contas.id
)
WHERE id IN (
  SELECT l.conta_id FROM lancamentos l JOIN operacoes e ON e.id = l.operacao_id
  WHERE e.chave = 'estorno:' || :'chave'
);
COMMIT;
```

Ele não apaga. Lê o que a operação fez e escreve **ao contrário**, tarifa incluída, na mesma ordem de travas.

Se quem recebeu já gastou o dinheiro, o `CHECK` recusa, e o estorno não acontece. Na vida real, esse caso vira uma dívida ou uma conversa. O banco de dados não decide isso sozinho.

## A auditoria

```sql operacoes/conferir.sql
-- A auditoria do dia: tudo aqui precisa voltar zero.
SELECT (SELECT SUM(saldo) FROM contas) AS soma_de_todas_as_contas,
       (SELECT COUNT(*) FROM divergencias) AS contas_divergentes,
       (SELECT COUNT(*) FROM contas WHERE saldo < -limite) AS contas_no_vermelho;
```

```text
 soma_de_todas_as_contas | contas_divergentes | contas_no_vermelho
-------------------------+--------------------+--------------------
                       0 |                  0 |                  0
```

> [!nao] Somar no aplicativo e gravar o resultado
>
> `UPDATE contas SET saldo = 70000`, com o número calculado fora, apaga o que outro envio fez no meio. Escreva `saldo = saldo - 30000` e deixe a conta para o banco, que usa o valor atual.

> [!atencao] E o modo SERIALIZABLE?
>
> Ele fecha a brecha sem travas escritas à mão: o banco percebe o conflito, derruba um dos dois, e o programa tenta de novo. É mais seguro contra esquecimento. Com 32 caixas ao mesmo tempo, porém, a versão que soma o livro nesse modo fez 430 envios por segundo, contra 4.416 da nossa. Ele brilha quando os conflitos são raros.
