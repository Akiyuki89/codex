> [!definicao]
>
> A integração tem **duas metades**. A tela pede um **vale** (*token*) e o envia junto com o formulário. O servidor pergunta à Cloudflare, no endereço **siteverify**, se aquele vale é verdadeiro. **As duas são obrigatórias.**

> [!analogia] O ingresso do cinema
>
> A bilheteria entrega um ingresso com **código de barras**. Na porta da sala, o lanterninha **lê o código** e o sistema responde: válido, vencido ou já usado. Um papel parecido impresso em casa não abre a porta.

```animacao
lanterninha-do-cinema-cloudflare
```

## Metade 1: a tela

```html formulario.html
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>

<form action="/cadastro" method="POST">
  <label>E-mail <input name="email" type="email" required></label>
  <div class="cf-turnstile" data-sitekey="1x00000000000000000000AA"></div>
  <button>Cadastrar</button>
</form>
```

O script procura a `div` e desenha o quadrinho. Quando o teste termina, ele cria um campo escondido chamado **`cf-turnstile-response`**, que vai com os outros campos. Carregue o `api.js` sempre desse endereço, sem copiar para o seu site.

## As chaves de teste

A `sitekey` do exemplo é uma chave **pública de teste**, publicada na documentação e conferida em dezembro de 2026. Ela funciona em `localhost`:

| Chave da tela | Comportamento |
| --- | --- |
| `1x00000000000000000000AA` | Sempre passa |
| `2x00000000000000000000AB` | Sempre falha |
| `3x00000000000000000000FF` | Obriga a clicar |

| Chave do servidor | Resposta |
| --- | --- |
| `1x0000000000000000000000000000000AA` | Sempre válido |
| `2x0000000000000000000000000000000AA` | Sempre inválido |
| `3x0000000000000000000000000000000AA` | "Token já usado" |

## Metade 2: o servidor

```js conferir.mjs
const ENDERECO = process.env.SITEVERIFY ?? "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function conferir(token, ip) {
  if (!token || token.length > 2048) return { ok: false, motivo: "sem token" };
  try {
    const r = await fetch(ENDERECO, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret: process.env.TURNSTILE_SECRET, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(5000),
    });
    const dados = await r.json();
    if (dados.success) return { ok: true };
    return { ok: false, motivo: (dados["error-codes"] ?? []).join(", ") };
  } catch {
    return { ok: false, motivo: "não consegui falar com a Cloudflare" };
  }
}
```

A chave secreta vem de uma **variável de ambiente**, nunca escrita no código.

## Vendo funcionar sem internet

Para não depender da rede, o exemplo usa um **servidor local que imita** o siteverify: cada vale serve uma vez, e os nomes dos erros são os da documentação.

```js imitacao.mjs
import http from "node:http";
const validos = new Set(["vale-da-ana"]);
const usados = new Set();
http.createServer(async (req, res) => {
  let corpo = "";
  for await (const parte of req) corpo += parte;
  const { response } = JSON.parse(corpo);
  let erro;
  if (!validos.has(response)) erro = "invalid-input-response";
  else if (usados.has(response)) erro = "timeout-or-duplicate";
  usados.add(response);
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify(erro ? { success: false, "error-codes": [erro] } : { success: true }));
}).listen(4903, "127.0.0.1");
```

```js usar.mjs
import { conferir } from "./conferir.mjs";
console.log("vale bom:      ", await conferir("vale-da-ana"));
console.log("o mesmo vale:  ", await conferir("vale-da-ana"));
console.log("vale inventado:", await conferir("abc123"));
console.log("sem vale:      ", await conferir(undefined));
```

O resultado:

```text saída
vale bom:       { ok: true }
o mesmo vale:   { ok: false, motivo: 'timeout-or-duplicate' }
vale inventado: { ok: false, motivo: 'invalid-input-response' }
sem vale:       { ok: false, motivo: 'sem token' }
```

## O que fazer com cada erro

| Erro | Causa provável | Atitude |
| --- | --- | --- |
| `timeout-or-duplicate` | Passou de 5 minutos, ou enviou duas vezes | Pedir um vale novo com `turnstile.reset()` |
| `invalid-input-response` | Vale inventado ou cortado | Recusar |
| `invalid-input-secret` | Chave do servidor errada | Conferir a variável de ambiente |
| `missing-input-response` | O campo não chegou | Ver o nome do campo no formulário |

Mostre à pessoa "Não deu para confirmar. Tente de novo." e reinicie o widget. O nome técnico do erro vai para o log.

## Em telas de React, Vue e afins

Nesses casos a página não recarrega, e o formulário aparece depois. Carregue o script com `?render=explicit` e chame `turnstile.render("#lugar", { sitekey, callback })` quando a tela surgir. O `callback` recebe o vale. Ao sair da tela, chame `turnstile.remove()`.

> [!nao] Política de conteúdo
>
> Se o seu site usa [CSP](/conceitos/content-security-policy), libere `https://challenges.cloudflare.com` em `script-src` e em `frame-src`. Sem isso o quadrinho não aparece, e o erro só está no console.

> [!atencao] Uso único com um porém
>
> A documentação avisa que a rede leva alguns segundos para saber que um vale já foi usado. Dois envios **no mesmo instante** podem passar juntos. Se a ação não pode acontecer duas vezes, como uma compra, garanta isso no banco de dados.
