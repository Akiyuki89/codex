> [!definicao]
>
> O **grão** (*grain*) é o que **uma linha** da tabela representa. “Um chamado.” “Um cliente **por dia**.” Se você não consegue completar “cada linha é um…”, ainda não dá para somar, juntar nem treinar.

> [!analogia] A caderneta de chamada
>
> Na capa da turma, cada linha é **um aluno**: 30 linhas. Na caderneta, cada linha é **um aluno em um dia**: 30 alunos × 200 dias, 6 mil linhas. Pergunte “quantos alunos temos?” contando as linhas da caderneta, e a resposta será 6 mil. A caderneta está certa. A pergunta foi feita à tabela errada.

```animacao
caderneta-de-chamada-ml
```

## Grão da observação

Neste módulo, o SQL roda no **DuckDB**, um banco que vive dentro do Python, sem servidor. Se SQL é novo para você, há uma [trilha inteira](/tecnologias/sql).

```py preparar.py
import duckdb

con = duckdb.connect()        # um banco só na memória
con.execute("""
CREATE TABLE usuarios (tenant TEXT, usuario INT, nome TEXT);
INSERT INTO usuarios VALUES ('acme', 1, 'Ana'), ('acme', 2, 'Bia'), ('zeta', 1, 'Caio');

CREATE TABLE chamados (tenant TEXT, chamado INT, usuario INT, abertura DATE, horas DOUBLE);
INSERT INTO chamados VALUES
  ('acme', 10, 1, '2026-03-02', 5), ('acme', 11, 1, '2026-03-09', 7),
  ('acme', 12, 2, '2026-03-20', 3), ('zeta', 10, 1, '2026-03-05', 40);
""")
```

Daqui em diante, cada bloco SQL é executado com `con.sql("…")`. O grão de `chamados` é “um chamado de um cliente”. Para mudar o grão, **agrupe**:

```sql
SELECT tenant, count(*) AS chamados, sum(horas) AS horas
FROM chamados
GROUP BY tenant
ORDER BY tenant;
```

```text
┌─────────┬──────────┬────────┐
│ tenant  │ chamados │ horas  │
│ varchar │  int64   │ double │
├─────────┼──────────┼────────┤
│ acme    │        3 │   15.0 │
│ zeta    │        1 │   40.0 │
└─────────┴──────────┴────────┘
```

Agora, cada linha é **um cliente**. Dá para ir do detalhe para o resumo. O caminho de volta não existe: guarde o dado no grão mais fino que puder.

Como **provar** o grão? Conte as repetições da chave que você imagina:

```sql
SELECT chamado, count(*) AS vezes
FROM chamados
GROUP BY chamado
HAVING count(*) > 1;
```

```text
┌─────────┬───────┐
│ chamado │ vezes │
│  int32  │ int64 │
├─────────┼───────┤
│      10 │     2 │
└─────────┴───────┘
```

O chamado 10 aparece duas vezes. Então, “uma linha por número de chamado” é **falso**.

## Chaves por entidade e tenant

**Entidade** é a coisa de que se fala: usuário, conta, chamado. **Tenant** (inquilino) é cada empresa cliente de um sistema compartilhado. O usuário 1 da `acme` e o usuário 1 da `zeta` são pessoas **diferentes**. A chave certa é a dupla `(tenant, usuario)`.

Veja o estrago de esquecer metade da chave:

```sql
SELECT 'só usuario' AS juncao, count(*) AS linhas, sum(horas) AS horas
FROM chamados JOIN usuarios USING (usuario)
UNION ALL
SELECT 'tenant + usuario', count(*), sum(horas)
FROM chamados JOIN usuarios USING (tenant, usuario);
```

```text
┌──────────────────┬────────┬────────┐
│      juncao      │ linhas │ horas  │
│     varchar      │ int64  │ double │
├──────────────────┼────────┼────────┤
│ só usuario       │      7 │  107.0 │
│ tenant + usuario │      4 │   55.0 │
└──────────────────┴────────┴────────┘
```

Quatro chamados viraram sete, e as horas quase dobraram. Pior: dados de uma empresa foram parar na conta de **outra**. Num modelo, isso é erro. Num relatório para o cliente, é incidente de segurança.

> [!sim] Prove a chave antes de juntar
>
> Uma consulta com `GROUP BY chave HAVING count(*) > 1` precisa voltar vazia. Se não voltar, a junção vai multiplicar linhas.

## Fatos, dimensões e histórico

- **Fato**: algo que **aconteceu**, com hora e, em geral, um número. Um chamado, uma compra, um login. Cresce sem parar.
- **Dimensão**: uma **descrição**. O cliente, o plano, o produto. Muda de vez em quando.

A dimensão tem uma armadilha: ela costuma guardar só o valor de **hoje**. Se a `acme` passou do plano básico para o pro em 15 de março, o cadastro diz “pro”. Um modelo treinado com os chamados de 2 de março acharia que ela **já era** pro.

A saída é a dimensão **com histórico**: uma linha por período de validade.

```sql
CREATE TABLE planos (tenant TEXT, plano TEXT, desde DATE, ate DATE);
INSERT INTO planos VALUES
  ('acme', 'básico', '2026-01-01', '2026-03-15'),
  ('acme', 'pro',    '2026-03-15', '9999-12-31'),
  ('zeta', 'básico', '2026-02-01', '9999-12-31');

SELECT c.tenant, c.chamado, c.abertura, p.plano
FROM chamados c
JOIN planos p
  ON p.tenant = c.tenant
 AND c.abertura >= p.desde AND c.abertura < p.ate
ORDER BY c.tenant, c.chamado;
```

```text
┌─────────┬─────────┬────────────┬─────────┐
│ tenant  │ chamado │  abertura  │  plano  │
│ varchar │  int32  │    date    │ varchar │
├─────────┼─────────┼────────────┼─────────┤
│ acme    │      10 │ 2026-03-02 │ básico  │
│ acme    │      11 │ 2026-03-09 │ básico  │
│ acme    │      12 │ 2026-03-20 │ pro     │
│ zeta    │      10 │ 2026-03-05 │ básico  │
└─────────┴─────────┴────────────┴─────────┘
```

Cada chamado recebeu o plano **da época**. Repare no `>=` de um lado e no `<` do outro: o dia 15 pertence a um período só. Com `BETWEEN`, ele cairia nos dois e duplicaria linhas.

Esse modelo tem o nome de *slowly changing dimension*, tipo 2. O tipo 1 é o que só guarda o valor atual.

| Pergunta | Tabela |
| --- | --- |
| Quantos chamados em março? | Fato |
| Em que plano a conta está hoje? | Dimensão |
| Em que plano a conta **estava** no dia 2? | Dimensão com histórico |

> [!nao] Misturar dois grãos na mesma tabela
>
> Linhas de detalhe junto com uma linha “TOTAL” fazem qualquer soma sair em dobro. Total se calcula, não se guarda no meio.

> [!atencao] Escreva o grão no nome
>
> `clientes_por_dia` diz mais que `clientes_final_v2`. E ponha a frase do grão no primeiro comentário da consulta. Quem vier depois, inclusive você, saberá o que pode somar.
