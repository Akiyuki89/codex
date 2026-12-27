> [!definicao]
>
> Além de número, texto e data, o PostgreSQL tem **tipos especiais**: `UUID`, um código único; **listas** (*arrays*); **enums**, opções fixas; e **intervalos** (*ranges*), com começo e fim.

> [!analogia] As formas da confeitaria
>
> A forma redonda resolve quase tudo. Mas há a de coração, a de pudim e a de cupcake. Você não faz pão de forma na de cupcake; quando o pedido é cupcake, porém, ela poupa um trabalhão.

```animacao
formas-da-confeitaria
```

## UUID

Um código de 128 bits, tão grande que dois computadores podem criar os seus sem combinar e não vão repetir:

```sql
SELECT length(uuidv7()::text) AS letras, uuid_extract_version(uuidv7()) AS versao;
```

| letras | versao |
| --- | --- |
| 36 | 7 |

Parece com `019b5e2c-6b1a-7c3e-9f4a-2d1b8c7e5a90`. Quando usar em vez de número: veja [UUID ou identity](/conceitos/uuid-ou-identity).

## Listas

```sql
CREATE TABLE receitas (nome TEXT, etiquetas TEXT[] NOT NULL DEFAULT '{}');
INSERT INTO receitas VALUES
  ('Bolo de cenoura', '{doce,forno}'),
  ('Salada', '{salgado,rápido}'),
  ('Brigadeiro', '{doce,rápido}');

SELECT nome, etiquetas[1] AS primeira FROM receitas WHERE 'doce' = ANY (etiquetas) ORDER BY nome;
```

| nome | primeira |
| --- | --- |
| Bolo de cenoura | doce |
| Brigadeiro | doce |

A contagem começa em **1**, e não em 0. Para procurar rápido em listas, há o [índice GIN](/conceitos/tipos-de-indice-no-postgresql): `WHERE etiquetas @> '{doce,rápido}'` acha quem tem **as duas**.

> [!nao] Lista de ids
>
> `produto_ids INTEGER[]` num pedido: sem chave estrangeira, sem quantidade, difícil de somar. Isso é uma [tabela do meio](/conceitos/relacionamentos-entre-tabelas).

## Enum

```sql
CREATE TYPE tamanho AS ENUM ('pequeno', 'médio', 'grande');
CREATE TABLE copos (id INTEGER, t tamanho);
INSERT INTO copos VALUES (1, 'grande'), (2, 'pequeno'), (3, 'médio');

SELECT t FROM copos ORDER BY t;
```

| t |
| --- |
| pequeno |
| médio |
| grande |

A ordem é a da **criação**, não a alfabética. Outro valor é recusado:

```sql
INSERT INTO copos VALUES (4, 'gigante');
```

```text
ERROR: invalid input value for enum tamanho: "gigante"
```

| | Enum | `CHECK` | Tabela de apoio |
| --- | --- | --- | --- |
| Acrescentar opção | Fácil | Fácil | Um `INSERT` |
| Tirar opção | **Difícil** | Fácil | Fácil |
| Guardar mais dados sobre a opção | Não | Não | **Sim** |

## Intervalos

```sql
SELECT daterange('2026-07-01', '2026-07-10') @> DATE '2026-07-05' AS dentro,
       daterange('2026-07-01', '2026-07-10') && daterange('2026-07-09', '2026-07-15') AS se_cruzam;
```

| dentro | se_cruzam |
| --- | --- |
| true | true |

`@>` pergunta “contém?”, e `&&`, “se cruzam?”. É a base para [impedir duas reservas na mesma sala](/conceitos/restricoes-avancadas-no-postgresql).

> [!atencao] Na dúvida, o simples
>
> Uma coluna comum com `CHECK` todo mundo entende. Use o tipo especial quando ele **tirar** complicação, não por ser bonito.
