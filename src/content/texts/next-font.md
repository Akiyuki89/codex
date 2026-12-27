> [!definicao]
>
> O **next/font** cuida das fontes do site. Ele guarda o arquivo da fonte **junto com o seu site** e evita que o texto mude de tamanho quando ela chega.

> [!analogia] Levar os talheres ao acampamento
>
> No acampamento, você pode contar com os talheres do vizinho de barraca. Toda refeição começa com uma caminhada até lá, e ele fica sabendo a que horas você come. Ou pode **levar os seus** na mochila. O next/font faz a mala: pega a fonte antes da viagem e leva junto.

```animacao
talheres-na-mochila-nextjs
```

## Uma fonte do Google

```tsx app/layout.tsx
import { Bitter } from "next/font/google";
import "./globals.css";

const bitter = Bitter({
  subsets: ["latin"],
  variable: "--fonte-titulo",
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={bitter.variable}>
      <body>{children}</body>
    </html>
  );
}
```

```css app/globals.css
body {
  font-family: system-ui, sans-serif;
}

h1,
h2 {
  font-family: var(--fonte-titulo), serif;
}
```

- `subsets: ["latin"]` traz as letras do português, com acentos, e deixa de fora alfabetos que você não usa.
- `variable` cria uma variável CSS. Para aplicar a fonte direto, sem variável, use `className={bitter.className}`.

Olhe a resposta do servidor, os cabeçalhos e o HTML:

```bash
curl -s -I http://localhost:3000 | grep -i "^link"
curl -s http://localhost:3000 | grep -c "fonts.googleapis.com"
```

```text
link: </_next/static/media/cfd716a984e35d0b-s.p.0y5x2yv5t_t3-.woff2>; rel=preload; as="font"; crossorigin=""; type="font/woff2"
0
```

O cabeçalho `Link` manda o navegador baixar a fonte logo no início, e o endereço é do **seu** site. O zero é o número de linhas do HTML que citam o Google. É mais rápido e mais discreto com quem visita.

> [!atencao] O build precisa de internet
>
> Ele baixa a fonte nessa hora. Num servidor de build sem acesso à rede, use um arquivo local.

## Uma fonte sua

```tsx exemplos/marca.tsx
import localFont from "next/font/local";

export const marca = localFont({
  src: "./marca.woff2",
  variable: "--fonte-marca",
  weight: "100 900",
});
```

O caminho é contado a partir do arquivo onde você escreveu isto. `weight: "100 900"` diz que a fonte é **variável**: um arquivo só, com todos os pesos.

## Com Tailwind

Ligue a variável ao tema, no CSS:

```css exemplos/tema.css
@theme inline {
  --font-titulo: var(--fonte-titulo);
}
```

E use a classe `font-titulo`.

## Por que o texto não pula

Uma fonte pode ser mais larga que a outra. Sem cuidado, o texto aparece com a provisória, a certa chega e o parágrafo cresce uma linha. O Next.js cria uma fonte provisória **ajustada** nas medidas da sua. A troca acontece, e quase nada se mexe.

> [!nao] Chamar a fonte em cada componente
>
> Cada chamada gera uma cópia. Crie num lugar só (o layout, ou um `fontes.ts`) e importe de lá.

> [!nao] Carregar seis pesos de uma fonte comum
>
> Cada peso é um arquivo. Escolha uma fonte variável, ou fique com dois pesos.

> [!atencao] Fonte só numa parte do site
>
> Chame a fonte no layout **daquela parte**. O navegador só a baixa nas rotas que passam por ali.
