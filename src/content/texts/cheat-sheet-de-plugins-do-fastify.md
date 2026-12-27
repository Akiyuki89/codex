> [!definicao]
>
> O Fastify traz pouco de fábrica, e o resto vem em **plugins**. Os que começam com `@fastify/` são mantidos pelo próprio time. Esta página diz **qual** usar para cada coisa.

## Entrada e saída

| Preciso de | Plugin | Versão |
| --- | --- | --- |
| [Formulário HTML](/conceitos/corpo-da-requisicao-no-fastify) | `@fastify/formbody` | 9.0 |
| [Receber arquivos](/conceitos/upload-no-fastify) | `@fastify/multipart` | 10.1 |
| [Entregar arquivos](/conceitos/arquivos-e-paginas-no-fastify) | `@fastify/static` | 11.0 |
| [Montar HTML](/conceitos/arquivos-e-paginas-no-fastify) | `@fastify/view` | 12.0 |
| [Comprimir](/conceitos/cache-e-compressao-no-fastify) | `@fastify/compress` | 9.4 |
| [Responder 304](/conceitos/cache-e-compressao-no-fastify) | `@fastify/etag` | 6.2 |

## Segurança e identidade

| Preciso de | Plugin | Versão |
| --- | --- | --- |
| [Cookies](/conceitos/cookies-e-sessoes-no-fastify) | `@fastify/cookie` | 11.1 |
| [Sessão no servidor](/conceitos/cookies-e-sessoes-no-fastify) | `@fastify/session` | 11.2 |
| [JWT](/conceitos/jwt-no-fastify) | `@fastify/jwt` | 10.2 |
| [Combinar autenticações](/conceitos/fastify-auth) | `@fastify/auth` | 5.1 |
| [Cabeçalhos de segurança](/conceitos/helmet-no-fastify) | `@fastify/helmet` | 13.2 |
| [Outro site ler a API](/conceitos/cors-no-fastify) | `@fastify/cors` | 11.4 |
| [Limitar pedidos](/conceitos/limite-de-requisicoes-no-fastify) | `@fastify/rate-limit` | 11.3 |
| [CSRF](/conceitos/csrf-no-fastify) | `@fastify/csrf-protection` | 8.0 |

## Organização e dados

| Preciso de | Plugin | Versão |
| --- | --- | --- |
| [Vazar o contexto](/conceitos/fastify-plugin) | `fastify-plugin` | 6.0 |
| [Carregar pastas](/conceitos/autoload-no-fastify) | `@fastify/autoload` | 6.6 |
| [Conferir o ambiente](/conceitos/configuracao-no-fastify) | `@fastify/env` | 7.0 |
| [Atalhos de erro](/conceitos/erros-no-fastify) | `@fastify/sensible` | 6.0 |
| [Erros próprios](/conceitos/formato-de-erro-no-fastify) | `@fastify/error` | 5.0 |
| [PostgreSQL](/conceitos/postgresql-no-fastify) | `@fastify/postgres` | 6.1 |
| [Dados do pedido em toda parte](/conceitos/logs-em-producao-no-fastify) | `@fastify/request-context` | 7.0 |
| [Tipos com TypeBox](/conceitos/typebox-no-fastify) | `@fastify/type-provider-typebox` | 6.3 |
| [Tipos com Zod](/conceitos/zod-no-fastify) | `@fastify/type-provider-zod` | 1.0 |

Há ainda `@fastify/mysql`, `@fastify/mongodb` e `@fastify/redis`, que seguem o mesmo jeito do PostgreSQL.

## Tempo real, operação e migração

| Preciso de | Plugin | Versão |
| --- | --- | --- |
| [WebSocket](/conceitos/websocket-no-fastify) | `@fastify/websocket` | 11.3 |
| [Eventos do servidor](/conceitos/sse-no-fastify) | `@fastify/sse` | 0.7 |
| [Documentação](/conceitos/openapi-no-fastify) | `@fastify/swagger` e `@fastify/swagger-ui` | 9.10 e 6.1 |
| [Freio de sobrecarga](/conceitos/health-check-no-fastify) | `@fastify/under-pressure` | 9.2 |
| [Repassar pedidos](/conceitos/proxy-reverso-no-fastify) | `@fastify/http-proxy` | 11.7 |
| [AWS Lambda](/conceitos/fastify-serverless) | `@fastify/aws-lambda` | 6.4 |
| [App Express antigo](/conceitos/migrar-do-express-para-fastify) | `@fastify/express` | 4.0 |
| [Middleware solto](/conceitos/migrar-do-express-para-fastify) | `@fastify/middie` | 9.4 |

O número do plugin **não acompanha** o do Fastify. O `@fastify/sse` ainda está antes da 1.0: a forma de usar pode mudar.

## A ordem de registrar

**Uma ordem que funciona**

```fluxo
Configuração
Segurança: helmet, cors, limite de pedidos
Compressão e etag
Cookies, sessão ou JWT
Banco
Documentação: swagger e swagger-ui
As suas rotas
```

| Plugin | Cuidado |
| --- | --- |
| `rate-limit`, `swagger`, `websocket` | Com `await` e antes das rotas |
| `compress` | Antes do `static` |
| `cookie` | Antes de `session` e `csrf-protection` |

## Conferir a versão

```bash
npm view @fastify/jwt version
```

```text
10.2.10
```

O README de cada plugin tem uma tabela *Compatibility*. Se a versão não servir, o Fastify avisa na partida com `FST_ERR_PLUGIN_VERSION_MISMATCH`.

> [!nao] Nem tudo com fastify no nome é oficial
>
> O registro tem centenas de pacotes `fastify-alguma-coisa`, de qualidade variada. Olhe a data da última versão, os problemas abertos e se ele declara apoio ao Fastify 5.

> [!atencao] Talvez não precise de plugin
>
> Um cabeçalho a mais é um [hook](/conceitos/hooks-de-resposta-no-fastify) de três linhas. Plugin compensa quando há detalhe difícil de acertar, como sessão, CORS e upload.
