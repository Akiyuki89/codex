Com ORMs e frameworks, o Redis é usado como uma camada de aceleração ou para lidar com tarefas assíncronas, integrado diretamente às abstrações da ferramenta.

## O problema e a solução

> [!nao] O problema
>
> Acessar o banco de dados relacional (PostgreSQL, MySQL) é uma das operações mais lentas em uma aplicação web. Muitas queries são repetitivas, como buscar o perfil do usuário ou a lista de produtos em alta.

> [!sim] A solução
>
> Armazenar o resultado da query no Redis, que é extremamente rápido, por um curto período (TTL, Time To Live). Antes de executar a query no banco, a aplicação verifica se o resultado já está no cache.

---

- **Cache hit:** o dado está no Redis e é retornado imediatamente, evitando o acesso ao banco.
- **Cache miss:** o dado não está no Redis. A aplicação consulta o banco, salva o resultado no Redis para futuras requisições e o retorna.

## Implementação

### TypeORM

Possui um mecanismo de cache embutido. Você o habilita na configuração do `DataSource` e, em consultas individuais, usa `cache: true` ou informa `id` e `milliseconds`.

Por padrão, os resultados ficam em uma tabela do próprio banco. Para guardá-los no Redis, defina o tipo do cache como `redis` ou `ioredis`.

### Prisma

O ORM não guarda queries no Redis automaticamente. A implementação é manual, mas o padrão é simples:

1. Crie uma chave única para a query, como `users:all:page:1`.
2. Verifique essa chave no Redis antes de chamar `prisma.user.findMany()`.
3. Se for um cache miss, salve o resultado.
