> [!definicao]
>
> **Redirecionar** é responder "este conteúdo está em **outro endereço**". O navegador vai sozinho até lá, e a barra de endereço **muda**. Na Cloudflare, quem responde é a borda.

> [!analogia] O aviso na porta da loja
>
> "**Mudamos para a rua de trás, número 50.**" Quem chega lê, anda até lá e, se o aviso disser que é para sempre, **anota o novo endereço** na agenda. Se disser "só hoje", volta amanhã à porta de sempre.

```animacao
aviso-na-porta-cloudflare
```

## Vendo um de verdade

O endereço `cloudflare.com`, sem `www`, redireciona. O `-I` pede só os cabeçalhos:

```bash
curl -sI https://cloudflare.com
```

```text as linhas que importam
HTTP/2 301 
location: https://www.cloudflare.com/
```

Um **código** que começa com 3 e um cabeçalho **Location** com o destino. É só isso.

## Os quatro códigos

| Código | Duração | O `POST` continua `POST`? | Uso |
| --- | --- | --- | --- |
| `301` | Para sempre | Pode virar `GET` | Página que mudou de endereço |
| `302` | Por enquanto | Pode virar `GET` | Manutenção, teste |
| `307` | Por enquanto | Sim | API ou formulário, temporário |
| `308` | Para sempre | Sim | API ou formulário, definitivo |

A coluna do meio parece detalhe. Veja o que acontece com um formulário enviado para um endereço que mudou:

```js servidor.js
import http from "node:http";

http.createServer((pedido, resposta) => {
  const codigo = Number(pedido.url.slice(1));
  if (codigo) return resposta.writeHead(codigo, { Location: "/destino" }).end();
  let corpo = "";
  pedido.on("data", (d) => (corpo += d));
  pedido.on("end", () => resposta.end(`chegou como ${pedido.method}, corpo: ${corpo || "(vazio)"}\n`));
}).listen(4731, "127.0.0.1");
```

```text enviando um formulário para cada código
301  chegou como GET, corpo: (vazio)
302  chegou como GET, corpo: (vazio)
307  chegou como POST, corpo: nome=ana
308  chegou como POST, corpo: nome=ana
```

Com `301` e `302`, os dados do formulário **sumiram** no caminho.

## Os três mais pedidos

No painel, vá em **Rules > Overview > Create rule > Redirect Rule** e escolha **Wildcard pattern**. Cada `*` do endereço pedido vira `${1}`, `${2}`, na ordem da esquerda para a direita.

| Quero | Request URL | Target URL |
| --- | --- | --- |
| `www` para sem `www` | `https://www.exemplo.com.br/*` | `https://exemplo.com.br/${1}` |
| Domínio antigo para o novo | `http*://antigo.com.br/*` | `https://exemplo.com.br/${2}` |
| Uma seção que mudou | `https://exemplo.com.br/blog/*` | `https://exemplo.com.br/noticias/${1}` |

No segundo caso é `${2}`: o asterisco do `http*` conta como o primeiro.

Marque **Preserve query string** se o que vem depois do "?" precisa seguir junto. Por padrão, vem desligado.

Para trocar `http` por `https` no domínio inteiro, não crie regra: ligue o [Always Use HTTPS](/conceitos/sempre-https-e-hsts).

## Regras de convivência

- **A primeira que combina vence**, e o resto nem é lido. Ponha a mais específica em cima.
- O nome de origem precisa estar na **nuvem laranja**. Um domínio antigo, sem servidor nenhum, ainda precisa de um registro de DNS com proxy. A documentação sugere um IP reservado, como `192.0.2.1`.
- Cabem 10 regras no Free, 25 no Pro, 50 no Business e 300 no Enterprise. Com muitos endereços soltos, use [redirecionamento em massa](/conceitos/redirecionar-em-massa).

**Mudando um domínio sem perder visitas**

```fluxo
Adicione o domínio antigo à mesma conta
Crie os registros de DNS dele com a nuvem laranja
Crie a regra com 302 e teste vários endereços
Troque para 301 quando tudo estiver certo
Mantenha por pelo menos um ano
```

> [!nao] Começar com 301
>
> O navegador **guarda** o 301 por muito tempo. Se o destino estiver errado, quem já visitou continua indo para o lugar errado mesmo depois de você corrigir. Teste com `302` e só então troque.

> [!atencao] Teste com curl, não com o navegador
>
> O curl não guarda nada. `curl -sIL endereço` mostra a corrente inteira. Se aparecerem três ou quatro saltos, junte tudo em um só: cada salto é uma viagem a mais.
