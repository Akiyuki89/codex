> [!definicao]
>
> `SELECT` **lê** dados. Você diz quais **colunas** quer, de qual **tabela**, e o `WHERE` diz quais **linhas** passam. O resultado também tem a forma de uma tabela.

> [!analogia] Duas peneiras
>
> O `WHERE` é a peneira que deita: escolhe **linhas**. O `SELECT` é a que fica em pé: escolhe **colunas**. O que passa pelas duas é a sua resposta. A tabela original continua inteira.

```animacao
duas-peneiras
```

## O molde

```sql
SELECT nome, preco
FROM produtos
WHERE preco < 50 AND estoque > 0
ORDER BY preco DESC;
```

| nome | preco |
| --- | --- |
| Agenda 2027 | 45.00 |
| Estojo | 35.00 |
| Caderno | 20.00 |
| Lápis | 2.00 |

Em português: **mostre** nome e preço, **da tabela** produtos, **só de quem** custa menos de 50 e tem estoque, **em ordem** do mais caro para o mais barato.

A Mochila saiu pelo preço. A Caneta azul saiu pelo estoque.

## O asterisco

`SELECT *` traz **todas** as colunas. É ótimo para espiar uma tabela e ruim dentro de um programa:

- traz dados que ninguém vai usar, e isso ocupa a rede;
- quando alguém cria uma coluna nova, o programa recebe algo que não esperava;
- pode levar junto uma coluna sigilosa, como o hash da senha.

## Coluna calculada

O `SELECT` não mostra só o que está guardado. Ele também faz contas:

```sql
SELECT nome, preco, round(preco * 0.9, 2) AS preco_no_pix
FROM produtos
WHERE id IN (1, 4);
```

| nome | preco | preco_no_pix |
| --- | --- | --- |
| Caderno | 20.00 | 18.00 |
| Estojo | 35.00 | 31.50 |

`AS` dá um **apelido** à coluna. A tabela não mudou: a conta só existe nesta resposta.

## SELECT sem tabela

Serve de calculadora e para testar funções:

```sql
SELECT 2 + 3 * 4 AS conta, upper('caderno') AS grito;
```

| conta | grito |
| --- | --- |
| 14 | CADERNO |

> [!sim] O ensaio antes do perigo
>
> Vai apagar ou mudar algo? Escreva primeiro um `SELECT` com o **mesmo** `WHERE` e olhe as linhas. São essas mesmo? Só então troque por `DELETE` ou `UPDATE`.

> [!atencao] Filtrar no banco, não no programa
>
> Trazer 1 milhão de linhas e procurar no seu código é buscar a biblioteca inteira de caminhão para ler uma página. Deixe o banco filtrar. Numa tabela grande, um [índice](/conceitos/indices) na coluna do `WHERE` faz a busca ser quase instantânea.
