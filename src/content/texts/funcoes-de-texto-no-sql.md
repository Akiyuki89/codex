> [!definicao]
>
> São funções que recebem um texto e devolvem outro: **juntam, cortam, limpam e transformam**.

> [!analogia] O kit de papelaria
>
> Cola para juntar (`concat`), tesoura para cortar (`substring`), borracha para limpar (`trim`), corretivo para trocar (`replace`) e régua para medir (`length`).

```animacao
kit-de-papelaria
```

## As que resolvem quase tudo

| Função | Faz | Exemplo | Resultado |
| --- | --- | --- | --- |
| `upper(t)` e `lower(t)` | Maiúsculas e minúsculas | `upper('ana')` | `ANA` |
| `length(t)` | Conta as letras | `length('ação')` | `4` |
| `trim(t)` | Tira espaços das pontas | `trim('  oi ')` | `oi` |
| `left(t, n)` e `right(t, n)` | Pega as pontas | `left('Caderno', 3)` | `Cad` |
| `substring(t FROM i FOR n)` | Pega do meio | `substring('Caderno' FROM 3 FOR 2)` | `de` |
| `replace(t, a, b)` | Troca a por b | `replace('a-b', '-', '/')` | `a/b` |
| `position(a IN t)` | Onde está | `position('@' IN 'x@y')` | `2` |
| `lpad(t, n, c)` | Completa à esquerda | `lpad('42', 6, '0')` | `000042` |
| `split_part(t, s, n)` | Quebra e pega um pedaço | `split_part('a;b;c', ';', 2)` | `b` |

```sql
SELECT upper(left(nome, 3)) || '-' || lpad(id::text, 4, '0') AS codigo, nome
FROM produtos
ORDER BY id
LIMIT 3;
```

| codigo | nome |
| --- | --- |
| CAD-0001 | Caderno |
| MOC-0002 | Mochila |
| CAN-0003 | Caneta azul |

## Juntar textos e o NULL

```sql
SELECT nome || ' - ' || cidade AS com_barras,
       concat(nome, ' - ', cidade) AS com_concat,
       concat_ws(' - ', nome, cidade) AS com_concat_ws
FROM clientes
WHERE id IN (1, 4)
ORDER BY id;
```

| com_barras | com_concat | com_concat_ws |
| --- | --- | --- |
| Ana - Recife | Ana - Recife | Ana - Recife |
| NULL | Duda -  | Duda |

A Duda não tem cidade. Veja a diferença:

- **`||`** — qualquer `NULL` no meio anula **tudo**.
- **`concat`** — trata o `NULL` como vazio, mas deixa o traço sobrando.
- **`concat_ws`** — põe o separador **só entre os que existem**. É o melhor para nome completo e endereço.

## O espaço invisível

```sql
SELECT 'ana@exemplo.com' = 'ana@exemplo.com ' AS iguais,
       'ana@exemplo.com' = trim('ana@exemplo.com ') AS iguais_sem_espaco;
```

| iguais | iguais_sem_espaco |
| --- | --- |
| false | true |

O usuário colou o e-mail com um espaço no fim. Na tela, ninguém vê. Aplique `trim` e `lower` **ao gravar** o e-mail, e todas as buscas agradecem.

> [!atencao] Função no WHERE desliga o índice
>
> `WHERE lower(email) = 'ana@exemplo.com'` não usa um índice comum em `email`: o índice guarda o e-mail original, não o minúsculo. Crie um [índice de expressão](/conceitos/indices-parciais-e-de-expressao) ou grave já em minúsculas.
