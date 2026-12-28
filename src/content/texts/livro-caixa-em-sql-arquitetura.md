> [!definicao]
>
> Em SQL não há classes nem interfaces, e o princípio da **arquitetura limpa** continua valendo: o centro guarda as regras, a borda guarda o que muda, e **quem está no centro não conhece a borda**.

> [!analogia] A cozinha do restaurante
>
> A despensa guarda ingredientes com etiqueta e validade. A bancada os transforma em “molho” e “massa”. O cardápio só fala em pratos. Se o dono trocar o cardápio toda semana, **a despensa não muda**. E ninguém do salão entra na despensa para servir farinha.

```animacao
despensa-e-cardapio-sql
```

## As camadas

| Camada | Arquivo | Guarda | Pode conhecer |
| --- | --- | --- | --- |
| Fatos | `01-tabelas.sql` | O que aconteceu e o que é proibido | Ninguém |
| Vocabulário | `02-vocabulario.sql` | Nomes do dia a dia: lançamento, envio, divergência | As tabelas |
| Perguntas | `03-suspeitas.sql`, `extrato.sql` | Relatórios e investigações | O vocabulário |
| Operações | A pasta `operacoes` | As únicas formas de mudar o livro | As tabelas e o vocabulário |

O vocabulário é a **porta** deste projeto. Se um dia o livro for dividido em várias tabelas, basta reescrever as views, e os relatórios nem percebem.

## O vocabulário

```sql sql/02-vocabulario.sql
-- O livro visto do lado de cada conta: a mesma linha aparece como saída para uma e entrada para outra.
CREATE VIEW lancamentos AS
SELECT id, operacao_id, de AS conta_id, para AS outra_conta, -centavos AS valor, dia, criado_em FROM movimentos
UNION ALL
SELECT id, operacao_id, para, de, centavos, dia, criado_em FROM movimentos;

-- Só o que clientes mandam para clientes: sem depósitos de fora nem tarifas do banco.
CREATE VIEW envios AS
SELECT id, de AS conta_id, para, centavos, dia, criado_em FROM movimentos
WHERE de > 1000 AND para < 9000000000;

-- Duas contas que precisam dar certo sempre. Linha aqui é erro grave.
CREATE VIEW divergencias AS
SELECT c.id AS conta_id, c.saldo AS saldo_na_conta, COALESCE(l.soma, 0) AS saldo_no_livro
FROM contas c
LEFT JOIN (SELECT conta_id, SUM(valor) AS soma FROM lancamentos GROUP BY conta_id) l ON l.conta_id = c.id
WHERE c.saldo <> COALESCE(l.soma, 0);
```

- **`lancamentos`** vira o livro para o lado da conta. A transferência de Ana para a padaria é uma linha na tabela e duas aqui: `-300` para uma, `+300` para a outra.
- **`envios`** guarda num lugar só a definição de “dinheiro entre clientes”. As três regras de suspeita usam essa palavra, em vez de cada uma repetir o filtro do seu jeito.
- **`divergencias`** é a auditoria. Ela deve voltar **vazia**. Sempre.

Uma view comum não guarda dados nem custa espaço. O banco troca o nome pela consulta e só então escolhe os índices.

## As permissões

```sql sql/04-permissoes.sql
-- O caixa anota. Não apaga, não corrige e não escolhe a data.
SELECT 'CREATE ROLE caixa' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'caixa') \gexec
GRANT SELECT ON contas, operacoes, movimentos, lancamentos TO caixa;
GRANT UPDATE (saldo) ON contas TO caixa;
GRANT INSERT (chave, tipo, estorna) ON operacoes TO caixa;
GRANT INSERT (operacao_id, de, para, centavos) ON movimentos TO caixa;

-- Quem fecha o mês grava a foto. Quem investiga só lê.
SELECT 'CREATE ROLE contabilidade' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'contabilidade') \gexec
GRANT SELECT ON contas, lancamentos, divergencias, suspeitas, fechamentos TO contabilidade;
GRANT INSERT ON fechamentos TO contabilidade;
```

Leia o que o `caixa` **não** recebeu:

| Não pode | Por quê |
| --- | --- |
| `DELETE` | O livro não se apaga |
| `UPDATE` em `movimentos` | Correção é linha nova |
| Informar `dia` ao gravar | Ninguém escreve no passado |

As duas linhas com `\gexec` são um recurso do `psql` para criar o papel só se ele ainda não existir.

## A montagem

```sql sql/montar.sql
-- O único arquivo que conhece a ordem das peças.
\set ON_ERROR_STOP on
\ir 01-tabelas.sql
\ir 02-vocabulario.sql
\ir 03-suspeitas.sql
\ir 04-permissoes.sql

INSERT INTO contas (id, nome, tipo, limite) VALUES (1, 'Dinheiro de fora', 'mundo', NULL);
INSERT INTO contas (id, nome, tipo, limite)
SELECT 9000000000 + n, 'Tarifas ' || n, 'banco', NULL FROM generate_series(1, 16) AS n;
```

A conta 1 representa **o mundo lá fora**. Todo depósito sai dela, e por isso ela fica negativa. Se o saldo dela é menos um milhão, há um milhão de reais de clientes guardado aqui dentro.

> [!nao] Relatório lendo a tabela direto
>
> O primeiro relatório lê `movimentos` porque é mais rápido de escrever. O décimo também. No dia de mudar a tabela, são dez consultas para caçar. A view custa uma linha e segura a mudança num lugar.

> [!atencao] Não empilhe view sobre view sobre view
>
> Duas camadas ajudam. Com cinco, ninguém sabe mais que tabelas uma consulta lê, e o banco pode escolher um plano ruim. Quando precisar de uma terceira, pare e veja se o nome não deveria morar na segunda.
