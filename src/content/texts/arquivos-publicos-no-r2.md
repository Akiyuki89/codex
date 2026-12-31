> [!definicao]
>
> Um balde do R2 é **privado** até você dizer o contrário. Para entregar arquivos direto, sem um Worker no meio, liga-se um **domínio próprio**, como `fotos.exemplo.com.br`. A partir daí, o [cache da Cloudflare](/conceitos/o-que-e-cdn) guarda cópias perto das pessoas.

> [!analogia] A vitrine e o depósito do museu
>
> O museu tem milhares de peças. Na vitrine ficam as que **todos podem ver**. As outras estão no depósito, com chave. O erro que dá manchete não é roubo: é alguém levar a caixa errada para a vitrine, porque as duas portas eram parecidas.

```animacao
vitrine-do-museu-cloudflare
```

## Dois jeitos de abrir

| | `r2.dev` | Domínio próprio |
| --- | --- | --- |
| Endereço | `pub-numeros.r2.dev` | `fotos.exemplo.com.br` |
| Serve para | Testar | Produção |
| Limite de velocidade | Sim: erro 429 acima de algumas centenas por segundo | Não |
| Cache da Cloudflare | Não | **Sim** |
| WAF, Access e regras | Não | Sim |

## Ligar o domínio

No painel, em dezembro de 2026: **R2** → o balde → **Settings** → **Custom Domains** → **Add**. A Cloudflare mostra o registro de DNS que vai criar, e em poucos minutos o estado muda para *Active*. Pelo terminal:

```bash
npx wrangler r2 bucket domain add fotos --domain fotos.exemplo.com.br --zone-id ID-DA-ZONA --min-tls 1.2
```

O domínio precisa estar na **mesma conta** do balde. Se o DNS é cuidado por outra empresa, há o caminho do [DNS parcial](/conceitos/dns-parcial-e-secundario).

## Ver como fica, no computador

O Wrangler abre os baldes locais num endereço de teste:

```js index.js
export default {
  async fetch(request, env) {
    await env.FOTOS.put("logo-v3.svg", "<svg xmlns='http://www.w3.org/2000/svg'/>", {
      httpMetadata: { contentType: "image/svg+xml", cacheControl: "public, max-age=31536000, immutable" },
    });
    await env.FOTOS.put("cardapio.pdf", "%PDF", {
      httpMetadata: { contentType: "application/pdf", cacheControl: "public, max-age=300", contentDisposition: 'inline; filename="cardapio.pdf"' },
    });
    return new Response("dois arquivos guardados\n");
  },
};
```

```text o endereço público local
dois arquivos guardados

logo-v3.svg
HTTP/1.1 200 OK
Content-Type: image/svg+xml
Cache-Control: public, max-age=31536000, immutable

cardapio.pdf
HTTP/1.1 200 OK
Content-Type: application/pdf
Cache-Control: public, max-age=300

segredo.txt
HTTP/1.1 404 Not Found
Content-Type: text/plain; charset=UTF-8
```

O `Cache-Control` que você **grava junto com o arquivo** é o que o visitante recebe. Escolha na hora do envio.

## O cache faz o trabalho

Sem cache, cada visita é uma leitura cobrada no R2. Com cache, o R2 só é procurado de vez em quando:

| Arquivo | `Cache-Control` | Por quê |
| --- | --- | --- |
| Com número no nome, `logo-v3.svg` | Um ano, `immutable` | Mudou? Muda o nome |
| Mesmo nome sempre, `cardapio.pdf` | Alguns minutos | Alguém troca o conteúdo |
| Só para uma pessoa | `private, no-store` | Não pode ficar no caminho |

A Cloudflare guarda sozinha só [alguns tipos de arquivo](/conceitos/o-que-a-cloudflare-guarda). Para os outros, crie uma [Cache Rule](/conceitos/cache-rules). O [Tiered Cache](/conceitos/tiered-cache) reduz ainda mais as idas ao balde.

## Um balde para cada público

```ramos
Quem pode ver este arquivo?
Separe por balde, e não por pasta
Todo mundo -> balde público, com domínio
Quem comprou ou quem é dono -> balde fechado, com URL assinada ou Worker
Só a equipe -> balde com domínio e Cloudflare Access
```

A abertura vale para **o balde inteiro**. Não existe "só esta pasta é pública". Misturar a foto do produto com a nota fiscal do cliente é esperar pelo acidente.

## Proteger com Access

Ao colocar [Access](/conceitos/cloudflare-access) no domínio, faça duas coisas:

1. **Desligue o `r2.dev`** daquele balde. Ele é outra porta, e o Access não passa por ela.
2. Grave os arquivos com `Cache-Control: private` ou `no-store`. A documentação avisa que a política é conferida antes do cache, mas a cópia guardada continua lá se você afrouxar a regra depois.

> [!nao] Abrir a raiz não mostra a lista
>
> `fotos.exemplo.com.br/` não lista os arquivos, e isso é bom. Também não procura um `index.html`. Para um site, use os [arquivos estáticos do Workers](/conceitos/site-estatico-em-workers).

> [!atencao] Nome difícil não é cadeado
>
> `contrato-8f3a.pdf` num balde público está **público**. O endereço vai parar em e-mail, histórico e buscador. Se só uma pessoa pode ver, use balde fechado e [URL assinada](/conceitos/url-assinada-no-r2).
