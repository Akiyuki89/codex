> [!definicao]
>
> **Palavras-chave** são as palavras que já têm significado no SQL: `SELECT`, `FROM`, `WHERE`. O resto da frase são os **seus** nomes, como `produtos`, e os **valores**, como `'Caderno'`.

> [!analogia] O formulário e a caneta
>
> O formulário já vem com palavras impressas: “Nome”, “Endereço”. Você só preenche os espaços. As palavras-chave são o que está **impresso**. Tabelas, colunas e valores são o que **você escreve**.

## As partes de um comando

```sql
SELECT nome, preco      -- quais colunas
FROM produtos           -- de qual tabela
WHERE nome = 'Caderno'; -- qual linha
```

| nome | preco |
| --- | --- |
| Caderno | 20.00 |

- **Palavras-chave** — `SELECT`, `FROM` e `WHERE`.
- **Nomes** — `nome`, `preco` e `produtos`. Foi você quem inventou.
- **Valor** — `'Caderno'`, entre aspas **simples**.
- **`;`** — o ponto final da frase.
- **`--`** — o começo de um comentário. O banco ignora o que vem depois, até o fim da linha.

## Aspas simples ou duplas?

Este é o tropeço número um de quem começa.

> [!sim] Aspas simples: um texto
>
> `WHERE nome = 'Ana'` procura quem se chama Ana.

> [!nao] Aspas duplas: um nome de coluna
>
> `WHERE nome = "Ana"` procura uma **coluna** chamada Ana, que não existe.

```sql
SELECT * FROM clientes WHERE nome = "Ana";
```

```text
ERROR: column "Ana" does not exist
```

E se o texto tem um apóstrofo? **Dobre** a aspa:

```sql
SELECT 'Copo d''água' AS texto;
```

| texto |
| --- |
| Copo d'água |

## Maiúsculas e minúsculas

Para o banco, `SELECT`, `select` e `Select` são iguais. O costume é escrever as palavras-chave em **maiúsculas**, porque o olho separa mais rápido o que é do SQL e o que é seu.

Já os **valores** diferenciam: no PostgreSQL, `'ana'` é diferente de `'Ana'`.

## Espaços e linhas não importam

As duas consultas são iguais para o banco. Para gente, não:

```sql Difícil de ler
select nome,preco from produtos where preco<30 and estoque>0 order by preco;
```

```sql Fácil de ler
SELECT nome, preco
FROM produtos
WHERE preco < 30
  AND estoque > 0
ORDER BY preco;
```

## Bons nomes

- Use letras minúsculas e sublinhado: `itens_pedido`.
- Evite espaço, acento e hífen.
- Fuja de palavras reservadas, como `order`, `user` e `group`. Uma tabela chamada `order` obriga a escrever `"order"` para sempre.

> [!atencao] Esqueceu o ponto e vírgula?
>
> No `psql`, nada acontece: a tela só mostra `postgres-#` e espera. Ele acha que você ainda não terminou a frase. Digite `;` e tecle Enter.
