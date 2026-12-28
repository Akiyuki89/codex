> [!definicao]
>
> Por padrão, o navegador não deixa uma página de um site **ler** a resposta de outro. **CORS** é a forma de o servidor dizer: “deste site aqui, pode”. No Adonis, isso fica em `config/cors.ts`.

> [!analogia] A mãe que liga antes
>
> Téo quer brincar na casa do Leo. A mãe **liga** para lá: “o Téo pode ir?”. Se a resposta é sim, ele vai. Se não, ela segura o menino em casa. Quem segura é a **mãe**, o navegador. A casa do Leo, o servidor, só responde.

```animacao
mae-que-liga-antes-adonisjs
```

## Quando você precisa

| Situação | Precisa de CORS? |
| --- | --- |
| Páginas em Edge ou Inertia, no mesmo endereço | Não |
| Front em `app.pousada.com`, API em `api.pousada.com` | Sim |
| Front em `localhost:5173`, API em `localhost:3333` | Sim, a porta conta |
| Aplicativo de celular, script, outro servidor | Não, não há navegador |

Protocolo, domínio e porta formam a **origem**. Mudou um, é outra casa.

## A lista

O kit de API já traz o pacote e lê a lista do `.env`. Escrita por extenso, a configuração é esta:

```ts config/cors.ts
import { defineConfig } from '@adonisjs/cors'

export default defineConfig({
  enabled: true,
  origin: ['https://app.pousada.com'],
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
  headers: true,
  exposeHeaders: [],
  credentials: true,
  maxAge: 90,
})
```

- `credentials: true` permite mandar o cookie. Só ligue se o seu front usa sessão.
- `headers: true` aceita os cabeçalhos que o navegador pedir.
- `exposeHeaders` lista cabeçalhos da **resposta** que o JavaScript do front pode ler.
- `maxAge` é por quantos segundos o navegador lembra da autorização, sem ligar de novo.

## O telefonema

Antes de um `POST` com JSON, de um `DELETE` ou de um pedido com `Authorization`, o navegador manda um **preflight**: um pedido `OPTIONS` perguntando se pode. Dá para imitar:

```bash
for SITE in https://app.pousada.com https://golpe.example; do
  echo "== $SITE"
  curl -i -X OPTIONS http://localhost:3333/api/v1/auth/login \
    -H "origin: $SITE" -H 'access-control-request-method: POST' |
    grep -iE '^HTTP|^access-control'
done
```

```text Para um, sim; para o outro, silêncio
== https://app.pousada.com
HTTP/1.1 204 No Content
access-control-allow-origin: https://app.pousada.com
access-control-allow-credentials: true
access-control-allow-methods: GET,HEAD,POST,PUT,PATCH,DELETE
access-control-allow-headers:
access-control-max-age: 90
== https://golpe.example
HTTP/1.1 204 No Content
```

O segundo site não recebe o `access-control-allow-origin`. É por isso que o navegador para.

## O engano mais comum

```bash
curl -i http://localhost:3333/ -H 'origin: https://golpe.example'
```

```text O servidor respondeu
HTTP/1.1 200 OK
{"hello":"world"}
```

O pedido **chegou**, e a rota **rodou**. O CORS só impede a página de **ler** a resposta. Um programa como o `curl` nem olha para isso. Quem protege a sua API é a [autenticação](/conceitos/autenticacao-no-adonis).

> [!nao] Origem liberada para todos
>
> `origin: true` repete a origem de quem pediu, seja quem for. Junto com `credentials: true`, qualquer site pode agir com o cookie do seu usuário. Em desenvolvimento, serve. Em produção, escreva a lista.

## Não funcionou?

1. Leia o erro no **console do navegador**. Ele diz a origem e o cabeçalho que faltou.
2. Confira se não há barra no fim. `https://app.pousada.com/` não é uma origem.
3. O erro pode ser outro. Um 500 em um pedido também aparece como CORS em algumas telas: olhe o log do servidor.

> [!sim] Evite o assunto
>
> Se der, sirva o front e a API no **mesmo domínio**, com um proxy na frente. Sem outra origem, não há CORS, e o cookie fica mais protegido.

> [!atencao] Uma regra que depende do pedido
>
> `origin` aceita uma função: `(origem, ctx) => boolean`. Serve para ambientes de teste com endereços que mudam. Compare o texto **inteiro**. Um `endsWith('pousada.com')` aceita `outrapousada.com`.
