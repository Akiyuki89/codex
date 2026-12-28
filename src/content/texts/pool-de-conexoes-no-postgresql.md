> [!definicao]
>
> Um **pool de conexões** é um conjunto de conexões **já abertas**, que a aplicação **empresta e devolve**. Ninguém abre uma nova a cada consulta.

> [!analogia] Os carrinhos do supermercado
>
> Ninguém fabrica um carrinho quando você entra na loja. Há uma fila deles na porta: você pega, usa e **devolve**. Acabaram? Você espera um voltar. E, se todo mundo largar o carrinho no estacionamento, a loja para, com cem carrinhos parados lá fora.

```animacao
carrinhos-do-mercado
```

## Por que não abrir uma por pedido

Cada conexão nova é uma conversa de rede, uma conferência de senha e um **processo** novo no servidor. Muitas vezes, isso demora mais do que a consulta.

E há um limite:

```text
FATAL:  sorry, too many clients already
```

O padrão de `max_connections` é **100**, somando todos os programas.

## No código

```ts banco.ts
import { Pool } from "pg";

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,                         // no máximo dez abertas por processo
  idleTimeoutMillis: 30_000,       // fecha as que ficam paradas
  connectionTimeoutMillis: 5_000,  // desiste de esperar por uma livre
});

const { rows } = await pool.query("SELECT nome FROM clientes WHERE id = $1", [1]);
```

O `pool.query` pega e devolve sozinho. Numa transação, é você quem cuida:

```ts transacao.ts
const cliente = await pool.connect();
try {
  await cliente.query("BEGIN");
  await cliente.query("UPDATE produtos SET estoque = estoque - 1 WHERE id = $1", [1]);
  await cliente.query("COMMIT");
} catch (erro) {
  await cliente.query("ROLLBACK");
  throw erro;
} finally {
  cliente.release(); // devolve o carrinho, dando certo ou errado
}
```

> [!nao] Esquecer o release
>
> Funciona nos testes. Em produção, a cada erro um carrinho some. Depois de dez erros, todos os pedidos ficam esperando, e o banco está **ocioso**.

> [!nao] Um pool por requisição
>
> `new Pool()` dentro da função que atende o pedido. Crie **um**, na inicialização.

## A conta que ninguém faz

```text
8 servidores × 4 processos × 10 conexões = 320
```

Cada programa acha que usa “só dez”. O banco aceita 100. É aqui que entra um pool **na frente** do banco: o [PgBouncer](/conceitos/pgbouncer).

> [!atencao] Funções sem servidor
>
> Lambda e afins podem abrir uma cópia do programa **por pedido**, cada uma com o próprio pool. Mil acessos, mil conexões. Nesse caso, `max: 1` e um pool externo são obrigatórios.
