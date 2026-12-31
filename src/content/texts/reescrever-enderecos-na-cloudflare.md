> [!definicao]
>
> **Reescrever** é trocar o caminho do pedido **por dentro**, antes de ele chegar ao seu servidor. O visitante continua vendo o endereço que digitou e **não faz outra viagem**.

> [!analogia] O apelido na portaria
>
> O entregador pede "a sala da **doutora Lúcia**". O porteiro sabe que é a **sala 1204** e manda a encomenda para lá. O entregador nunca ouve falar em 1204, e a doutora recebe do mesmo jeito.

```animacao
apelido-na-portaria-cloudflare
```

## Reescrever ou redirecionar

| | Reescrever | [Redirecionar](/conceitos/redirecionamentos-na-cloudflare) |
| --- | --- | --- |
| Quem fica sabendo | Só o servidor | O navegador |
| Barra de endereço | Igual | Muda |
| Viagens | Uma | Duas |
| Buscadores | Veem o endereço original | Aprendem o novo |
| Uso | Esconder a organização interna | Avisar que mudou |

Esta origem só conhece os endereços da **versão 2**. O proxy na frente, um brinquedo, faz as duas coisas conforme o caminho:

```js borda.js
import http from "node:http";

http.createServer(async (pedido, resposta) => {
  if (pedido.url.startsWith("/antigo/")) {
    const novo = pedido.url.replace("/antigo/", "/novo/");
    return resposta.writeHead(302, { Location: novo }).end();      // redireciona
  }
  const interno = pedido.url.replace(/^\/novo\//, "/v2/paginas/"); // reescreve
  const r = await fetch("http://127.0.0.1:4752" + interno);
  resposta.end(await r.text());
}).listen(4751, "127.0.0.1");
```

```text pedindo os dois
pedi /novo/bolo
o servidor recebeu /v2/paginas/bolo
o navegador terminou em /novo/bolo, com 0 salto(s)

pedi /antigo/bolo
o servidor recebeu /v2/paginas/bolo
o navegador terminou em /novo/bolo, com 1 salto(s)
```

No primeiro, o endereço ficou o mesmo. No segundo, o navegador andou um passo e depois ainda houve uma reescrita, que ele não percebeu.

## Criando a regra

No painel: **Rules > Overview > Create rule > URL Rewrite Rule**. O modo **Wildcard pattern** resolve quase tudo:

| Quero | Target path | Rewrite to |
| --- | --- | --- |
| Esconder a versão da API | `/api/*` | `/api/v2/${1}` |
| Servir de uma pasta por idioma | `/*` | `/pt/${1}` |
| Mudar o nome de uma pasta | `/fotos/*` | `/arquivos/imagens/${1}` |

São dois campos que parecem o mesmo. O **Request URL** só decide **se** a regra vale, por exemplo `https://pt.exemplo.com.br/*`. Quem captura o pedaço usado em `${1}` é o **Target path**. Os dois precisam combinar com o pedido.

Há dois tipos de destino. O **estático** é um texto fixo, como `/manutencao.html`, que manda tudo para a mesma página. O **dinâmico** é calculado, com `concat`, `regex_replace` e outras funções da linguagem:

```text destino dinâmico
concat("/pt", http.request.uri.path)
```

A função `regex_replace` segue a disponibilidade de expressão regular: Business e Enterprise.

## Pela API

Formato da documentação; só com conta e token:

```json regra.json
{
  "rules": [
    {
      "description": "API pública aponta para a versão 2",
      "expression": "starts_with(http.request.uri.path, \"/api/\")",
      "action": "rewrite",
      "action_parameters": {
        "uri": {
          "path": { "expression": "wildcard_replace(http.request.uri.path, \"/api/*\", \"/api/v2/${1}\")" }
        }
      }
    }
  ]
}
```

A fase, no endereço da API, é `http_request_transform`. Como nas outras, o `PUT` substitui a lista inteira.

## O efeito nas etapas seguintes

A reescrita é a **segunda** etapa do [motor de regras](/conceitos/motor-de-regras-da-cloudflare). Tudo o que vem depois já vê o caminho novo: WAF, cache, Snippets. Uma Cache Rule escrita para `/api/` ainda combina com `/api/v2/`, mas uma escrita para `/novo/` não combinaria com `/v2/paginas/`.

Quando precisar do original, use os campos que começam com `raw.`, como `raw.http.request.uri.path`.

Entre as próprias regras de reescrita é diferente: todas comparam com o caminho **original**. A segunda não enxerga o que a primeira fez. Se duas combinam, a última vence.

## O que não dá para fazer aqui

- **Trocar o nome do site.** Mandar o pedido a outro servidor é com as [Origin Rules](/conceitos/origin-rules).
- **Mudar o método**, de `GET` para `POST`.
- **Mexer no conteúdo.** Para isso há [Snippets](/conceitos/snippets-da-cloudflare) e [Workers](/conceitos/o-que-e-um-worker).

> [!nao] Os links da página continuam os antigos
>
> A reescrita age no pedido, e não no HTML. Se a página traz `<a href="/v2/paginas/bolo">`, o visitante vê o endereço interno ao clicar. Ajuste os links no seu sistema.

> [!atencao] Olhe o registro do servidor
>
> Ele mostra o caminho **depois** da reescrita. Se lá aparece `/api/v2/pedidos` e você pediu `/api/pedidos`, a regra está funcionando.
