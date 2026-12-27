> [!definicao]
>
> A continuação da [cola de Express](/conceitos/cheat-sheet-de-express): **o que instalar, em que ordem ligar e o que conferir** antes de atender gente de verdade.

## Que pacote usar

| Preciso de | Use | Artigo |
| --- | --- | --- |
| Validar | `zod` | [Validação](/conceitos/validacao-no-express) |
| Cabeçalhos seguros | `helmet` | [Helmet](/conceitos/helmet-no-express) |
| Liberar outro site | `cors` | [CORS](/conceitos/cors-no-express) |
| Limitar pedidos | `express-rate-limit` | [Limite](/conceitos/limite-de-requisicoes-no-express) |
| Sessão | `express-session` com `connect-pg-simple` ou `connect-redis` | [Sessões](/conceitos/sessoes-no-express) |
| Senha | `argon2` do `node:crypto` | [Senhas](/conceitos/senhas-no-express) |
| Token | `jose` | [JWT](/conceitos/jwt-no-express) |
| Banco | `pg`, ou `drizzle-orm` por cima | [PostgreSQL](/conceitos/postgresql-no-express) |
| Receber arquivos | `multer` | [Upload](/conceitos/upload-com-multer) |
| Log | `pino` e `pino-http` | [Logs](/conceitos/logs-no-express) |
| Métricas | `@prometheus-io/client` | [Métricas](/conceitos/metricas-no-express) |
| Conversa ao vivo | `ws` | [WebSocket](/conceitos/websocket-no-express) |
| Testar | `node:test` e `supertest` | [Testes](/conceitos/testes-no-express) |

**Evite**: `csurf` (arquivado), `prom-client` (mudou de nome), `body-parser` à parte (já vem no Express) e `express-async-errors` (o Express 5 não precisa).

## A ordem

**De cima para baixo**

```fluxo
Rotas de saúde: /vivo e /pronto
Log, com o ID do pedido
Helmet, CORS e limite de requisições
Leitores do corpo e sessão
Proteção CSRF e rotas públicas
Exigir login
Rotas protegidas
404 e tratador de erros
```

Um webhook que precisa dos **bytes crus** vem antes do `express.json()`.

## O essencial em código

```ts app.ts
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'

export function criarApp() {
  const app = express()
  app.set('trust proxy', 1) // o número real de proxies

  app.get('/vivo', (req, res) => void res.sendStatus(200))

  app.use(helmet())
  app.use(rateLimit({ windowMs: 60_000, limit: 100, legacyHeaders: false }))
  app.use(express.json({ limit: '100kb' }))
  return app
}
```

```ts server.ts
import { criarApp } from './app.ts'

const servidor = criarApp().listen(Number(process.env.PORT ?? 3000))

process.once('SIGTERM', () => {
  setTimeout(() => process.exit(1), 10_000).unref()
  servidor.close(() => process.exit(0)) // feche o banco aqui
})
```

## Lista de segurança

**O que chega**

- [ ] Todo corpo, parâmetro e query passa por um esquema
- [ ] SQL só com [parâmetros](/conceitos/injecoes-no-express)
- [ ] Limite de tamanho no corpo e nos arquivos
- [ ] Caminhos de arquivo com `root`, redirecionamentos por lista

**Quem é, e o que pode**

- [ ] Senhas com Argon2id, limite no login, mesma mensagem para os dois erros
- [ ] Cookies com `httpOnly`, `secure` e `sameSite`
- [ ] A sessão troca de identificador no login
- [ ] Cada rota confere o [dono](/conceitos/autorizacao-no-express), e não só o login
- [ ] [CSRF](/conceitos/csrf-no-express) coberto, se há cookie

**O que sai**

- [ ] Campos escolhidos à mão, sem devolver a linha inteira do banco
- [ ] Erro 500 sem detalhe para o cliente
- [ ] Respostas pessoais com `private` ou `no-store`
- [ ] Senhas e tokens fora do log

**Em volta**

- [ ] `NODE_ENV=production`, e segredos só no ambiente
- [ ] `trust proxy` igual ao caminho real
- [ ] Porta do Express fechada para a internet
- [ ] `npm audit` e atualizações em dia

## Comandos do dia a dia

| Quero | Comando |
| --- | --- |
| Ver o que o Express faz | `DEBUG=express:*,router:* node src/server.ts` |
| Abrir o depurador | `node --inspect src/server.ts` |
| Procurar falhas conhecidas | `npm audit` |
| Ver o que está velho | `npm outdated` |
| Descobrir quem usa a porta | `lsof -i :3000` |

> [!atencao] A lista oficial
>
> O site do Express mantém uma página de boas práticas de **segurança** e outra de **desempenho**. Leia as duas uma vez por ano: elas mudam junto com os ataques.
