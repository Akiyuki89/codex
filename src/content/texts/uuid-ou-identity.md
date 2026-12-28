> [!definicao]
>
> São as duas formas de dar **identidade** a uma linha: um **número** que o banco soma de um em um, ou um **UUID**, código de 128 bits que qualquer computador cria sem consultar os outros.

> [!analogia] Senha de balcão e placa de carro
>
> A **senha do balcão** é curta, 41, 42, 43, e só o balcão entrega. A **placa** é comprida, mas cada estado emite a sua sem telefonar para os outros. Um balcão só? Senha. Vários lugares criando ao mesmo tempo? Placa.

```animacao
senha-ou-placa
```

## Lado a lado

| | `BIGINT` identity | UUID v4 | UUID v7 |
| --- | --- | --- | --- |
| Tamanho | 8 bytes | 16 bytes | 16 bytes |
| Quem cria | Só o banco | Qualquer um | Qualquer um |
| Ordem | Crescente | **Aleatória** | Crescente no tempo |
| Conta quantos há | Sim: pedido 1.532 | Não | Não, mas mostra **quando** foi criado |

## Por que a ordem importa

O [índice](/conceitos/b-tree) é uma lista ordenada. Id crescente entra sempre **no fim**: rápido e compacto. O UUID v4 entra em lugares aleatórios, bagunça as páginas e ocupa mais. O v7 começa pela **data**, e volta a entrar no fim.

```sql
CREATE TABLE a AS SELECT n FROM generate_series(1, 100000) n;
CREATE TABLE em_v4 (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), n INTEGER);
CREATE TABLE em_v7 (id UUID PRIMARY KEY DEFAULT uuidv7(), n INTEGER);
CREATE TABLE em_num (id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, n INTEGER);
INSERT INTO em_v4 (n) SELECT n FROM a;
INSERT INTO em_v7 (n) SELECT n FROM a;
INSERT INTO em_num (n) SELECT n FROM a;

SELECT c.relname AS indice, pg_size_pretty(pg_relation_size(c.oid)) AS tamanho
FROM pg_class c WHERE c.relname IN ('em_v4_pkey', 'em_v7_pkey', 'em_num_pkey')
ORDER BY pg_relation_size(c.oid);
```

| indice | tamanho |
| --- | --- |
| em_num_pkey | 2208 kB |
| em_v7_pkey | 3104 kB |
| em_v4_pkey | 4424 kB |

Mesmas 100 mil linhas. `uuidv7()` vem no PostgreSQL desde a versão 18.

## Quando cada um

> [!sim] Número
>
> Um sistema, um banco, ids internos. É o padrão, e está ótimo.

> [!sim] UUID v7
>
> O celular cria o registro **sem internet**. Vários bancos que um dia se juntam. O id aparece na URL e você não quer revelar quantos pedidos tem.

## O mito do id secreto

> [!nao] Ninguém adivinha a URL
>
> O id vaza no e-mail, no print, no histórico do navegador. O que protege o pedido é conferir **se ele é de quem está pedindo**, em toda requisição.

> [!atencao] Dá para ter os dois
>
> `id BIGINT` para as ligações internas e `codigo UUID UNIQUE` para o mundo de fora. Custa uma coluna e um índice.
