> [!definicao]
>
> No REST, a CDN guarda a resposta de cada endereço. No GraphQL tudo é `POST /graphql`, então o cache precisa de **outros lugares**.

> [!analogia] Onde fica o café
>
> Na **xícara** (só agora, só seu), na **garrafa** da sala, na **cafeteria** da esquina. Quanto mais perto, mais rápido. Quanto mais compartilhado, mais cuidado com **de quem** é.

## Os quatro lugares

| Onde | Dura | Serve para |
| --- | --- | --- |
| [**DataLoader**](/conceitos/dataloader) | Uma requisição | Não buscar o mesmo id duas vezes |
| **Servidor** (Redis) | O prazo que você der | Buscas caras, com dados iguais para todos |
| **CDN** | Segundos ou minutos | Consultas públicas por GET |
| **Cliente** | A sessão | Voltar para uma tela sem esperar |

O [Apollo Client](/conceitos/apollo-client) guarda cada objeto por `__typename` + `id`. Por isso, **peça sempre o `id`**: sem ele, o cliente não sabe que dois livros são o mesmo.

## Cache HTTP com o Apollo Server

```graphql
enum CacheControlScope {
  PUBLIC
  PRIVATE
}

directive @cacheControl(
  maxAge: Int
  scope: CacheControlScope!
  inheritMaxAge: Boolean
) on FIELD_DEFINITION | OBJECT | INTERFACE | UNION

type Livro @cacheControl(maxAge: 300, scope: PUBLIC) {
  id: ID!
  titulo: String!
}

type Query {
  livro(id: ID!): Livro
  novidades: [Livro!]! @cacheControl(maxAge: 60, scope: PUBLIC)
}
```

O servidor calcula o cabeçalho pela **parte mais exigente**. No teste:

| Consulta | `Cache-Control` |
| --- | --- |
| Um campo de 60 s e um tipo de 300 s | `max-age=60, public` |
| Um deles é `PRIVATE` | `max-age=60, private` |
| Um deles não tem prazo | `no-store` |

Para a CDN aproveitar, a consulta precisa ir por **GET**, com um endereço curto. É o que as [consultas registradas](/conceitos/persisted-queries) fazem.

## Quando o dado muda

- **Prazo curto** resolve a maioria.
- **Apagar por evento**: `LivroAlterado` remove a chave `livro:42` do Redis.
- **Depois de uma mutation**, limpe também o loader: `loaders.livroPorId.clear(id)`.

> [!nao] PUBLIC por engano
>
> Marcar `meusPedidos` como `PUBLIC` faz a CDN mostrar os pedidos **de uma pessoa para outra**. No Apollo Server 6, o `scope` é obrigatório justamente para você ter de pensar nisso.
