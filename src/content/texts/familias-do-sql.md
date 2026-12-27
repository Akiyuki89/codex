> [!definicao]
>
> Os comandos do SQL se dividem em **famílias**, conforme o que mexem: a **estrutura**, os **dados**, as **permissões** ou as **transações**.

> [!analogia] A casa e os móveis
>
> **DDL** é o pedreiro: levanta e derruba paredes. **DML** é a mudança: põe, troca e tira móveis. **DCL** é o chaveiro: decide quem entra. **TCL** é o “confirma?” no fim: valeu ou volta tudo como estava.

```animacao
pedreiro-e-mudanca
```

## As famílias

| Família | Nome | Comandos | Mexe em |
| --- | --- | --- | --- |
| **DDL** | Definição | `CREATE`, `ALTER`, `DROP`, `TRUNCATE` | Tabelas, colunas, índices |
| **DML** | Manipulação | `INSERT`, `UPDATE`, `DELETE`, `MERGE` | Linhas |
| **DQL** | Consulta | `SELECT` | Nada, só lê |
| **DCL** | Controle | `GRANT`, `REVOKE` | Permissões |
| **TCL** | Transação | `BEGIN`, `COMMIT`, `ROLLBACK` | Confirmar ou desfazer |

Muita gente põe o `SELECT` dentro da DML. Não há problema: a divisão serve para pensar, não para prova.

## Três jeitos de “apagar”

É aqui que as famílias viram questão de sobrevivência:

| Comando | O que some | O que fica |
| --- | --- | --- |
| `DELETE FROM pedidos WHERE id = 4` | A linha 4 | O resto e a tabela |
| `TRUNCATE pedidos` | **Todas** as linhas, de uma vez | A tabela vazia |
| `DROP TABLE pedidos` | **A tabela inteira** | Nada |

`DELETE` tira os móveis um a um. `TRUNCATE` esvazia a casa com um caminhão. `DROP` derruba a casa.

## Dá para desfazer?

No PostgreSQL e no SQL Server, até a DDL pode ser desfeita, se estiver dentro de uma [transação](/conceitos/transacoes) ainda aberta:

```sql
BEGIN;
DROP TABLE itens_pedido;
ROLLBACK;

SELECT count(*) AS itens_que_continuam_la FROM itens_pedido;
```

| itens_que_continuam_la |
| --- |
| 9 |

> [!atencao] Em outros bancos, não
>
> No MySQL e no Oracle, um `CREATE`, `ALTER` ou `DROP` **confirma tudo na hora**, e o `ROLLBACK` não traz de volta. Não conte com isso como rede de segurança.

## Quem deve usar o quê

O programa da Loja só precisa de **DML**. Criar e derrubar tabelas fica com as *migrations*, os arquivos versionados que mudam o esquema com revisão do time. Dar ao programa o poder de fazer `DROP` é entregar a marreta a quem só ia trocar o sofá de lugar.
