> [!definicao]
>
> No **envio em partes** (*multipart upload*), um arquivo grande é cortado em pedaços. Cada pedaço vai num pedido separado, com um **número**. No fim, você manda a lista, e o R2 junta tudo num objeto só. Se a internet cair, **repete-se só o pedaço que faltou**.

> [!analogia] As caixas numeradas da mudança
>
> A biblioteca não cabe numa viagem. Você numera as caixas de 1 a 30 e leva várias por vez. Se a 17 cair no caminho, **refaz a 17**, e não a mudança. No fim, alguém confere a lista e põe os livros em ordem. Sem a conferência, são só caixas no corredor.

```animacao
caixas-numeradas-cloudflare
```

## Quando vale a pena

| Arquivo | Como enviar |
| --- | --- |
| Até uns 100 MB | [Um `put`](/conceitos/enviar-e-baixar-no-r2) ou uma [URL assinada](/conceitos/url-assinada-no-r2) |
| Maior, ou internet ruim | Em partes |
| Mais de 5 GiB | Em partes, é o único jeito |

## As três etapas

```js index.js
export default {
  async fetch(request, env) {
    const u = new URL(request.url), q = u.searchParams;
    const chave = q.get("nome"), id = q.get("id");

    switch (`${request.method} ${u.pathname}`) {
      case "POST /comecar": {
        const envio = await env.VIDEOS.createMultipartUpload(chave);
        return Response.json({ id: envio.uploadId });
      }
      case "PUT /parte": {
        const envio = env.VIDEOS.resumeMultipartUpload(chave, id);
        return Response.json(await envio.uploadPart(Number(q.get("n")), request.body));   // { partNumber, etag }
      }
      case "POST /terminar": {
        const envio = env.VIDEOS.resumeMultipartUpload(chave, id);
        try {
          const objeto = await envio.complete(await request.json());
          return Response.json({ bytes: objeto.size });
        } catch (e) {
          return Response.json({ erro: e.message }, { status: 400 });
        }
      }
      case "GET /tem":
        return Response.json({ existe: (await env.VIDEOS.head(chave)) !== null });
    }
    return new Response("não achei\n", { status: 404 });
  },
};
```

Quem corta é o lado de cá. Este programa manda um arquivo de 12 MB e **finge uma queda** na parte 2:

```js enviar.mjs
import { randomBytes, createHash } from "node:crypto";
const U = process.env.U, MiB = 1024 * 1024, PARTE = 5 * MiB;
const arquivo = randomBytes(12 * MiB), nome = "festa.mp4";
const pede = async (metodo, caminho, corpo) => (await fetch(`${U}${caminho}`, { method: metodo, body: corpo, duplex: "half" })).json();

const { id } = await pede("POST", `/comecar?nome=${nome}`);
const total = Math.ceil(arquivo.length / PARTE), prontas = [];
let caiu = false;
for (let n = 1; n <= total; n++) {
  const pedaco = arquivo.subarray((n - 1) * PARTE, n * PARTE);
  if (n === 2 && !caiu) { caiu = true; console.log("parte 2: a internet caiu"); n--; continue; }
  prontas.push(await pede("PUT", `/parte?nome=${nome}&id=${encodeURIComponent(id)}&n=${n}`, pedaco));
  console.log(`parte ${n}: ${(pedaco.length / MiB).toFixed(0)} MiB enviada`);
}
console.log("antes de terminar:", await pede("GET", `/tem?nome=${nome}`));
console.log("terminar:", await pede("POST", `/terminar?nome=${nome}&id=${encodeURIComponent(id)}`, JSON.stringify(prontas)));
console.log("depois:", await pede("GET", `/tem?nome=${nome}`));
```

```text node enviar.mjs, com o R2 local
parte 1: 5 MiB enviada
parte 2: a internet caiu
parte 2: 5 MiB enviada
parte 3: 2 MiB enviada
antes de terminar: { existe: false }
terminar: { bytes: 12582912 }
depois: { existe: true }
```

As partes 1 e 3 não foram repetidas. E até o "terminar", o arquivo **não existia** para ninguém: nunca há um vídeo pela metade no ar.

## As regras das partes

De **dezembro de 2026**:

| Regra | Valor |
| --- | --- |
| Tamanho mínimo de uma parte | 5 MiB, menos a última |
| Tamanho máximo | 5 GiB |
| Quantidade de partes | 10.000 |
| Partes de tamanhos diferentes | Não: todas iguais, menos a última |
| Arquivo inteiro | Até 5 TiB |

O corpo de um pedido a um Worker vai até 100 MB nos planos Free e Pro. Partes de 10 MiB cabem com folga e deixam o arquivo chegar a uns 97 GB.

## Enviar várias ao mesmo tempo

A ordem de chegada não importa, porque **o número diz o lugar**. Três ou quatro partes ao mesmo tempo aproveitam melhor a conexão:

```js trecho: até 4 por vez
const fila = [...Array(total).keys()].map((i) => i + 1);
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let n; (n = fila.shift()); ) prontas.push(await enviarParte(n));
}));
prontas.sort((a, b) => a.partNumber - b.partNumber);
```

## Retomar amanhã

Guarde no navegador o `id`, o nome e a lista das partes prontas. Ao voltar, continue do número que falta. Se a pessoa desistir, chame `envio.abort()`.

```ramos
Preciso escrever tudo isso?
Veja de onde vem o arquivo
Do seu computador, uma vez -> rclone ou a CLI da AWS já cortam sozinhos
De um servidor seu -> o SDK do S3 tem isso pronto
Do navegador das pessoas -> sim, ou uma biblioteca de envio
```

> [!nao] Envio esquecido também ocupa espaço
>
> Partes enviadas e nunca terminadas ficam guardadas. O R2 tem uma regra que já vem ligada e as apaga **sete dias** depois do começo. Para arquivos muito grandes, dá para mudar esse prazo.

> [!atencao] O etag não é o MD5 do arquivo
>
> Em envio de uma vez só, a etiqueta coincide com o MD5. Em partes, não. Se precisa provar que o arquivo chegou igual, calcule um **SHA-256** antes, guarde como metadado e compare depois.
