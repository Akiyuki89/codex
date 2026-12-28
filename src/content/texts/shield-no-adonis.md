> [!definicao]
>
> O **Shield** é o pacote de proteção de páginas do Adonis. Ele acrescenta **cabeçalhos** que ligam defesas do navegador e confere um código secreto em cada formulário. Já vem no kit de páginas.

> [!analogia] O equipamento da bicicleta
>
> O capacete não freia. A luz não protege a cabeça. A buzina não segura a roda. Cada item serve para **um** acidente, e você sai com todos. O Shield é isso: cinco itens, cinco acidentes diferentes.

```animacao
equipamento-da-bicicleta-adonisjs
```

## Os cinco itens

| Item | O golpe que ele evita | No kit |
| --- | --- | --- |
| `csrf` | Outro site envia um formulário como se fosse você | Ligado |
| `csp` | Um script intruso roda na sua página | Desligado: você escreve a regra |
| `xFrame` | Seu site aberto dentro de outro, com botões escondidos | Ligado |
| `hsts` | A pessoa entra por `http`, sem o cadeado | Ligado |
| `contentTypeSniffing` | O navegador adivinha o tipo e executa uma “foto” | Ligado |

```bash
curl -I http://localhost:3333/login
```

```text Os cabeçalhos que ele pôs
x-frame-options: DENY
strict-transport-security: max-age=15552000
x-content-type-options: nosniff
```

O `strict-transport-security` só vale quando a página chega por https. No seu computador, o navegador o ignora.

## CSRF, com calma

Bia está logada na pousada. Em outra aba, ela abre um site malicioso, que tem um formulário escondido apontando para a pousada. O navegador manda o pedido e, em alguns casos, **o cookie dela vai junto**. O servidor acha que foi a Bia.

A defesa: cada formulário seu leva um código. O site malicioso não consegue ler o código, então não consegue enviar.

```html resources/views/pages/recado.edge
<form method="POST" action="/recados">
  {{ csrfField() }}
  <input name="texto">
  <button>Enviar</button>
</form>
```

```ts start/routes.ts
router.on('/recado').render('pages/recado')
router.post('/recados', ({ request }) => ({ recebido: request.input('texto') }))
```

```bash
curl -b pote.txt http://localhost:3333/recados -d texto=oi -d "_csrf=$CODIGO"
curl -b pote.txt http://localhost:3333/recados -d texto=oi \
  -o /dev/null -w '%{http_code} %{redirect_url}\n'
```

```text Com o código, e sem o código
{"recebido":"oi"}
302 http://localhost:3333/
```

Sem o código, a rota nem roda. O navegador volta à página anterior, com o aviso em `flashMessages.get('error')`.

Usa `fetch`? Ponha `{{ csrfMeta() }}` no `<head>` e mande o valor no cabeçalho `x-csrf-token`. Se ele faltar, a resposta também é um redirecionamento, e não um JSON com o erro. No [Inertia](/conceitos/inertia-no-adonis), a opção `enableXsrfCookie`, já ligada naquele kit, resolve sozinha.

> [!nao] Desligar o CSRF porque deu erro
>
> O erro costuma ser um `csrfField()` esquecido ou a sessão vencida. Só libere rotas que recebem avisos de outros sistemas, em `exceptRoutes`, e confira a assinatura deles.

## CSP: quem pode rodar script

```ts config/shield.ts
import { defineConfig } from '@adonisjs/shield'

export default defineConfig({
  csp: {
    enabled: true,
    directives: {
      defaultSrc: [`'self'`],
      scriptSrc: [`'self'`, '@nonce'],
    },
    reportOnly: true,
  },
  csrf: {
    enabled: true,
    exceptRoutes: [],
    enableXsrfCookie: false,
    methods: ['POST', 'PUT', 'PATCH', 'DELETE'],
  },
  xFrame: { enabled: true, action: 'DENY' },
  hsts: { enabled: true, maxAge: '180 days' },
  contentTypeSniffing: { enabled: true },
})
```

```bash
curl -I http://localhost:3333/recado
```

```text A regra que chega ao navegador
Content-Security-Policy-Report-Only: default-src 'self';script-src 'self' 'nonce-…'
```

A regra diz: só carregue o que vem do **meu** endereço. Um script escrito na própria página precisa do `nonce`, um código sorteado a cada pedido: `<script nonce="{{ cspNonce }}">`.

Com `reportOnly: true`, o navegador só **avisa** no console. Comece assim, corrija o que aparecer e depois mude para `false`.

## E na API?

O CSRF depende do cookie que vai sozinho. Se a sua API só aceita [token](/conceitos/tokens-de-acesso-no-adonis) no cabeçalho, o golpe não existe. O kit de API traz o Shield com o CSRF desligado. Se o navegador usa a API com **sessão**, ligue.

> [!sim] Ligado desde o primeiro dia
>
> Escrever a CSP em um site pequeno leva minutos. Em um site de três anos, vira projeto.

> [!atencao] Shield não substitui o escape
>
> A primeira defesa contra script intruso é o `{{ }}` do [Edge](/conceitos/edge-no-adonis), que neutraliza o texto do usuário. A CSP é a segunda, para o dia em que alguém usar `{{{ }}}` onde não devia.
