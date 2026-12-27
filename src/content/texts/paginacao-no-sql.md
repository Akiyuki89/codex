> [!definicao]
>
> **Paginar** é devolver a lista **em pedaços**. Há dois jeitos: **pular** as linhas já vistas (`OFFSET`) ou **continuar a partir** da última vista (cursor, ou *keyset*).

> [!analogia] Retomar o livro
>
> Sem marcador, para voltar à página 300 você folheia **299** páginas contando. Com o **marcador**, abre direto. `OFFSET` conta. O cursor é o marcador.

```animacao
marcador-de-pagina
```

## O jeito simples

```sql
SELECT id, nome FROM produtos ORDER BY id LIMIT 2 OFFSET 2;
```

| id | nome |
| --- | --- |
| 3 | Caneta azul |
| 4 | Estojo |

Página 2, com 2 por página. Dois problemas aparecem quando a lista cresce:

- **Lentidão** — `OFFSET 500000` lê 500 mil linhas e joga fora.
- **Repetição** — se alguém cadastra um produto enquanto você lê a página 1, tudo anda uma casa, e um item aparece de novo na página 2.

## O jeito do marcador

A resposta da página 1 terminou no `id` 2. A página seguinte pede “o que vem **depois do 2**”:

```sql
SELECT id, nome FROM produtos WHERE id > 2 ORDER BY id LIMIT 2;
```

| id | nome |
| --- | --- |
| 3 | Caneta azul |
| 4 | Estojo |

O índice vai direto ao 2 e lê dois. A página um milhão custa o mesmo que a primeira.

## Com outra ordem

Ordenar por preço exige um **desempate**, porque preços repetem. O marcador passa a ser o par `(preco, id)`:

```sql Página 1
SELECT id, nome, preco FROM produtos ORDER BY preco DESC, id DESC LIMIT 2;
```

| id | nome | preco |
| --- | --- | --- |
| 2 | Mochila | 150.00 |
| 6 | Agenda 2027 | 45.00 |

```sql Página 2
SELECT id, nome, preco
FROM produtos
WHERE (preco, id) < (45.00, 6)
ORDER BY preco DESC, id DESC
LIMIT 2;
```

| id | nome | preco |
| --- | --- | --- |
| 4 | Estojo | 35.00 |
| 1 | Caderno | 20.00 |

`(preco, id) < (45.00, 6)` compara primeiro o preço e, no empate, o `id`. Um índice em `(preco, id)` deixa isso instantâneo. O SQL Server não aceita essa comparação em par: lá se escreve com `OR`.

## Qual usar

| | `OFFSET` | Cursor |
| --- | --- | --- |
| Ir direto à página 37 | Sim | Não |
| Rápido em qualquer ponto | Não | **Sim** |
| Estável com gente gravando | Não | **Sim** |
| Bom para | Painel interno, lista curta | Rolagem infinita, API, lista grande |

> [!atencao] “Página 1 de 48.213”
>
> Para mostrar isso, o banco conta **tudo** a cada visita. Muitas vezes, basta saber **se há mais**: peça 21 linhas para mostrar 20. Veio a 21ª? Existe próxima página.
