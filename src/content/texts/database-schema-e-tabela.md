> [!definicao]
>
> O PostgreSQL organiza tudo em **três níveis**: a instalação tem **bancos** (*databases*), cada banco tem **schemas** e cada schema tem **tabelas**.

> [!analogia] Prédio, andar e sala
>
> O **banco** é um prédio. O **schema** é um andar. A **tabela** é uma sala. Dá para ir de um andar a outro pela escada. De um prédio a outro, só saindo para a rua: é **outra** conexão.

```animacao
predio-andar-sala
```

```arvore
instalação/
├── loja/  # banco
│   ├── public/  # schema
│   │   ├── clientes
│   │   └── pedidos
│   └── financeiro/  # schema
│       └── notas
└── escola/  # banco
    └── public/  # schema
```

## Criar e usar

```sql
CREATE SCHEMA financeiro;

CREATE TABLE financeiro.notas (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pedido_id INTEGER NOT NULL REFERENCES public.pedidos (id),
  valor NUMERIC(10, 2) NOT NULL
);

INSERT INTO financeiro.notas (pedido_id, valor) VALUES (1, 55.00);

SELECT n.id, p.status, n.valor
FROM financeiro.notas n JOIN public.pedidos p ON p.id = n.pedido_id;
```

| id | status | valor |
| --- | --- | --- |
| 1 | pago | 55.00 |

O nome completo é `schema.tabela`. A ligação entre os dois schemas funciona normalmente.

## E quando não escrevo o schema?

O PostgreSQL procura nos andares da lista `search_path`, na ordem:

```sql
SHOW search_path;
```

| search_path |
| --- |
| "$user", public |

Primeiro um schema com o **seu nome de usuário**, depois o `public`. A tabela `notas` não está em nenhum dos dois:

```sql
SELECT * FROM notas;
```

```text
ERROR: relation "notas" does not exist
```

A tabela existe. Ele só não procurou no andar certo. Escreva `financeiro.notas`, ou mude a lista:

```sql
SET search_path TO financeiro, public;
SELECT count(*) FROM notas;
```

| count |
| --- |
| 1 |

## Para que servem os schemas

- **Separar assuntos** — `vendas`, `estoque`, `financeiro` no mesmo banco.
- **Dar permissão por andar** — o time de relatórios só entra no andar dele.
- **Separar clientes** de um sistema — veja [multi-tenant](/conceitos/multi-tenant-no-postgresql).

> [!sim] Um banco por aplicação
>
> E schemas para dividir por dentro. É o ponto de partida mais comum.

> [!atencao] public já não é tão público
>
> Desde o PostgreSQL 15, usuário comum **não cria** tabelas no `public` sem permissão. Se aparecer `permission denied for schema public`, é isso.
