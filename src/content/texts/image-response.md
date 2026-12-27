> [!definicao]
>
> Quando você manda um link no WhatsApp, aparece uma **imagem**. Ela é escolhida pelos metadados da página. No Next.js, um arquivo chamado `opengraph-image` cuida disso, e ele pode **desenhar** a imagem com código.

> [!analogia] Convite com o nome
>
> Numa festa com duzentos convidados, ninguém pinta duzentos convites à mão. A gráfica recebe **um modelo** e uma **lista de nomes**, e imprime cada um com o seu. O código é o modelo. O banco de dados é a lista. Cada prato ganha o seu convite.

```animacao
convite-com-nome-nextjs
```

## Comece pelo arquivo pronto

Se uma imagem serve ao site inteiro, coloque `app/opengraph-image.png` e pronto. Para o texto alternativo, crie ao lado `opengraph-image.alt.txt`. Não há código.

```arvore
app/
├── opengraph-image.png        # vale para o site todo
├── opengraph-image.alt.txt
└── pratos/
    └── [id]/
        ├── page.tsx
        └── opengraph-image.tsx  # uma para cada prato
```

## Desenhar uma por prato

```tsx app/pratos/[id]/opengraph-image.tsx
import { ImageResponse } from "next/og";
import { buscarPrato } from "@/lib/pratos";

export const alt = "Prato do Restaurante da Praia";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const prato = await buscarPrato(id);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#b4430d",
          color: "white",
        }}
      >
        <div style={{ fontSize: 96 }}>{prato?.nome ?? "Cardápio"}</div>
        <div style={{ fontSize: 40, marginTop: 24 }}>Restaurante da Praia</div>
      </div>
    ),
    size,
  );
}
```

O Next.js cria o endereço da imagem e escreve as etiquetas sozinho:

```bash
curl -s http://localhost:3000/pratos/1 | grep -oE '<meta property="og:image[^>]*>'
IMAGEM=$(curl -s http://localhost:3000/pratos/1 | grep -oE '/pratos/1/opengraph-image[^"]*' | head -1)
curl -s -o previa.png -w "%{http_code} %{content_type}\n" "http://localhost:3000$IMAGEM"
file previa.png
```

```text
<meta property="og:image" content="https://restaurante.exemplo.com/pratos/1/opengraph-image?d93790ea8b94acb4"/>
<meta property="og:image:type" content="image/png"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta property="og:image:alt" content="Prato do Restaurante da Praia"/>
200 image/png
previa.png: PNG image data, 1200 x 630, 8-bit/color RGBA, non-interlaced
```

O endereço completo veio do `metadataBase`, definido no [layout raiz](/conceitos/metadata-no-nextjs). Sem ele, a prévia pode apontar para `localhost`.

## O que funciona no desenho

O JSX aqui **não vira página**. Um programa chamado Satori o converte em imagem, e ele entende só uma parte do CSS:

- Flexbox, cores, bordas, texto e imagens: sim.
- `display: grid`, animações e classes do Tailwind no `className`: não.
- Um elemento com **mais de um filho** precisa de `display: "flex"`. Esse é o erro mais comum.

Tudo o que você usa, somando fontes e fotos, precisa caber em 500 KB.

## Com a sua fonte

Leia o arquivo uma vez, fora da função. Aceita `ttf`, `otf` e `woff`, mas **não** `woff2`:

```tsx exemplos/imagem-com-fonte.tsx
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

const fonte = await readFile(join(process.cwd(), "assets/Marca-Bold.ttf"));

export default function Image() {
  return new ImageResponse(<div style={{ display: "flex", fontSize: 96 }}>Cardápio</div>, {
    width: 1200,
    height: 630,
    fonts: [{ name: "Marca", data: fonte, weight: 700, style: "normal" }],
  });
}
```

## Quando ela é feita

Na hora do pedido, no exemplo acima. Para sair pronta do build, o arquivo da **imagem** precisa da sua própria lista. A da página não vale para ele:

```tsx exemplos/imagem-pronta.tsx
export function generateStaticParams() {
  return [{ id: "1" }, { id: "2" }];
}
```

Coloque a função no `opengraph-image.tsx`, como nas [páginas](/conceitos/generate-static-params).

> [!nao] Colocar muito texto
>
> A imagem aparece pequena no celular. Título grande, uma linha de apoio e a marca bastam.

> [!atencao] Página com openGraph.images
>
> Se a página define `openGraph.images` nos metadados, esse valor **vence** o arquivo `opengraph-image`. Está vendo a imagem errada? Procure por ali.
