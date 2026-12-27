> [!definicao]
>
> O Next.js não tem um componente de vídeo. Você usa as etiquetas do HTML: `<video>` para um arquivo seu e `<iframe>` para um player de fora. O cuidado é **não baixar antes da hora**.

> [!analogia] A capa do DVD
>
> Na locadora, a estante mostra **capas**. Você anda por cem filmes olhando só papel. O disco sai da gaveta **depois** que você escolhe um. Imagine se os cem filmes começassem a passar ao mesmo tempo, assim que você entrasse.

```animacao
capa-do-dvd-nextjs
```

## Um arquivo seu

```tsx app/receita/video-da-receita.tsx
export function VideoDaReceita() {
  return (
    <video
      controls
      preload="none"
      poster="/videos/moqueca.jpg"
      width={1280}
      height={720}
      style={{ width: "100%", height: "auto" }}
    >
      <source src="/videos/moqueca.mp4" type="video/mp4" />
      <track src="/videos/moqueca.vtt" kind="captions" srcLang="pt-BR" label="Português" default />
      Seu navegador não toca vídeos.
    </video>
  );
}
```

- `preload="none"` impede o download até o *play*.
- `poster` é a capa.
- `width` e `height` guardam o lugar.
- `<track>` traz a legenda, para quem não ouve e para quem está no ônibus sem fone.

## Vídeo de fundo

```tsx app/receita/fundo.tsx
export function Fundo() {
  return (
    <video autoPlay muted loop playsInline aria-hidden="true" poster="/videos/fogo.jpg">
      <source src="/videos/fogo.mp4" type="video/mp4" />
    </video>
  );
}
```

Os navegadores bloqueiam vídeo **com som** que começa sozinho. Sem `muted`, ele não toca. Sem `playsInline`, o iPhone abre em tela cheia. Mantenha o arquivo curto, porque este baixa sempre.

## YouTube e outros

O `<iframe>` de um player traz bastante JavaScript, mesmo que ninguém aperte o *play*. Mostre a capa e troque no clique:

```tsx app/receita/video-de-fora.tsx
"use client";

import Image from "next/image";
import { useState } from "react";

type Props = { id: string; titulo: string; capa: string };

export function VideoDeFora({ id, titulo, capa }: Props) {
  const [tocando, setTocando] = useState(false);
  const caixa = { position: "relative", aspectRatio: "16 / 9", width: "100%" } as const;

  if (tocando) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
        title={titulo}
        allow="autoplay; encrypted-media"
        allowFullScreen
        style={{ ...caixa, border: 0 }}
      />
    );
  }
  return (
    <button onClick={() => setTocando(true)} aria-label={`Assistir: ${titulo}`} style={caixa}>
      <Image src={capa} alt="" fill sizes="100vw" style={{ objectFit: "cover" }} />
    </button>
  );
}
```

```tsx app/receita/page.tsx
import { Fundo } from "./fundo";
import { VideoDaReceita } from "./video-da-receita";
import { VideoDeFora } from "./video-de-fora";

export default function Page() {
  return (
    <main>
      <Fundo />
      <VideoDaReceita />
      <VideoDeFora id="abc123" titulo="Moqueca em 5 minutos" capa="/videos/moqueca.jpg" />
    </main>
  );
}
```

Conferimos o HTML que chega: o player de fora ainda não está lá.

```bash
curl -s http://localhost:3000/receita | grep -c "youtube-nocookie"
```

```text
0
```

## Onde guardar

| Vídeo | Lugar |
| --- | --- |
| Alguns segundos, para enfeitar | `public/`, bem comprimido |
| Minutos, para muita gente | Serviço de vídeo ou armazenamento com CDN |

Um serviço de vídeo entrega cópias em várias qualidades e troca de uma para outra conforme a internet da pessoa. A pasta `public` entrega o mesmo arquivo a todos.

> [!nao] Usar GIF para uma animação longa
>
> O mesmo clipe em MP4 costuma ficar bem menor. Use `<video autoPlay muted loop playsInline>`.

> [!atencao] O vídeo que empurra a página
>
> Sem medidas, a caixa nasce com altura zero e cresce quando o vídeo chega. O texto desce debaixo do dedo da pessoa. `aspect-ratio` resolve, inclusive no `<iframe>`.
