> [!definicao]
>
> Com um **binding** do R2, o Worker guarda e busca arquivos com duas funções: `put` e `get`. O arquivo pode passar **em fluxo**, um pedaço de cada vez, sem caber inteiro na memória. O trabalho sério está em volta: conferir o que chega e responder com os cabeçalhos certos.

> [!analogia] O balcão da lavanderia
>
> Você entrega a roupa, a atendente confere se aquilo é lavável e **prende um tíquete com número**. Ninguém guarda a peça como "a camisa azul do João", porque há dez camisas azuis. Na volta, o tíquete diz exatamente qual é.

```animacao
tiquete-da-lavanderia-cloudflare
```

## Um álbum pequeno

```js index.js
const TIPOS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAXIMO = 5 * 1024 * 1024;

export default {
  async fetch(request, env) {
    const chave = new URL(request.url).pathname.slice(1);

    if (request.method === "POST") {
      const extensao = TIPOS[request.headers.get("content-type")];
      const tamanho = Number(request.headers.get("content-length"));
      if (!extensao) return new Response("só JPG, PNG ou WebP\n", { status: 415 });
      if (!tamanho || tamanho > MAXIMO) return new Response("até 5 MB\n", { status: 413 });

      const nova = `fotos/${crypto.randomUUID()}.${extensao}`;
      const objeto = await env.ALBUM.put(nova, request.body, {
        httpMetadata: { contentType: request.headers.get("content-type") },
      });
      return Response.json({ chave: nova, bytes: objeto.size }, { status: 201 });
    }

    const objeto = await env.ALBUM.get(chave, { range: request.headers, onlyIf: request.headers });
    if (!objeto) return new Response("não achei\n", { status: 404 });

    const headers = new Headers({ etag: objeto.httpEtag, "accept-ranges": "bytes", "x-content-type-options": "nosniff" });
    objeto.writeHttpMetadata(headers);                                   // põe o Content-Type guardado
    if (!("body" in objeto)) return new Response(null, { status: 304, headers });
    if (!request.headers.has("range")) return new Response(objeto.body, { headers });

    const { offset, length } = objeto.range;
    headers.set("content-range", `bytes ${offset}-${offset + length - 1}/${objeto.size}`);
    return new Response(objeto.body, { status: 206, headers });
  },
};
```

```json wrangler.jsonc
{
  "name": "album",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "r2_buckets": [{ "binding": "ALBUM", "bucket_name": "album" }]
}
```

```text cinco pedidos, no R2 local
enviar:        {"chave":"fotos/0d999a53-da78-4429-aad6-d72af33617ab.png","bytes":300000}
tipo errado:   só JPG, PNG ou WebP
baixar:        200, image/png, 300000 bytes
já tenho:      304, 0 bytes
Content-Range: bytes 0-999/300000
só um pedaço:  206, 1000 bytes
```

## O que cada parte resolve

| Trecho | Sem ele |
| --- | --- |
| Lista de tipos aceitos | Alguém guarda uma página HTML no seu domínio |
| `crypto.randomUUID()` | Dois `foto.jpg` se apagam, e nomes estranhos viram problema |
| `request.body`, e não `await request.arrayBuffer()` | Arquivo grande estoura os 128 MB de memória |
| `writeHttpMetadata` | O navegador recebe bytes sem saber o que são |
| `onlyIf` | Toda visita baixa a foto de novo |
| `range` | Vídeo não avança para o meio |

## O tipo declarado pode mentir

O `Content-Type` é o que o navegador **diz**. Um programa pode dizer `image/png` e mandar outra coisa. Para conferir, olhe os primeiros bytes, que em cada formato são fixos:

```js assinatura.mjs
const comeca = (b, ...bytes) => bytes.every((v, i) => b[i] === v);
export function tipoReal(b) {
  if (comeca(b, 0x89, 0x50, 0x4e, 0x47)) return "image/png";
  if (comeca(b, 0xff, 0xd8, 0xff)) return "image/jpeg";
  return "desconhecido";
}
console.log("PNG de verdade:  ", tipoReal(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 13, 10])));
console.log("HTML disfarçado: ", tipoReal(new TextEncoder().encode("<script>")));
```

```text node assinatura.mjs
PNG de verdade:   image/png
HTML disfarçado:  desconhecido
```

O cabeçalho `X-Content-Type-Options: nosniff`, que está no código, impede o navegador de adivinhar outro tipo. Mais defesas em [upload de arquivos maliciosos](/conceitos/upload-de-arquivos-maliciosos).

## Listar e apagar

```js trecho
const { objects, truncated, cursor } = await env.ALBUM.list({ prefix: "fotos/", limit: 100 });
await env.ALBUM.delete("fotos/velha.jpg");
await env.ALBUM.delete(["fotos/a.jpg", "fotos/b.jpg"]);        // até mil de uma vez
```

Para mostrar o álbum numa tela, guarde os nomes no [D1](/conceitos/d1-sql-na-borda), com dono e data. Listar o balde a cada visita custa como gravação.

> [!nao] Existe um teto para o corpo do pedido
>
> Em dezembro de 2026, um pedido a um Worker leva no máximo **100 MB** nos planos Free e Pro da conta. Arquivo maior vai [direto do navegador para o R2](/conceitos/url-assinada-no-r2), sem passar pelo código.

> [!atencao] Guardar não é publicar
>
> Este exemplo entrega qualquer foto a quem souber o nome. Se as fotos são privadas, confira **quem está pedindo** antes do `get`, e não confie em nome difícil de adivinhar: endereço vaza em histórico, print e conversa.
