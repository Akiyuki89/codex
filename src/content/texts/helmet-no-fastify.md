> [!definicao]
>
> O **@fastify/helmet** acrescenta às respostas um grupo de **cabeçalhos de segurança**. Eles não protegem o servidor diretamente. São **instruções ao navegador**: não rode script de fora, não mostre esta página dentro de outra, use só HTTPS.

> [!analogia] A etiqueta "frágil"
>
> A caixa vai com adesivos: **frágil**, este lado para cima, não molhar. O adesivo não segura a caixa. Quem lê e obedece é o carregador. Os navegadores são bons carregadores: seguem as etiquetas à risca. Já um programa que não seja navegador ignora todas.

```animacao
etiqueta-fragil-fastify
```

## Uma linha

```bash
npm install @fastify/helmet
```

```ts servidor.ts
import helmet from '@fastify/helmet'
import Fastify from 'fastify'

const app = Fastify()
app.register(helmet)

app.get('/', async (_request, reply) => reply.type('text/html').send('<h1>Padaria</h1>'))

await app.listen({ port: 3000 })
```

```bash
curl -i http://localhost:3000
```

```http
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
```

| Cabeçalho | O que diz ao navegador |
| --- | --- |
| `content-security-policy` | De onde a página pode carregar cada coisa |
| `strict-transport-security` | Nos próximos 365 dias, venha só por HTTPS |
| `x-frame-options` | Só o meu site pode me mostrar dentro de um quadro |
| `x-content-type-options` | Não adivinhe o tipo do arquivo |
| `referrer-policy` | Não conte aos outros sites de onde a pessoa veio |

O `x-xss-protection: 0` parece um erro e não é. Ele **desliga** um filtro antigo dos navegadores que criava mais problemas do que resolvia.

## A CSP, a que mais protege e mais quebra

A [Content Security Policy](/conceitos/content-security-policy) é uma lista de origens permitidas. O padrão do Helmet é rígido: scripts, só do próprio site, e nenhum escrito dentro do HTML. Se um invasor conseguir enfiar um `<script>` na sua página, o navegador se recusa a rodá-lo.

O efeito colateral: o mapa do Google, a fonte de outro site e o seu próprio script embutido também param. O console do navegador mostra um erro que cita a *Content Security Policy*. Libere o que você usa, uma origem por vez:

```ts csp.ts
import helmet from '@fastify/helmet'
import Fastify from 'fastify'

const app = Fastify()
app.register(helmet, {
  contentSecurityPolicy: {
    directives: {
      imgSrc: ["'self'", 'data:', 'https://imagens.padaria.test'],
      scriptSrc: ["'self'", 'https://mapas.padaria.test'],
    },
  },
})
app.get('/', async () => 'ok')

const { headers } = await app.inject('/')
console.log(String(headers['content-security-policy']).split(';').join('\n'))
```

```bash
node csp.ts
```

```text
img-src 'self' data: https://imagens.padaria.test
script-src 'self' https://mapas.padaria.test
script-src-attr 'none'
```

As outras regras continuam no padrão. Não ceda à tentação do `'unsafe-inline'` em `scriptSrc`: ele libera justamente o que a CSP existe para barrar. Para um script embutido, ligue `enableCSPNonces: true` e use o número sorteado de `reply.cspNonce.script`.

> [!nao] Ligar CSP num site pronto
>
> Comece com `reportOnly: true` dentro de `contentSecurityPolicy`. O navegador só **avisa** o que bloquearia, sem bloquear. Corrija os avisos e só então ligue de verdade.

## Por rota

```ts
app.get('/widget', {
  helmet: {
    frameguard: false,
    contentSecurityPolicy: { directives: { frameAncestors: ['https://parceiro.test'] } },
  },
}, mostrarWidget)
```

A opção `helmet` da rota ajusta só ali, e `helmet: false` desliga. Este é o caso de uma página feita para aparecer dentro do site de um parceiro. Note que são **duas** travas: o `x-frame-options` e o `frame-ancestors` da CSP.

> [!sim] Numa API só de JSON
>
> Muitos desses cabeçalhos falam de páginas, e uma resposta JSON não é página. Ligar o Helmet mesmo assim custa pouco, e o `nosniff` e o HSTS continuam valendo.

> [!atencao] Um lugar só
>
> Se o [proxy reverso](/conceitos/proxy-reverso-no-fastify) já acrescenta esses cabeçalhos, escolha um dos dois. Com ambos, saem repetidos e às vezes diferentes. E o HSTS é um compromisso: depois que o navegador o recebe, ele recusa HTTP pelo prazo inteiro, mesmo que você desista.
