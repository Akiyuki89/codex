> [!definicao]
>
> `LIKE` procura textos que **se parecem** com um molde. No molde, `%` vale por **qualquer coisa** e `_` vale por **uma letra**.

> [!analogia] As palavras cruzadas
>
> “Seis letras, começa com C e termina com O.” Você sabe um pedaço e deixa o resto em aberto. O `_` é **uma casinha** vazia. O `%` é “daqui para a frente, tanto faz”.

```animacao
palavras-cruzadas
```

## Os três moldes que resolvem quase tudo

| Molde | Acha |
| --- | --- |
| `'Ca%'` | O que **começa** com Ca |
| `'%azul'` | O que **termina** com azul |
| `'%der%'` | O que **contém** der, em qualquer lugar |

```sql
SELECT nome FROM produtos WHERE nome LIKE 'Ca%' ORDER BY nome;
```

| nome |
| --- |
| Caderno |
| Caneta azul |

```sql
SELECT nome FROM produtos WHERE nome LIKE '%o' ORDER BY nome;
```

| nome |
| --- |
| Caderno |
| Estojo |

## Uma letra por sublinhado

```sql
SELECT nome FROM clientes WHERE nome LIKE '_na';
```

| nome |
| --- |
| Ana |

## Maiúsculas

`LIKE 'caderno%'` não acha `Caderno` no PostgreSQL. Use `ILIKE`:

```sql
SELECT nome FROM produtos WHERE nome ILIKE 'caderno%';
```

| nome |
| --- |
| Caderno |

Nos outros bancos, o caminho é `lower(nome) LIKE 'caderno%'`. No MySQL e no SQL Server, a comparação já costuma ignorar maiúsculas.

## Procurar o próprio sinal de porcentagem

O `%` é curinga. Para achar um `%` de verdade, ponha uma barra invertida antes:

```sql
SELECT texto
FROM (VALUES ('10% de desconto'), ('10 cadernos')) AS avisos (texto)
WHERE texto LIKE '10\%%';
```

| texto |
| --- |
| 10% de desconto |

> [!atencao] O curinga no começo é lento
>
> O índice é como o de um dicionário: ótimo para “começa com CA”. Para “**termina** com ÃO”, você teria de ler o dicionário inteiro. `LIKE '%texto%'` numa tabela grande lê tudo. Para busca de verdade, há o [pg_trgm e a busca textual](/conceitos/busca-textual-e-pg-trgm).
