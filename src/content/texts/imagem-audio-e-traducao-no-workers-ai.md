> [!definicao]
>
> Além de escrever, o Workers AI tem modelos que **ouvem** (transformam fala em texto), **falam**, **desenham**, **descrevem fotos** e **traduzem**. A chamada é sempre `env.AI.run`. Mudam o nome do modelo, o que você manda e **como é cobrado**.

> [!analogia] As mesas da gráfica rápida
>
> Numa mesa, você entrega uma fita e recebe a folha digitada. Na outra, descreve um cartaz e sai com ele impresso. Na terceira, traduzem a carta. Uma cobra **por minuto de fita**, outra por tamanho do papel, outra por página. Quem confunde as mesas paga o preço errado.

```animacao
mesas-da-grafica-cloudflare
```

## O que mandar e o que volta

| Tarefa | Modelo | Entra | Sai |
| --- | --- | --- | --- |
| Áudio para texto | `@cf/openai/whisper-large-v3-turbo` | Áudio em base64 | `text` |
| Texto para imagem | `@cf/black-forest-labs/flux-1-schnell` | `prompt` | `image`, em base64 |
| Tradução | `@cf/meta/m2m100-1.2b` | `text`, `source_lang`, `target_lang` | `translated_text` |
| Texto para voz | `@cf/deepgram/aura-2-es` | `text` | Áudio MP3 |

Em dezembro de 2026, a lista de voz da Deepgram no Workers AI tem inglês e espanhol, e não português. Confira o catálogo: ele muda todo mês.

## Transcrever um recado de voz

```js index.js
import { Buffer } from "node:buffer";

export default {
  async fetch(request, env) {
    const tamanho = Number(request.headers.get("content-length"));
    if (!tamanho || tamanho > 5_000_000) return new Response("até 5 MB\n", { status: 413 });

    const audio = Buffer.from(await request.arrayBuffer()).toString("base64");
    const { text } = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio, language: "pt" });

    const { translated_text } = await env.AI.run("@cf/meta/m2m100-1.2b", {
      text, source_lang: "portuguese", target_lang: "english",
    });
    return Response.json({ ouvi: text, em_ingles: translated_text });
  },
};
```

```text dois modelos em sequência, com respostas de mentira
{"ouvi":"Quero duas canecas azuis.","em_ingles":"I want two blue mugs."}
pedido para @cf/openai/whisper-large-v3-turbo | campos: audio, language
pedido para @cf/meta/m2m100-1.2b | campos: text, source_lang, target_lang
```

Diga o idioma em `language`. Sem isso, o modelo adivinha, e um áudio curto em português pode virar espanhol.

## Gerar uma imagem

```js trecho
const { image } = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
  prompt: "caneca azul sobre mesa de madeira, luz da manhã, foto de produto",
});
const bytes = Uint8Array.from(atob(image), (c) => c.charCodeAt(0));
await env.ALBUM.put(`geradas/${id}.jpg`, bytes, { httpMetadata: { contentType: "image/jpeg" } });
```

A imagem volta como **texto em base64**, que ocupa um terço a mais. Converta e guarde no [R2](/conceitos/enviar-e-baixar-no-r2). Não devolva o base64 dentro do HTML.

## Quanto custa cada uma

Preços da tabela de **dezembro de 2026**:

```js conta.mjs
const usos = {
  "transcrever 10 h de áudio (whisper turbo)": 600 * 0.0005,
  "transcrever 10 h de áudio (nova-3)": 600 * 0.0052,
  "traduzir 100 páginas (m2m100, 600 tokens cada)": (100 * 600 * 2 / 1e6) * 0.342,
  "gerar 1.000 imagens 1024x1024 (flux-1-schnell, 4 passos)": 1000 * (4 * 0.0000528 + 4 * 0.0001056),
  "falar 100 mil letras (aura-2)": 100 * 0.03,
};
for (const [uso, preco] of Object.entries(usos)) console.log("US$", preco.toFixed(2).padStart(5), "|", uso);
```

```text sem descontar a cota grátis do dia
US$  0.30 | transcrever 10 h de áudio (whisper turbo)
US$  3.12 | transcrever 10 h de áudio (nova-3)
US$  0.04 | traduzir 100 páginas (m2m100, 600 tokens cada)
US$  0.63 | gerar 1.000 imagens 1024x1024 (flux-1-schnell, 4 passos)
US$  3.00 | falar 100 mil letras (aura-2)
```

Dois modelos para a mesma tarefa podem custar dez vezes mais ou menos. O caro costuma errar menos nomes e números. Compare com **áudios seus**, e não com a propaganda.

## Fazer depois, e não na hora

Uma hora de áudio leva tempo, e a pessoa não vai esperar com a página aberta:

**Um áudio longo**

```fluxo
O arquivo vai direto ao R2, com URL assinada
O aviso do R2 entra numa fila
O consumidor pega o áudio e chama o modelo
O texto é gravado no D1
A pessoa vê "pronto" na próxima visita
```

```ramos
Preciso mesmo de IA?
Veja se há um caminho mais certo
Traduzir os botões do site -> não: traduza uma vez e guarde
Redimensionar ou cortar foto -> não: Images faz
Legendar um vídeo no Stream -> o Stream já gera legendas
Entender recados de voz de clientes -> sim
```

> [!nao] Voz é dado pessoal
>
> Uma gravação identifica alguém. Diga antes que o áudio será transcrito, apague o arquivo quando não precisar mais e não mande o que não é necessário. Veja [LGPD na Cloudflare](/conceitos/lgpd-na-cloudflare).

> [!atencao] Mostre que foi uma máquina
>
> Transcrição erra nome, valor e telefone. Tradução automática erra ironia. Escreva "gerado automaticamente" ao lado e deixe a pessoa **corrigir**.
