> [!definicao]
>
> Três trabalhos cobrem quase tudo: **limpar** (`regexp_replace`), **extrair** (`regexp_substr`) e **validar** (uma regra `CHECK`).

> [!analogia] A lavanderia
>
> A roupa chega suja (**limpar**), alguém separa os botões que caíram no bolso (**extrair**) e, na porta, uma placa avisa que tapete molhado não entra (**validar**).

```animacao
lavanderia-de-textos
```

## Limpar: deixar só os números

Cada um digitou o telefone de um jeito. Tire tudo o que **não é** algarismo:

```sql
SELECT nome, telefone, regexp_replace(telefone, '\D', '', 'g') AS so_numeros
FROM clientes
WHERE telefone IS NOT NULL
ORDER BY id;
```

| nome | telefone | so_numeros |
| --- | --- | --- |
| Ana | (81) 99999-1111 | 81999991111 |
| Caio | 81 98888-2222 | 81988882222 |
| Edu | (41) 97777-3333 | 41977773333 |

- **`\D`** — com D **maiúsculo**, é “tudo menos algarismo”.
- **`''`** — troca por nada.
- **`'g'`** — em **todas** as ocorrências. Sem ele, só a primeira. O MySQL e o Oracle já trocam todas.

## Extrair: o domínio do e-mail

```sql
SELECT email, regexp_substr(email, '[^@]+$') AS dominio
FROM clientes
ORDER BY id
LIMIT 2;
```

| email | dominio |
| --- | --- |
| ana@exemplo.com | exemplo.com |
| bia@exemplo.com | exemplo.com |

`[^@]+$` se lê: “tudo o que não é arroba, até o fim”.

Para pegar **vários** pedaços, use parênteses e `regexp_match`:

```sql
SELECT m[1] AS ddd, m[2] AS numero
FROM clientes, regexp_match(telefone, '(\d{2})\D+(\d{5}-\d{4})') AS m
WHERE m IS NOT NULL
ORDER BY id;
```

| ddd | numero |
| --- | --- |
| 81 | 99999-1111 |
| 81 | 98888-2222 |
| 41 | 97777-3333 |

## Validar: barrar na entrada

```sql
ALTER TABLE clientes ADD COLUMN cep TEXT CHECK (cep ~ '^\d{5}-\d{3}$');

UPDATE clientes SET cep = '50030-230' WHERE id = 1;
```

```sql
UPDATE clientes SET cep = '5003' WHERE id = 3;
```

```text
ERROR: new row for relation "clientes" violates check constraint "clientes_cep_check"
DETAIL: Failing row contains (3, Caio, caio@exemplo.com, Recife, 81 98888-2222, 2026-02-20, 5003).
```

## Arrumar o passado

A receita para dado bagunçado tem quatro passos, sempre nesta ordem:

1. **Veja** quantos estão errados.
2. **Teste** a correção num `SELECT`, com o antes e o depois.
3. **Corrija** com `UPDATE`.
4. **Tranque** a porta com um `CHECK`, para não sujar de novo.

```sql
SELECT count(*) AS fora_do_formato
FROM clientes
WHERE telefone !~ '^\(\d{2}\) \d{5}-\d{4}$';

UPDATE clientes
SET telefone = regexp_replace(regexp_replace(telefone, '\D', '', 'g'), '^(\d{2})(\d{5})(\d{4})$', '(\1) \2-\3')
WHERE telefone !~ '^\(\d{2}\) \d{5}-\d{4}$';

SELECT nome, telefone FROM clientes WHERE id = 3;
```

| nome | telefone |
| --- | --- |
| Caio | (81) 98888-2222 |

O `\1`, o `\2` e o `\3` devolvem os pedaços que estavam entre parênteses.

> [!atencao] E-mail por regex
>
> Um molde simples, como `^[^@\s]+@[^@\s]+\.[^@\s]+$`, pega os enganos grosseiros. Moldes gigantes da internet recusam e-mails válidos. Quem prova que o e-mail existe é a **mensagem de confirmação**.
