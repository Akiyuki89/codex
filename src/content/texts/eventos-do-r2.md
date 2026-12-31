> [!definicao]
>
> Uma **notificação de evento** avisa quando algo muda no balde: um arquivo foi criado ou apagado. O aviso entra numa [fila](/conceitos/cloudflare-queues), e um Worker lê a fila e trabalha: cria miniatura, extrai texto, avisa alguém. Quem enviou o arquivo **não fica esperando**.

> [!analogia] O sininho da padaria
>
> Quando sai fornada, o padeiro toca o sininho e volta ao forno. Quem está no balcão ouve, pega a bandeja e arruma a vitrine. O padeiro não para para arrumar. E o sino diz **que** saiu pão; o pão ainda precisa ser buscado lá dentro.

```animacao
sininho-da-padaria-cloudflare
```

## O caminho

**Do envio ao resultado**

```fluxo
Alguém envia entrada/foto.png
O R2 grava e põe um bilhete na fila
A fila entrega o bilhete ao Worker consumidor
O Worker busca o arquivo no R2 e trabalha
O resultado vai para prontas/, e o bilhete é riscado
```

## O bilhete

Este é o formato, segundo a documentação de dezembro de 2026:

```json evento.json
{
  "account": "NUMERO-DA-CONTA",
  "action": "PutObject",
  "bucket": "fotos",
  "object": { "key": "entrada/gato.txt", "size": 21, "eTag": "c846ff7a18f28c2e262116d6e8719ef0" },
  "eventTime": "2026-12-30T13:40:00.000Z"
}
```

Quando o evento é de arquivo apagado, `size` e `eTag` **não vêm**.

## O Worker que trabalha

Aqui o "trabalho" é contar palavras, para o exemplo rodar em qualquer lugar:

```js index.js
export default {
  // no computador, esta rota faz o papel do R2: grava e põe o bilhete na fila
  async fetch(request, env) {
    const chave = new URL(request.url).pathname.slice(1);
    if (request.method === "PUT") {
      await env.FOTOS.put(chave, await request.text());
      const bilhete = { action: "PutObject", bucket: "fotos", object: { key: chave } };
      await env.FILA.sendBatch([{ body: bilhete }, { body: bilhete }]);        // duas vezes, de propósito
      return new Response("recebido\n", { status: 202 });
    }
    const objeto = await env.FOTOS.get(chave);
    return new Response(objeto ? objeto.body : "ainda não\n", { status: objeto ? 200 : 404 });
  },

  async queue(lote, env) {
    for (const mensagem of lote.messages) {
      const { key } = mensagem.body.object;
      const pronto = key.replace(/^entrada\//, "prontas/") + ".json";

      if (await env.FOTOS.head(pronto)) { console.log("já feito:", key); mensagem.ack(); continue; }
      const origem = await env.FOTOS.get(key);
      if (!origem) { mensagem.ack(); continue; }                               // apagaram antes de eu chegar

      const palavras = (await origem.text()).trim().split(/\s+/).length;
      await env.FOTOS.put(pronto, JSON.stringify({ palavras }));
      console.log("feito:", key);
      mensagem.ack();
    }
  },
};
```

```json wrangler.jsonc
{
  "name": "contador",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "r2_buckets": [{ "binding": "FOTOS", "bucket_name": "fotos" }],
  "queues": {
    "producers": [{ "binding": "FILA", "queue": "chegou-arquivo" }],
    "consumers": [{ "queue": "chegou-arquivo", "max_batch_timeout": 1 }]
  }
}
```

```text no computador, com a fila imitada
recebido
{"palavras":5}
feito: entrada/gato.txt
já feito: entrada/gato.txt
```

O bilhete chegou duas vezes, e o trabalho foi feito **uma**. Filas prometem entregar pelo menos uma vez, e por isso o código confere antes.

## Ligar de verdade

```bash
npx wrangler queues create chegou-arquivo
npx wrangler r2 bucket notification create fotos --event-type object-create --queue chegou-arquivo --prefix entrada/
```

| Opção | Serve para |
| --- | --- |
| `--event-type object-create` | Arquivo novo ou trocado |
| `--event-type object-delete` | Arquivo apagado, também pela regra de vida |
| `--prefix entrada/` | Só dessa pasta |
| `--suffix .pdf` | Só desse tipo |

No arquivo `wrangler.jsonc` não entra nada sobre a regra: ela mora no **balde**. No Worker de produção, some a rota que fazia o papel do R2.

## O laço infinito

Imagine a regra **sem** o prefixo:

**O Worker que se chama sozinho**

```fluxo
Chega foto.png
O Worker grava foto.png.json no mesmo balde
O R2 avisa: chegou foto.png.json
O Worker grava foto.png.json.json
E assim por diante, com a conta subindo
```

Escute `entrada/` e grave em `prontas/`. Ou use dois baldes.

```ramos
O que fazer com a novidade?
Pense no tamanho do trabalho
Segundos de trabalho, uma etapa -> o próprio consumidor da fila
Várias etapas que podem falhar -> a fila começa um Workflow
Redimensionar imagem -> talvez nem precise: Images faz na hora de mostrar
```

> [!nao] A fila tem ritmo
>
> Em dezembro de 2026, uma fila aceita 5.000 mensagens por segundo. Se o seu balde recebe mais que isso, divida em regras com prefixos diferentes, cada uma com a sua fila.

> [!atencao] Arquivo enviado não é arquivo confiável
>
> O bilhete só diz que algo chegou. Confira o tamanho e o tipo real **antes** de processar, e não mova para `prontas/` o que não passou. A [URL assinada](/conceitos/url-assinada-no-r2) garante quem enviou, e não o que há dentro.
