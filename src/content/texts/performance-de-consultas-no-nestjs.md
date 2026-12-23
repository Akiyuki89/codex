> [!definicao]
>
> Consulta rápida é a que **lê pouco** para responder. Quase toda lentidão vem de ler linhas demais, colunas demais ou de ir ao banco vezes demais.

| Sintoma | Causa provável | Solução |
| --- | --- | --- |
| **Lento com a tabela grande** | Lê todas as linhas | Índice |
| **Resposta pesada** | Traz colunas que ninguém usa | Projeção |
| **Dezenas de consultas por requisição** | N+1 | Buscar tudo de uma vez |
| **Primeira página rápida, última lenta** | Offset alto | Cursor |

## 1. Meça antes de mexer

Peça ao TypeORM que avise sobre as consultas lentas:

```ts
TypeOrmModule.forRoot({
  // ...
  maxQueryExecutionTime: 200, // registra no log o que passar de 200 ms
});
```

Depois, pergunte ao banco como ele executou:

```sql
EXPLAIN ANALYZE
SELECT id, total FROM orders
WHERE customer_id = 42
ORDER BY created_at DESC
LIMIT 20;
```

- **`Seq Scan`:** leu a tabela inteira. Em tabela grande, é o suspeito número um.
- **`Index Scan`:** foi direto pelo índice.
- **`Sort`:** ordenou na hora. O índice certo elimina esse passo.

## 2. Índices

> [!analogia] O índice do livro
>
> Sem ele, você folheia tudo para achar um assunto. Com ele, vai direto à página.

```ts order.entity.ts
import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { OrderItem } from './order-item.entity';

@Entity('orders')
@Index(['customerId', 'createdAt', 'id'])
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'customer_id' })
  customerId: number;

  // Precisão 3: milissegundos, a mesma do Date do JavaScript
  @Column({ name: 'created_at', type: 'timestamptz', precision: 3 })
  createdAt: Date;

  @Column()
  total: number;

  @Column({ type: 'text' })
  notes: string;

  @OneToMany(() => OrderItem, (item) => item.order)
  items: OrderItem[];
}
```

Em índice com várias colunas, **a ordem importa**: primeiro as que você compara com `=`, depois a da ordenação.

> [!sim] Crie índice em
>
> - Colunas de `WHERE` e `JOIN` usadas com frequência.
> - Chaves estrangeiras. O PostgreSQL **não** cria sozinho.

> [!nao] Evite índice em
>
> - Tudo, “por garantia”. Cada um deixa a escrita mais lenta.
> - Tabelas pequenas, em que ler tudo já é rápido.

Alguns filtros não aproveitam o índice comum:

- **`LOWER(email) = 'ana@x.com'`:** a função esconde a coluna. Crie o índice sobre `LOWER(email)`.
- **`name LIKE '%silva%'`:** começa com curinga. Use busca textual ou a extensão `pg_trgm`.

## 3. Projeções — só as colunas necessárias

```ts
// Traz tudo, inclusive o texto longo de notes
await this.orders.find({ where: { customerId } });

// Traz o que a tela mostra
await this.orders.find({
  where: { customerId },
  select: { id: true, total: true, createdAt: true },
});
```

O ganho é maior com colunas grandes, como textos e JSON. E o que não é lido não vaza na resposta.

## 4. N+1 — a consulta que se multiplica

Você busca 50 pedidos e, dentro de um loop, os itens de cada um. São 1 + 50 consultas.

```animacao
consulta-n-mais-um
```

```ts lento.ts
const orders = await this.orders.find({ take: 50 });

for (const order of orders) {
  // Uma consulta por pedido
  order.items = await this.items.findBy({ order: { id: order.id } });
}
```

```ts rapido.ts
const orders = await this.orders.find({
  take: 50,
  relations: { items: true },
});
```

Com `relations`, são duas consultas, não importa quantos pedidos venham.

Em desenvolvimento, com 3 pedidos no banco, você nem percebe. Ligue `logging: true` e conte as consultas de uma requisição.

## 5. Paginação eficiente

Com offset, `skip: 100000` faz o banco ler 100 mil linhas e jogar fora. Com cursor, ele continua do último item:

```ts orders.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './order.entity';

@Injectable()
export class OrdersService {
  constructor(@InjectRepository(Order) private readonly orders: Repository<Order>) {}

  async findPage(customerId: number, after?: { createdAt: Date; id: number }) {
    const size = 20;
    const query = this.orders
      .createQueryBuilder('o')
      .select(['o.id', 'o.total', 'o.createdAt'])
      .where('o.customerId = :customerId', { customerId })
      .orderBy('o.createdAt', 'DESC')
      .addOrderBy('o.id', 'DESC')
      .limit(size + 1); // um a mais, para saber se há próxima página

    if (after) {
      query.andWhere('(o.createdAt, o.id) < (:createdAt, :id)', after);
    }

    const rows = await query.getMany();
    return { data: rows.slice(0, size), hasMore: rows.length > size };
  }
}
```

O índice `(customerId, createdAt, id)` atende o filtro, a ordem e o cursor de uma vez.

> [!atencao] A pegadinha da data
>
> O `Date` do JavaScript guarda milissegundos, e o `timestamptz` do PostgreSQL, microssegundos. Sem `precision: 3` na coluna, o cursor fica arredondado, e itens são pulados.

A comparação entre offset e cursor está em [Pagination](/conceitos/paginacao-ordenacao-e-filtros-no-nestjs).

## Erros comuns

### 1. Otimizar no palpite

Meça, mude uma coisa e meça de novo.

### 2. Testar com 10 linhas

Com tabela pequena, tudo é rápido e o banco nem usa o índice. Teste com volume parecido com o real.

### 3. Colocar cache em cima de consulta ruim

Esconde o problema até o cache expirar.

### 4. Contar tudo a cada página

O total exige percorrer todas as linhas do filtro. Muitas vezes, “há mais itens?” já basta.
