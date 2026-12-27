> [!definicao]
>
> O **bundle** (“pacote”) é o JavaScript que o navegador baixa para a página funcionar. O **`next analyze`** desenha um mapa dele: cada retângulo é um módulo, e a área é o peso.

> [!analogia] A conta de luz por aparelho
>
> A conta veio alta. Só com o total, você culparia a televisão. Um medidor em cada tomada mostra a verdade: é o **chuveiro**. O `next analyze` é o medidor por tomada do seu site.

```animacao
conta-de-luz-nextjs
```

## Abra o mapa

```bash
npx next analyze
```

O Next.js analisa o projeto e abre um mapa interativo no navegador. Nele, filtre por rota e por **cliente**: o código do servidor não pesa para quem visita. Clique em um retângulo grande para ver a **corrente de imports**, isto é, qual arquivo seu puxou aquele pacote.

> [!atencao] Sumiu do next build
>
> Até a versão 15, o `next build` mostrava uma coluna *First Load JS*. A versão 16 a retirou. Use o `next analyze`.

## Um caso medido

Este script soma o JavaScript que uma página pede ao abrir, já comprimido:

```js medir.mjs
import { gzipSync } from "node:zlib";

const site = "http://localhost:3000";
const html = await (await fetch(site + process.argv[2])).text();
const arquivos = new Set(html.match(/\/_next\/static\/chunks\/[^"\\]+\.js/g));

let total = 0;
for (const arquivo of arquivos) {
  const codigo = Buffer.from(await (await fetch(site + arquivo)).arrayBuffer());
  total += gzipSync(codigo).length;
}
console.log(process.argv[2], Math.round(total / 1024), "KB");
```

A primeira página confere o telefone com o Zod **no navegador**:

```tsx components/telefone-com-zod.tsx
"use client";

import { useState } from "react";
import * as z from "zod";

const Telefone = z.string().regex(/^\d{10,11}$/);

export function TelefoneComZod() {
  const [valor, setValor] = useState("");
  const ok = Telefone.safeParse(valor).success;
  return (
    <label>
      Telefone <input value={valor} onChange={(e) => setValor(e.target.value)} />
      {ok ? " certo" : " só números, com DDD"}
    </label>
  );
}
```

A segunda deixa o próprio HTML conferir. O Zod continua na [Server Action](/conceitos/validacao-no-nextjs), onde não pesa para ninguém:

```tsx components/telefone-leve.tsx
export function TelefoneLeve() {
  return (
    <label>
      Telefone <input name="telefone" pattern="\d{10,11}" title="Só números, com DDD" />
    </label>
  );
}
```

```bash
node medir.mjs /com-zod
node medir.mjs /leve
```

```text
/com-zod 202 KB
/leve 173 KB
```

A diferença é o peso do Zod mais o componente. O restante é o React e o Next.js, que toda página usa.

## Os cortes que mais rendem

1. **Leve para o servidor.** Formatar data, destacar código, converter Markdown: em um [Server Component](/conceitos/server-components), a biblioteca não vai para o navegador.
2. **Desça o `"use client"`.** Quanto mais alto ele está, mais código ele arrasta. Marque só [o botão, e não a página](/conceitos/use-client).
3. **Adie o que é raro** com o [`next/dynamic`](/conceitos/next-dynamic).
4. **Avise sobre pacotes com muitas saídas**, como os de ícones:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    optimizePackageImports: ["meus-icones"],
  },
};

export default nextConfig;
```

Vários já são tratados sem configuração: `lucide-react`, `date-fns`, `lodash-es`, `recharts` e outros.

## Antes e depois

Guarde uma foto do estado atual, mude o código e compare:

```bash
npx next analyze --output --snapshot antes
npx next analyze export --snapshot antes > antes.jsonl
```

A primeira linha grava os dados em `.next/diagnostics/analyze`, sem abrir o navegador. A segunda gera um texto com um módulo por linha, bom para scripts.

## Erro comum: um arquivo que reexporta tudo

Um `components/index.ts` que reexporta cinquenta componentes parece prático. Se um deles é pesado, importar qualquer outro pode trazê-lo junto. Importe direto do arquivo: `@/components/botao`.

> [!atencao] Projeto com webpack
>
> O `next analyze` só entende o Turbopack. Se o seu projeto ainda usa webpack, o pacote `@next/bundle-analyzer` faz um mapa parecido, com `ANALYZE=true next build --webpack`.
