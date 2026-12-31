> [!definicao]
>
> Esta receita junta três serviços: o **R2** guarda a foto original, o **Images** faz a cópia do tamanho certo e o **cache** entrega a cópia pronta. Serve para álbum, anúncio, cardápio e foto de perfil.

> [!analogia] O molde da costureira
>
> A costureira guarda **o molde** numa pasta e nunca o entrega. Do molde ela tira o vestido P, o M e o G. Ela não costura "um tamanho entre 37 e 38 e meio" para cada curiosa que passa. São **três tamanhos**, e o molde continua inteiro.

```animacao
molde-da-costureira-cloudflare
```

## O caminho de uma foto

**Do celular à página**

```fluxo
O navegador envia a foto ao Worker
O Worker confere tamanho e tipo de verdade
A original vai para o R2, com nome sorteado
A página pede /fotos/NOME/cartao
O Images encolhe, e o cache guarda
```

## O Worker inteiro

```js index.js
const TAMANHOS = { mini: 160, cartao: 400, grande: 900 };
const LIMITE = 8 * 1024 * 1024;

function tipoDeVerdade(b) {
  const comeca = (...n) => n.every((v, i) => b[i] === v);
  if (comeca(0xff, 0xd8, 0xff)) return "image/jpeg";
  if (comeca(0x89, 0x50, 0x4e, 0x47)) return "image/png";
  const texto = String.fromCharCode(...b.slice(0, 12));
  if (texto.startsWith("RIFF") && texto.endsWith("WEBP")) return "image/webp";
  return null;
}

async function receber(pedido, env) {
  // aqui entra o seu login: só quem tem conta envia foto
  const tamanho = Number(pedido.headers.get("content-length"));
  if (!tamanho || tamanho > LIMITE) return Response.json({ erro: "até 8 MB" }, { status: 413 });

  const bytes = new Uint8Array(await pedido.arrayBuffer());
  const tipo = tipoDeVerdade(bytes);
  if (!tipo) return Response.json({ erro: "isto não é uma foto" }, { status: 415 });

  const id = crypto.randomUUID();
  await env.FOTOS.put(`originais/${id}`, bytes, { httpMetadata: { contentType: tipo } });
  return Response.json({ id }, { status: 201 });
}

async function entregar(pedido, env, ctx, id, nome) {
  const largura = Object.hasOwn(TAMANHOS, nome) ? TAMANHOS[nome] : null;
  if (!largura) return new Response("tamanho desconhecido", { status: 404 });

  const guardada = await caches.default.match(pedido);
  if (guardada) return guardada;

  const original = await env.FOTOS.get(`originais/${id}`);
  if (!original) return new Response("foto não encontrada", { status: 404 });

  const pronta = await env.IMAGES.input(original.body)
    .transform({ width: largura, fit: "scale-down" })
    .output({ format: "image/webp", quality: 80 });
  const resposta = pronta.response({
    headers: { "cache-control": "public, max-age=31536000, immutable" },
  });
  ctx.waitUntil(caches.default.put(pedido, resposta.clone()));
  return resposta;
}

export default {
  async fetch(pedido, env, ctx) {
    const { pathname } = new URL(pedido.url);
    if (pedido.method === "POST" && pathname === "/fotos") return receber(pedido, env);
    const rota = pathname.match(/^\/fotos\/([0-9a-f-]{36})\/(\w+)$/);
    if (rota && pedido.method === "GET") return entregar(pedido, env, ctx, rota[1], rota[2]);
    return new Response("não existe", { status: 404 });
  },
};
```

```json wrangler.jsonc
{
  "name": "galeria",
  "main": "index.js",
  "compatibility_date": "2026-12-15",
  "r2_buckets": [{ "binding": "FOTOS", "bucket_name": "fotos" }],
  "images": { "binding": "IMAGES" }
}
```

## Usando

```text simulação local do R2 e do Images
falsa.jpg  {"erro":"isto não é uma foto"}  415
bolo.png   2319481 bytes, guardada
mini  200  image/webp  686 bytes
cartao  200  image/webp  1820 bytes
grande  200  image/webp  7302 bytes
enorme  404  text/plain;charset=UTF-8  20 bytes
refazer a foto: bem mais lento que pegar do cache
```

A página com nome de foto foi recusada, apesar do `content-type` mentiroso. A foto de teste tem desenho suave e encolhe mais que uma foto real. O tamanho `enorme` não existe na lista, e a resposta foi 404.

## Por que só três tamanhos

Se a largura viesse do endereço, `/fotos/abc/401`, `/402` e `/403` seriam **transformações diferentes**. Cada uma conta na fatura, e qualquer pessoa pode pedir mil. Com nomes fixos, o máximo é três por foto.

## Na página

```html trecho da página
<img src="/fotos/ID/cartao"
     srcset="/fotos/ID/mini 160w, /fotos/ID/cartao 400w, /fotos/ID/grande 900w"
     sizes="(max-width: 600px) 100vw, 400px"
     width="400" height="267" loading="lazy" alt="Bolo de cenoura com cobertura">
```

O `width` e o `height` reservam o lugar da foto, e a página não pula enquanto carrega.

## Contas e limites

Em dezembro de 2026, o R2 dava **10 GB** guardados sem custo e não cobrava a saída. O Images dava **5.000 transformações diferentes por mês**. Mil fotos em três tamanhos usam 3.000. O binding aceitava foto de até 20 MB.

> [!nao] Foto conta segredo
>
> A foto do celular leva, escondidos, o **lugar e a hora** em que foi feita. A cópia em WebP sai sem esses dados. A original no R2 ainda os tem: por isso ela fica fechada, sem endereço público.

## Para crescer

- Foto acima de 100 MB, ou vídeo: envie direto ao R2 com [URL assinada](/conceitos/url-assinada-no-r2).
- Pessoa apagou o anúncio: apague a original e [limpe o cache](/conceitos/limpar-o-cache-da-cloudflare) dos três endereços.
- Não quer escrever código de entrega? Use a [transformação pela URL](/conceitos/transformar-imagens-pela-url).

> [!atencao] Molde na pasta, vestido na vitrine
>
> Confira os bytes, guarde a original fechada, ofereça poucos tamanhos e deixe o cache trabalhar.
