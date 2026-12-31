> [!definicao]
>
> O **Cloudflare Images** é o serviço que **transforma fotos na hora do pedido**. Você guarda uma foto grande, uma vez só. Quem abre no celular recebe a versão pequena; quem abre no computador, a maior. Ele também pode **guardar** as fotos, se você não quiser cuidar disso.

> [!analogia] O laboratório de fotos
>
> Você entrega um negativo e pede cópias: uma **3x4** para o documento, uma **10x15** para o porta-retrato, uma grande para a parede. O negativo é um só e nunca se gasta. O laboratório faz cada tamanho **quando alguém pede**.

```animacao
laboratorio-de-fotos-cloudflare
```

## O problema que ele resolve

A câmera do celular faz fotos de 4.000 pixels de largura. A vitrine da loja mostra a foto com 400. Sem ajuste, o visitante baixa a foto inteira e o navegador joga fora quase tudo. A página demora, e a franquia de dados dele vai embora.

O jeito antigo era criar cinco cópias de cada foto e guardar todas. Mudou o desenho do site? Tudo de novo.

## Veja o tamanho da diferença

O Images tem uma **versão simplificada** que roda no computador, junto do `wrangler dev`. Ela sabe redimensionar, girar e trocar o formato. A foto de teste foi desenhada por um programa: 1.600 por 1.000 pixels.

```json wrangler.jsonc
{
  "name": "fotos",
  "main": "index.js",
  "compatibility_date": "2026-12-15",
  "assets": { "directory": "public", "binding": "ARQUIVOS" },
  "images": { "binding": "IMAGES" }
}
```

```js index.js
export default {
  async fetch(pedido, env) {
    const url = new URL(pedido.url);
    const foto = await env.ARQUIVOS.fetch(new URL("/praia.png", url));

    if (url.pathname === "/ficha") {
      return Response.json(await env.IMAGES.info(foto.body));
    }

    const pronta = await env.IMAGES.input(foto.body)
      .transform({ width: 400 })
      .output({ format: "image/webp" });

    return pronta.response({
      headers: { "Cache-Control": "public, max-age=3600" },
    });
  },
};
```

Leia de cima para baixo: **entra** a foto, **transforma** para 400 de largura, **sai** em WebP, um formato que ocupa menos.

```text simulação local do Images
{"format":"image/png","fileSize":3876466,"width":1600,"height":1000}
praia.png  image/png  3876466 bytes
pequena  image/webp  2058 bytes
```

De milhões de bytes para alguns milhares. A foto de teste tem cores suaves e encolhe mais que uma foto de verdade; o caminho é o mesmo.

> O `/praia.png` nem passou pelo Worker: é um arquivo do site, entregue direto.

## Onde as fotos moram

```ramos
Você já tem um lugar para as fotos?
Sim, no R2 ou no meu site -> use só as transformações
Não, quero tudo pronto -> guarde no próprio Images
O usuário vai enviar -> link de envio único, direto do navegador
```

No terceiro caso, o seu servidor pede à Cloudflare um **endereço de envio que vale uma vez**. O navegador manda a foto para lá. A sua chave não sai do servidor, e o arquivo não passa por ele.

## Preço e limites

Em dezembro de 2026, a página oficial dizia:

| O quê | Grátis | Plano pago do Images |
| --- | --- | --- |
| Transformações diferentes no mês | 5.000 | 5.000 e mais US$ 0,50 por mil |
| Guardar no Images | não tem | US$ 5 por 100 mil fotos no mês |
| Entregar as guardadas nele | não tem | US$ 1 por 100 mil entregas |

"Diferente" quer dizer **a mesma foto com o mesmo ajuste conta uma vez no mês**, mesmo com um milhão de visitas. Passou de 5 mil no plano grátis? As novas respondem com o erro **9422**, sem cobrança. As que já estão no cache continuam saindo.

Foto que vem de fora pode ter até 100 MB. Guardada no Images, até 10 MB. Pelo binding do Worker, até 20 MB.

> [!nao] O binding não guarda sozinho
>
> Cada chamada ao binding refaz a foto. Por isso o exemplo manda `Cache-Control`, e a documentação pede que você ligue também o cache do Worker. Veja [cache dentro do Worker](/conceitos/cache-dentro-do-worker).

> [!atencao] Uma foto, muitos tamanhos
>
> Guarde a foto grande uma vez. Deixe o tamanho e o formato para a hora do pedido, e ponha o resultado no cache.
