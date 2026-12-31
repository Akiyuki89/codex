> [!definicao]
>
> **Cabeçalhos** são as anotações que acompanham cada pedido e cada resposta. A Cloudflare pode **pôr**, **trocar** ou **tirar** essas anotações no caminho, por regra.

> [!analogia] O setor de protocolo
>
> Toda carta que entra na empresa ganha um **carimbo de data**. Toda carta que sai passa por uma conferência que **risca o nome do funcionário** que escreveu. O conteúdo é o mesmo; muda o que está anotado no envelope.

```animacao
carimbo-do-protocolo-cloudflare
```

## Três ferramentas

| Ferramenta | Direção | Exemplo |
| --- | --- | --- |
| **Request Header Transform Rules** | Da borda para a origem | Mandar o país do visitante |
| **Response Header Transform Rules** | Da borda para o visitante | Pôr um cabeçalho de CORS |
| **Managed Transforms** | As duas | Ajustes prontos, com um botão |

As duas primeiras dividem a mesma cota: 10 regras no Free, 25 no Pro, 50 no Business e 300 no Enterprise, contando também as reescritas de endereço.

## Comece pelos prontos

Os **Managed Transforms** resolvem os pedidos mais comuns sem escrever nada. Entre eles, em dezembro de 2026:

| Nome | O que faz |
| --- | --- |
| Add visitor location headers | Manda cidade, país e fuso para a origem |
| Remove visitor IP headers | Tira o IP do visitante antes da origem |
| Remove "X-Powered-By" headers | Esconde a tecnologia do servidor |
| Add security headers | Põe um conjunto básico de proteção |

O último merece cuidado: ele inclui cabeçalhos que hoje são considerados ultrapassados, como o `expect-ct`. Para escolher os seus, veja [cabeçalhos de segurança na Cloudflare](/conceitos/cabecalhos-de-seguranca-na-cloudflare).

## O antes e o depois

Esta origem entrega informação demais. O brinquedo no meio faz o papel das duas regras:

```js origem.js
import http from "node:http";

http.createServer((pedido, resposta) => {
  resposta.setHeader("X-Powered-By", "Express 4.18");
  resposta.setHeader("Server", "servidor-07");
  resposta.end(`a origem recebeu x-pais: ${pedido.headers["x-pais"] ?? "(nada)"}\n`);
}).listen(4762, "127.0.0.1");
```

```js borda.js
import http from "node:http";

http.createServer(async (pedido, resposta) => {
  const r = await fetch("http://127.0.0.1:4762" + pedido.url, {
    headers: { "x-pais": "BR" },                         // na ida: acrescenta
  });
  const cabecalhos = Object.fromEntries(r.headers);
  delete cabecalhos["x-powered-by"];                     // na volta: tira
  cabecalhos.server = "borda";                           // na volta: troca
  cabecalhos["x-content-type-options"] = "nosniff";      // na volta: acrescenta
  delete cabecalhos["transfer-encoding"];
  resposta.writeHead(r.status, cabecalhos).end(await r.text());
}).listen(4761, "127.0.0.1");
```

```text o que o visitante vê
direto na origem
  X-Powered-By: Express 4.18
  Server: servidor-07
  a origem recebeu x-pais: (nada)

pela borda de brinquedo
  server: borda
  x-content-type-options: nosniff
  a origem recebeu x-pais: BR
```

## Criando a regra

Em **Rules > Overview > Create rule**, escolha a versão de pedido ou de resposta. São três operações:

- **Set**: põe o valor e apaga qualquer outro com o mesmo nome.
- **Add**: acrescenta mais um, sem apagar. Só existe na resposta.
- **Remove**: tira todos com aquele nome.

O valor pode ser fixo ou calculado, como `ip.src.country`. Pela API, no formato da documentação:

```json regra.json
{
  "rules": [
    {
      "description": "Liberar a API para o site da loja",
      "expression": "starts_with(http.request.uri.path, \"/api/\")",
      "action": "rewrite",
      "action_parameters": {
        "headers": {
          "Access-Control-Allow-Origin": { "operation": "set", "value": "https://loja.exemplo.com.br" },
          "Server-Timing": { "operation": "remove" }
        }
      }
    }
  ]
}
```

A fase é `http_response_headers_transform` na volta e `http_request_late_transform` na ida.

## O que não pode ser mudado

A documentação lista as travas. As que mais aparecem:

- nomes que começam com `cf-` ou `x-cf-`;
- os que carregam o IP do visitante, como `x-forwarded-for` e `x-real-ip`;
- o valor do `cookie` no pedido, que só pode ser **removido**;
- o `server` da resposta. No exemplo acima deu certo porque é um brinquedo.

E um valor calculado que resulte em texto vazio **remove** o cabeçalho.

## Um uso com cuidado: senha entre a borda e a origem

É comum pôr um cabeçalho secreto na ida, para a origem recusar quem não veio pela Cloudflare. Funciona como reforço, mas segredo em cabeçalho vaza em registros. O caminho principal está em [só a Cloudflare chega na origem](/conceitos/so-a-cloudflare-chega-na-origem).

> [!nao] Mudar o Cache-Control aqui para controlar a borda
>
> A regra da resposta age **depois** da decisão do cache. O visitante vê o valor novo, e a borda continua obedecendo ao antigo. Para mandar no cache, use [Cache Rules](/conceitos/cache-rules).

> [!atencao] Set-Cookie pede Add
>
> Se a origem manda dois cookies e você usa **Set** para criar um terceiro, os dois primeiros somem, e o login junto. Use **Add**.
