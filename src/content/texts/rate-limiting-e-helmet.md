## Rate limiting

> [!definicao]
>
> **Rate limiting** limita quantas requisições um cliente pode fazer em um período. Protege contra força bruta no login, robôs que copiam o site e abuso de rotas caras.

### Os algoritmos

- **Fixed window:** conta por janela fixa, como “100 por minuto”. Simples, mas permite uma rajada na virada: 100 no fim de um minuto e 100 no começo do outro.
- **Sliding window:** a janela desliza com o tempo e suaviza essa rajada.
- **Token bucket:** um balde enche de fichas aos poucos, e cada requisição gasta uma. Permite rajadas controladas. Muito usado em APIs.
- **Leaky bucket:** atende em ritmo constante, como um balde furado. Bom para proteger quem está atrás.

### Na prática

```js Express
import { rateLimit } from "express-rate-limit";

app.set("trust proxy", 1); // há 1 proxy na frente

app.use(
  rateLimit({
    windowMs: 60_000,
    limit: 100, // 100 requisições por minuto, por IP
    standardHeaders: "draft-8", // informa o limite ao cliente
    legacyHeaders: false,
  }),
);

// O login merece um limite bem mais rígido
app.use("/login", rateLimit({ windowMs: 15 * 60_000, limit: 10 }));
```

```ts NestJS
import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 100 }], // ttl em milissegundos
    }),
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
```

Quem passa do limite recebe **429 Too Many Requests**, com o cabeçalho `Retry-After` dizendo quando tentar de novo.

---

> [!nao] Contar em memória não funciona com várias instâncias
>
> Cada processo tem a própria contagem. Com 8 workers, o limite real chega a 8 vezes o configurado. Use um **armazenamento comum**, em geral o Redis, com `rate-limit-redis`. Para cenários mais exigentes, há o `rate-limiter-flexible`.

> [!atencao] O IP certo atrás do proxy
>
> Sem o `trust proxy`, todas as requisições parecem vir do IP do balanceador e dividem o mesmo limite. Informe **quantos** proxies existem. Com `true`, a aplicação acredita em qualquer `X-Forwarded-For`, e o atacante inventa um IP novo a cada tentativa.

O limite na aplicação é a **última** linha. Um WAF ou uma CDN na borda, como Cloudflare ou AWS WAF, absorve o grande volume antes que ele chegue ao Node.

## Helmet

> [!definicao]
>
> O **Helmet** configura cabeçalhos HTTP de segurança, que o **navegador** respeita. Não é um antivírus: é higiene.

```js
import helmet from "helmet";

app.use(helmet()); // antes das rotas
```

Os cabeçalhos que mais importam:

- **`Content-Security-Policy`:** de onde scripts, estilos e imagens podem vir. É o mais forte contra XSS.
- **`Strict-Transport-Security`:** o navegador só acessa o domínio por HTTPS.
- **`X-Content-Type-Options: nosniff`:** impede o navegador de adivinhar o tipo do conteúdo.
- **`X-Frame-Options` e `frame-ancestors`:** impedem que outro site coloque o seu dentro de um iframe, o que evita o **clickjacking**.
- **`Referrer-Policy`:** controla quanto da URL é informado a outros sites.

O Helmet também **remove** o `X-Powered-By`, que anuncia o uso do Express, e desliga o `X-XSS-Protection`: esse filtro antigo chegou a criar falhas, e os navegadores o abandonaram.

### Ajustando a CSP

É o único cabeçalho que costuma pedir ajuste. Comece medindo, sem bloquear nada:

```js
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        scriptSrc: ["'self'", "https://cdn.exemplo.com"],
        imgSrc: ["'self'", "data:", "https://imagens.exemplo.com"],
      },
      reportOnly: true, // só avisa; troque para false depois de conferir
    },
  }),
);
```

> [!nao] Evite o 'unsafe-inline' em scripts
>
> Ele libera justamente o tipo de script que o XSS injeta. Se precisar de um script na página, use um **nonce**.

---

## Juntando tudo — defesa em profundidade

Nenhuma camada basta sozinha. O valor está na soma.

```js
app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({ origin: ["https://app.exemplo.com"], credentials: true }));
app.use(limiteGeral); // com Redis
app.use(express.json({ limit: "100kb" }));
```

| Ameaça | Camada que segura |
| --- | --- |
| Injection | Validação da entrada e consultas parametrizadas |
| XSS | Escape na exibição e CSP |
| CSRF | `SameSite`, verificação de origem e token |
| Abuso e força bruta | Rate limiting com Redis e WAF na borda |
| Roubo de sessão | Cookies `HttpOnly` e `Secure`, com HTTPS |

> [!atencao] CORS não é proteção contra ataques
>
> Ele controla quais sites podem **ler** as respostas pelo navegador. Não impede que a requisição chegue ao servidor, nem afeta quem chama por fora do navegador.

Os ataques em detalhe estão em [Proteção contra ataques](/conceitos/protecao-contra-ataques).
