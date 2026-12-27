> [!definicao]
>
> O `<Image>` é um componente do Next.js no lugar do `<img>`. Ele cria a imagem no **tamanho** e no **formato** certos para cada aparelho, e guarda o lugar dela antes de chegar.

> [!analogia] A loja de revelação
>
> Você leva **um** arquivo grande à loja de fotos. Ela imprime 3x4 para o documento, 10x15 para o álbum e um pôster para a parede. Ninguém corta um pôster com tesoura para colocar na carteira. O `Image` é essa loja: você entrega o original e cada tela recebe a cópia do seu tamanho.

```animacao
loja-de-revelacao-nextjs
```

## O jeito mais direto

Importe o arquivo. O Next.js descobre as medidas sozinho:

```tsx app/page.tsx
import Image from "next/image";
import moqueca from "./moqueca.jpg";

export default function Page() {
  return (
    <main>
      <h1>Moqueca</h1>
      <Image
        src={moqueca}
        alt="Moqueca servida na panela de barro"
        sizes="(max-width: 768px) 100vw, 600px"
        placeholder="blur"
        loading="eager"
        fetchPriority="high"
        style={{ width: "100%", maxWidth: 600, height: "auto" }}
      />
    </main>
  );
}
```

O original do teste tem 1600 por 1200 pixels. Pedimos a versão de 640, como um celular faria:

```bash
ls -l public/moqueca.jpg | awk '{print "original:", $5, "bytes"}'
curl -s -o /dev/null -H "Accept: image/webp" -w "%{content_type} %{size_download} bytes\n" \
  "http://localhost:3000/_next/image?url=%2Fmoqueca.jpg&w=640&q=75"
```

```text
original: 409056 bytes
image/webp 65912 bytes
```

Os números dependem da foto. O que importa é que o formato mudou para WebP e o tamanho caiu.

## O que cada propriedade faz

| Propriedade | Para quê |
| --- | --- |
| `alt` | Descreve a foto para quem não a vê. Foto só decorativa: `alt=""` |
| `width` e `height` | A proporção. O navegador guarda o lugar |
| `fill` | A imagem ocupa a caixa em volta, que precisa de `position: relative` |
| `sizes` | Diz a largura que ela terá na tela |
| `placeholder="blur"` | Mostra um borrão enquanto carrega |
| `quality` | De 1 a 100. Só os valores liberados na configuração |

## sizes é a propriedade mais esquecida

O navegador escolhe a cópia **antes** de conhecer o seu CSS. Sem `sizes`, ele imagina que a foto ocupa a tela inteira e baixa uma grande, mesmo para um cartão pequeno. Leia o exemplo acima em voz alta: “em telas de até 768, ela ocupa a largura toda; nas outras, 600 pixels”.

## A foto do topo

Por padrão, toda imagem espera a pessoa rolar até perto dela (`loading="lazy"`). A foto principal, que aparece de cara, não deve esperar. Use `loading="eager"` e `fetchPriority="high"`, só nela.

> [!atencao] priority saiu de cena
>
> Na versão 16, `priority` foi aposentado. Existe também `preload`, que avisa o navegador ainda no `<head>`. Comece com `eager`, que resolve a maioria dos casos.

## Imagens de outro site

O Next.js não aceita qualquer endereço, ou estranhos usariam o seu servidor para redimensionar as fotos deles. Autorize:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [new URL("https://fotos.exemplo.com/pratos/**")],
    qualities: [60, 75],
  },
};

export default nextConfig;
```

Endereço fora da lista responde assim:

```bash
curl -s -w " %{http_code}\n" "http://localhost:3000/_next/image?url=https%3A%2F%2Foutro.com%2Fa.jpg&w=640&q=75"
```

```text
"url" parameter is not allowed 400
```

Para imagem de fora, informe `width` e `height`: não há arquivo local para medir.

## Quando não usar

- **SVG** e ícones: já são leves e não têm “tamanho certo”. Use `<img>` ou o próprio SVG no código.
- **GIF animado**: passa sem ser reduzido. Prefira um [vídeo](/conceitos/videos-no-nextjs).
- **Imagem que exige login**: o otimizador busca a foto **sem** os cookies da pessoa. Use a propriedade `unoptimized`.

> [!nao] Trocar a foto mantendo o nome
>
> A cópia pronta fica guardada por pelo menos 4 horas, e não há botão para limpar. Mude o nome do arquivo, ou importe-o como no exemplo: o nome ganha um código que muda junto com a foto.

> [!atencao] Hospedagem própria
>
> Quem reduz as fotos é o **seu servidor**, e isso gasta processador na primeira vez de cada tamanho. Com muitas fotos, avalie um serviço de imagens, ligado pela opção `loaderFile`.
