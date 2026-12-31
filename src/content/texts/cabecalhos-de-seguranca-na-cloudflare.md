> [!definicao]
>
> **Cabeçalhos de segurança** são linhas da resposta que dizem ao navegador **o que ele não deve permitir**: abrir a página dentro de outra, adivinhar o tipo de um arquivo, voltar a usar `http`. Na Cloudflare, você os acrescenta **na borda**, para o site inteiro.

> [!analogia] As instruções da caixa
>
> A geladeira chega com adesivos: **este lado para cima**, **não empilhar**, **frágil**. O entregador não conhece o produto, mas segue o que está escrito. Sem adesivo, ele faz do jeito dele.

```animacao
adesivos-da-caixa-cloudflare
```

## Os que valem a pena

| Cabeçalho | Diz ao navegador |
| --- | --- |
| `Strict-Transport-Security` | Use sempre HTTPS neste site |
| `X-Content-Type-Options: nosniff` | Não adivinhe o tipo do arquivo |
| `Content-Security-Policy` | Carregue recursos só destas origens |
| `frame-ancestors 'self'` (dentro do CSP) | Não deixe outro site me pôr numa moldura |
| `Referrer-Policy` | Não conte o endereço completo ao sair daqui |
| `Permissions-Policy` | Esta página não usa câmera nem localização |

A explicação de cada um está em [cabeçalhos de segurança](/conceitos/cabecalhos-de-seguranca).

## O botão pronto

Em **Rules > Settings**, entre as transformações prontas, há **Add security headers**. Em dezembro de 2026, ele põe:

| Cabeçalho | Ainda serve? |
| --- | --- |
| `x-content-type-options: nosniff` | Sim |
| `x-frame-options: SAMEORIGIN` | Sim, para navegador antigo |
| `referrer-policy: same-origin` | Sim |
| `x-xss-protection: 1; mode=block` | Não: os navegadores atuais ignoram |
| `expect-ct: max-age=86400, enforce` | Não: foi aposentado |

É um bom começo com um clique. Faltam **HSTS**, **CSP** e **Permissions-Policy**. E `SAMEORIGIN` impede que um parceiro mostre a sua página numa moldura.

## O seu conjunto

Com uma regra de **Response Header Transform**, você define os valores. Este servidor local **imita** a borda acrescentando os cabeçalhos, para você conferir o resultado:

```js borda.mjs
import http from "node:http";
const seguranca = {
  "strict-transport-security": "max-age=15552000",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "content-security-policy": "default-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self'",
};
http.createServer((req, res) => {
  res.setHeader("content-type", "text/html; charset=utf-8");
  for (const [nome, valor] of Object.entries(seguranca)) res.setHeader(nome, valor);
  res.end("<h1>Loja</h1>");
}).listen(4904, "127.0.0.1");
```

```text o que chega ao navegador
strict-transport-security: max-age=15552000
x-content-type-options: nosniff
referrer-policy: strict-origin-when-cross-origin
permissions-policy: camera=(), microphone=(), geolocation=()
content-security-policy: default-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self'
```

## Conferindo o seu site

Este conferidor aponta o que falta. Aqui ele examina o servidor local; troque o endereço pelo seu:

```js conferir.mjs
const alvo = process.argv[2];
const quero = {
  "strict-transport-security": /max-age=\d{7,}/,
  "x-content-type-options": /nosniff/,
  "content-security-policy": /frame-ancestors/,
  "referrer-policy": /./,
  "permissions-policy": /./,
  "x-powered-by": null,
};
const { headers } = await fetch(alvo);
for (const [nome, regra] of Object.entries(quero)) {
  const valor = headers.get(nome);
  const ok = regra ? regra.test(valor ?? "") : !valor;
  console.log(ok ? "ok   " : "FALTA", nome);
}
```

O resultado:

```text saída
ok    strict-transport-security
ok    x-content-type-options
ok    content-security-policy
ok    referrer-policy
ok    permissions-policy
ok    x-powered-by
```

A última linha é ao contrário: `X-Powered-By` conta que programa você usa, e o certo é **não existir**. Há uma transformação pronta que o remove: **Remove "X-Powered-By" headers**.

## Onde ligar cada coisa

```ramos
Onde fica?
Use o lugar mais específico
HSTS -> SSL/TLS > Edge Certificates, com aviso e prazo
nosniff e afins -> transformação pronta ou regra de cabeçalho
CSP -> no seu programa, se cada página é diferente; na borda, se é igual para todas
Um caminho só -> regra de cabeçalho com condição
```

> [!nao] Não repita em dois lugares
>
> Se o servidor e a borda mandam CSP, o navegador obedece **aos dois juntos**, e o mais apertado vence. Use *set* na regra, que troca o valor, em vez de *add*, que soma mais um.

> [!atencao] HSTS é difícil de desfazer
>
> O navegador guarda a ordem pelo prazo inteiro. Se um subdomínio ainda não tem HTTPS e você ligou `includeSubDomains`, ele fica inacessível para quem já visitou. Comece com poucos minutos, como ensina [HSTS](/conceitos/sempre-https-e-hsts).
