> [!definicao]
>
> `GRANT` **dá** permissão a um usuário para fazer algo com uma tabela. `REVOKE` **tira**.

> [!analogia] O molho de chaves do hotel
>
> A camareira abre os quartos, não o cofre. O cozinheiro abre a despensa, não os quartos. Só o gerente tem a chave mestra, e **ele não anda com ela no bolso**. Se a camareira perde o molho, o prejuízo é limitado.

```animacao
chaves-do-hotel
```

## Um usuário só de leitura

```sql
CREATE ROLE relatorios;
GRANT SELECT ON produtos, pedidos TO relatorios;

SET ROLE relatorios;
SELECT count(*) AS pode_ler FROM produtos;
```

| pode_ler |
| --- |
| 6 |

```sql
UPDATE produtos SET preco = 0;
```

```text
ERROR: permission denied for table produtos
```

```sql
SELECT * FROM clientes;
```

```text
ERROR: permission denied for table clientes
```

Ele lê produtos, não muda nada e nem chega perto dos clientes. O `SET ROLE` faz você agir como aquele papel, ótimo para testar.

```sql
RESET ROLE;
```

## O que se pode dar

| Permissão | Deixa |
| --- | --- |
| `SELECT` | Ler |
| `INSERT`, `UPDATE`, `DELETE` | Gravar, mudar, apagar |
| `SELECT (nome, cidade)` | Ler só estas colunas |
| `EXECUTE` | Rodar uma função |
| `ALL` | Tudo. Desconfie |

## Papéis, não pessoas

Crie um papel por **função** e ponha as pessoas nele:

```ramos
papel leitura
Ana, analista
Beto, estagiário
painel, um programa
```

```sql
CREATE ROLE ana_analista;
GRANT relatorios TO ana_analista;
```

A Ana mudou de time? Tire-a do papel. Você não precisa lembrar das 40 tabelas em que ela podia mexer.

## Tirar

```sql
REVOKE SELECT ON pedidos FROM relatorios;
```

> [!sim] Três usuários por sistema
>
> Um que **cria** tabelas, só nas migrações. Um que **grava**, o do programa. Um que **lê**, o dos relatórios.

> [!nao] Um só para tudo
>
> O site inteiro entra como `postgres`. Uma [injeção de SQL](/conceitos/sql-injection) e o invasor é dono do servidor.

> [!atencao] Tabela nova nasce sem permissão
>
> Você deu `SELECT` nas tabelas **de hoje**. A de amanhã fica de fora. No PostgreSQL, o `ALTER DEFAULT PRIVILEGES` resolve: veja [permissões no PostgreSQL](/conceitos/permissoes-no-postgresql).
