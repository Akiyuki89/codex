## Além do banco em memória

O verdadeiro poder do Redis não está apenas em sua performance como banco de dados em memória, mas em sua capacidade de se integrar perfeitamente com o ecossistema de desenvolvimento de software.

Essas integrações transformam o Redis de uma ferramenta isolada em um componente central para caching, gerenciamento de filas, armazenamento de sessões e muito mais. Vamos explorar as mais importantes.

## O que é um cliente do Redis

Para que uma aplicação possa se comunicar com o servidor Redis, ela precisa de um **cliente**, também chamado de **driver**.

> [!definicao]
>
> Um **cliente** é uma biblioteca que implementa o protocolo do Redis, o RESP (REdis Serialization Protocol). Ele permite executar comandos como `SET`, `GET` e `PUBLISH` de forma idiomática na sua linguagem de programação.

```fluxo
Aplicação
Cliente (driver)
Servidor Redis
```

## Clientes por linguagem

- **Node.js:** [`redis` e `ioredis`](/conceitos/redis-com-nodejs).
- **Python:** [`redis-py`](/conceitos/redis-com-python).
- **Java:** [`Lettuce` e `Redisson`](/conceitos/redis-com-java).
- **NestJS:** [`@nestjs-modules/ioredis`](/conceitos/redis-com-nestjs).
