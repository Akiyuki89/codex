> [!definicao]
>
> Desde o Next.js 16, o **Turbopack** junta os arquivos do projeto por padrão, no `dev` e no `build`. O **webpack** fazia esse trabalho antes. Quem tem uma função `webpack` no `next.config` precisa traduzir essa configuração ou continuar no antigo.

> [!analogia] O fogão de indução
>
> Você trocou o fogão a gás por um de indução. Quase todas as panelas servem. A de alumínio não esquenta, e precisa de uma nova. Antes de comprar o fogão, a pergunta é: **quais panelas eu tenho?** Aqui, as panelas são os loaders, os apelidos e os plugins.

```animacao
fogao-de-inducao-nextjs
```

## Como saber se é com você

Procure `webpack` no `next.config`. Se não aparecer, acabou: você já está no [Turbopack](/conceitos/turbopack).

Se aparecer, o build para e avisa:

```text
⨯ ERROR: This build is using Turbopack, with a `webpack` config and no `turbopack` config.
   This may be a mistake.
```

Cuidado com um caso: a configuração pode ter vindo de um **pacote** que embrulha o seu `next.config`, como os de análise ou de monitoramento. Nesse caso, atualize o pacote antes de mexer em qualquer coisa.

## A configuração antiga

Este projeto faz duas coisas: importa arquivos `.txt` como texto e troca um módulo por outro.

```ts next.config.ts
import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack(config) {
    config.module.rules.push({ test: /\.txt$/, type: "asset/source" });
    config.resolve.alias["envio"] = path.resolve("lib/envio-de-teste.ts");
    return config;
  },
};

export default nextConfig;
```

```tsx app/page.tsx
import aviso from "@/textos/aviso.txt";
import { enviar } from "envio";

export default function Page() {
  return <p>{`${aviso.trim()} ${enviar("mesa 4")}`}</p>;
}
```

```text textos/aviso.txt
Hoje não abrimos.
```

```ts lib/envio-de-teste.ts
export function enviar(destino: string) {
  return `Enviado para ${destino} (de mentira).`;
}
```

```ts tipos.d.ts
declare module "*.txt" {
  const texto: string;
  export default texto;
}

declare module "envio" {
  export function enviar(destino: string): string;
}
```

## A mesma coisa no Turbopack

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.txt": { type: "text" },
    },
    resolveAlias: {
      envio: "./lib/envio-de-teste.ts",
    },
  },
};

export default nextConfig;
```

Nos dois casos, a página diz a mesma coisa:

```bash
curl -s localhost:3000 | grep -o "<p>.*</p>"
```

```text
<p>Hoje não abrimos. Enviado para mesa 4 (de mentira).</p>
```

## Tabela de tradução

| No webpack | No Turbopack |
| --- | --- |
| `module.rules` com um loader | `turbopack.rules` com `loaders` e `as` |
| `type: "asset/source"` | `type: "text"` |
| `resolve.alias` | `turbopack.resolveAlias` |
| `resolve.extensions` | `turbopack.resolveExtensions` |
| `@import "~pacote/estilo"` no Sass | `@import "pacote/estilo"`, sem o `~` |
| loaders de CSS, PostCSS e Babel | nada: já vem pronto |
| plugins | sem equivalente |

Um loader de verdade, como o que transforma `.svg` em componente, aparece no artigo do [Turbopack](/conceitos/turbopack).

## A panela que não serve

**Plugins** do webpack não rodam no Turbopack. Antes de desistir, veja para que servia o seu:

| O plugin fazia | Troque por |
| --- | --- |
| mostrar o tamanho dos pacotes | [next analyze](/conceitos/analise-dos-pacotes) |
| criar constantes no código | `env` ou variáveis `NEXT_PUBLIC_` |
| copiar arquivos | a pasta `public/` ou um script antes do build |

Se nada servir, fique no webpack por enquanto. Só não deixe a escolha escondida:

```json package.json
{
  "scripts": {
    "dev": "next dev --webpack",
    "build": "next build --webpack"
  }
}
```

> [!sim] Use o mesmo empacotador no dev e no build
>
> Dá para usar um em cada, mas aí um erro pode aparecer só na publicação. Se precisar misturar durante a migração, rode o build de produção no CI a cada mudança.

> [!nao] Calar o erro com turbopack vazio
>
> Escrever `turbopack: {}` faz o build continuar, e a sua função `webpack` passa a ser **ignorada**. Só faça isso se tiver certeza de que ela não serve mais para nada.

> [!atencao] Compare o CSS depois da troca
>
> O Turbopack mantém a ordem em que os arquivos são importados e arredonda números com menos casas. Um estilo que vencia por sorte na ordem pode perder. Abra as telas principais e compare lado a lado.
