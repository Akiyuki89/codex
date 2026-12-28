> [!definicao]
>
> O **SGBD** (sistema gerenciador de banco de dados) é o **programa** que guarda os dados, entende o SQL, controla os acessos e protege tudo de falhas. PostgreSQL, MySQL, SQL Server, Oracle e SQLite são SGBDs.

> [!analogia] O português do Brasil e o de Portugal
>
> Quem fala um entende o outro. Mas o “ônibus” daqui é o “autocarro” de lá. O SQL tem um **padrão** comum, e cada programa tem os seus **sotaques**. A frase básica funciona em todos. Os detalhes mudam.

```animacao
mesma-lingua-sotaques
```

## Os mais usados

- **PostgreSQL** — gratuito e aberto. Segue bem o padrão e tem recursos para quase tudo. É o usado nesta trilha.
- **MySQL e MariaDB** — gratuitos e muito comuns em sites.
- **SQLite** — um arquivo só, sem servidor. Está dentro do seu celular agora.
- **SQL Server** — da Microsoft, comum em empresas que usam Windows e .NET.
- **Oracle Database** — comum em bancos e grandes empresas. É pago e caro.

## Onde os sotaques aparecem

| Você quer | PostgreSQL | MySQL | SQL Server | Oracle |
| --- | --- | --- | --- | --- |
| Só 10 linhas | `LIMIT 10` | `LIMIT 10` | `TOP 10` | `FETCH FIRST 10 ROWS ONLY` |
| Juntar textos | `a \|\| b` | `CONCAT(a, b)` | `a + b` | `a \|\| b` |
| Data e hora de agora | `now()` | `NOW()` | `SYSDATETIME()` | `SYSTIMESTAMP` |
| Número automático | `IDENTITY` | `AUTO_INCREMENT` | `IDENTITY` | `IDENTITY` |
| Texto sem limite | `TEXT` | `TEXT` | `VARCHAR(MAX)` | `CLOB` |
| Aspas em nomes | `"nome"` | `` `nome` `` | `[nome]` | `"nome"` |

O `FETCH FIRST 10 ROWS ONLY` é o jeito **do padrão**, e o PostgreSQL também entende:

```sql
SELECT nome, preco
FROM produtos
ORDER BY preco DESC
FETCH FIRST 2 ROWS ONLY;
```

| nome | preco |
| --- | --- |
| Mochila | 150.00 |
| Agenda 2027 | 45.00 |

## Vale decorar as diferenças?

Não. Aprenda **um** bem. As ideias passam para os outros: tabela, chave, junção, agrupamento, índice e transação existem em todos. Na hora de trocar, você consulta a documentação do sotaque.

> [!sim] Bom motivo para escolher um banco
>
> O time já conhece, a nuvem da empresa oferece pronto e ele tem o recurso de que você precisa.

> [!nao] Motivo ruim
>
> “Vi um teste na internet em que ele era 7% mais rápido.” Um índice bem posto muda muito mais do que a marca do banco.

## E os bancos NoSQL?

São bancos que organizam os dados de outro jeito: documentos, chave e valor, grafos. O [MongoDB](/tecnologias/mongodb) e o [Redis](/tecnologias/redis) são exemplos. Não são “melhores” nem “piores”. Para dados com relações claras, como clientes, pedidos e pagamentos, o relacional costuma ser o ponto de partida.
