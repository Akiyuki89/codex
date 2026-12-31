> [!definicao]
>
> A Cloudflare trabalha como **proxy reverso**: um intermediário que recebe o pedido no lugar do seu servidor. O seu servidor, que fica atrás, se chama **origem**.

> [!analogia] A secretária do consultório
>
> O paciente liga para o consultório e quem atende é a **secretária**. Ela responde sozinha o que já sabe ("abrimos às 8h") e só chama a médica quando precisa. O paciente nunca recebe o celular da médica.

```animacao
secretaria-do-consultorio-cloudflare
```

## Três personagens

| Nome | Quem é | Na analogia |
| --- | --- | --- |
| **Cliente** | O navegador do visitante | O paciente |
| **Borda** | O computador da Cloudflare perto dele | A secretária |
| **Origem** | O servidor onde o site mora | A médica |

*Borda* vem de *edge*: é a beirada da rede, o ponto mais perto das pessoas.

## Uma recepção de brinquedo

Dá para ver a ideia funcionando com dois programas em Node. Este é uma **imitação** que cabe na tela, e não o programa da Cloudflare.

Primeiro, a origem. Ela conta quem bateu à porta:

```js origem.js
import http from "node:http";

http.createServer((pedido, resposta) => {
  const visitante = pedido.headers["cf-connecting-ip"] ?? "não sei";
  resposta.end(`Olá! Visitante de verdade: ${visitante}\n`);
}).listen(4102, "127.0.0.1");
```

Depois, o intermediário. Ele recebe, acrescenta a etiqueta e repassa:

```js borda.js
import http from "node:http";

http.createServer(async (pedido, resposta) => {
  if (pedido.url.startsWith("/proibido")) {
    resposta.statusCode = 403;
    return resposta.end("Barrado na recepção\n");
  }
  const r = await fetch("http://127.0.0.1:4102" + pedido.url, {
    headers: { "cf-connecting-ip": "203.0.113.7" },
  });
  resposta.setHeader("server", "recepcao-de-brinquedo");
  resposta.end(await r.text());
}).listen(4101, "127.0.0.1");
```

O endereço `203.0.113.7` é de mentira, reservado para exemplos. Agora, dois pedidos, os dois feitos ao intermediário:

```bash
curl -i http://127.0.0.1:4101/
```

```text a página passou
HTTP/1.1 200 OK
server: recepcao-de-brinquedo

Olá! Visitante de verdade: 203.0.113.7
```

```bash
curl -i http://127.0.0.1:4101/proibido
```

```text este nem chegou à origem
HTTP/1.1 403 Forbidden

Barrado na recepção
```

No segundo caso, a origem dormiu tranquila. É assim que um ataque morre antes de incomodar o seu servidor.

## O que muda para a sua origem

Antes, cada visitante chegava com o próprio endereço. Agora **todo pedido vem da Cloudflare**. Isso tem duas consequências:

- O registro de acessos mostra endereços da Cloudflare. O do visitante vem na etiqueta `CF-Connecting-IP`.
- Um *firewall* antigo pode achar estranho tanto pedido vindo dos mesmos endereços e bloquear. Libere [a lista oficial de endereços](/conceitos/so-a-cloudflare-chega-na-origem) antes de ligar.

Se você usa Express, a configuração [trust proxy](/conceitos/trust-proxy-no-express) trata desse assunto.

## O que ela faz no caminho

**O pedido dentro da Cloudflare**

```fluxo
Abre o cadeado (HTTPS) do visitante
Aplica as suas regras: redirecionar, reescrever
Passa pelo firewall
Procura uma cópia no cache
Só então fala com a origem
```

> [!nao] Confiar em `CF-Connecting-IP` com a porta aberta
>
> Se alguém chega direto na origem, escreve ali o endereço que quiser. A etiqueta só merece confiança quando **só a Cloudflare** consegue falar com o servidor.

> [!atencao] Existem limites no caminho
>
> No plano grátis, em dezembro de 2026, um envio de arquivo pode ter até **100 MB**. E se a origem ficar 125 segundos sem responder, o visitante recebe um [erro 524](/conceitos/erros-520-a-526). Tarefa demorada deve rodar em segundo plano.
