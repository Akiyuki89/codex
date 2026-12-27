> [!definicao]
>
> O **`next.config.ts`** é o arquivo de **configuração** do Next.js. Ele exporta um objeto, e cada propriedade liga, desliga ou ajusta um comportamento.

> [!analogia] O quadro de luz
>
> Fica num canto, quase ninguém mexe, e cada chave tem uma etiqueta: chuveiro, tomadas, jardim. Você não vai ao quadro para acender o abajur. Vai quando quer mudar como a **casa inteira** funciona.

```animacao
quadro-de-luz-nextjs
```

## O arquivo que vem no projeto

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
```

O tipo `NextConfig` faz o editor completar os nomes e avisar de erro de digitação. As duas chaves já ligadas são o [modelo atual de cache](/conceitos/cache-components) e o [pré-carregamento parcial](/conceitos/partial-prefetching). O projeto criado com Tailwind traz ainda uma regra do [Turbopack](/conceitos/turbopack).

## As chaves mais usadas

| Opção | O que faz |
| --- | --- |
| `cacheComponents` | Liga o modelo atual de cache e a casca estática |
| `images` | Diz de quais sites o [`next/image`](/conceitos/next-image) pode buscar fotos |
| `redirects`, `rewrites`, `headers` | [Regras de rota](/conceitos/regras-de-rota-no-next-config) |
| `output` | Formato do build: [`"standalone"`](/conceitos/nextjs-em-servidor-proprio) ou [`"export"`](/conceitos/exportacao-estatica-no-nextjs) |
| `typedRoutes` | [Links conferidos](/conceitos/typescript-no-nextjs) pelo TypeScript |
| `reactCompiler` | Liga o [React Compiler](/conceitos/react-compiler-no-nextjs) |
| `basePath` | Põe o site inteiro dentro de `/uma-pasta` |
| `transpilePackages` | Traduz pacotes do seu monorepo que chegam em TypeScript puro |

São mais de setenta. Ninguém decora: consulte quando precisar.

## Valores que mudam conforme a fase

O arquivo pode exportar uma **função**. Ela recebe a fase em que o Next.js está:

```ts next.config.ts
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function config(fase: string): NextConfig {
  const programando = fase === PHASE_DEVELOPMENT_SERVER;

  return {
    cacheComponents: true,
    partialPrefetching: true,
    poweredByHeader: programando,
  };
}
```

Aqui, o cabeçalho `X-Powered-By: Next.js` só aparece enquanto você programa.

## Opções experimentais

Algumas ficam dentro de `experimental`:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    typedEnv: true,
  },
};

export default nextConfig;
```

O nome é um aviso honesto: a opção pode mudar de nome, de comportamento ou sumir. Use para testar, e leia as notas da versão antes de atualizar.

## Erro comum: a chave escrita errada

Uma opção que não existe **não derruba** o projeto. O Next.js escreve um aviso no terminal e segue. Por isso, quando algo “não funciona”, leia as primeiras linhas do terminal:

```text
⚠ Invalid next.config.ts options detected: 
⚠     Unrecognized key(s) in object: 'typedRoute'
```

> [!atencao] Nada de segredo em env
>
> Existe uma opção chamada `env`. Tudo o que você coloca nela é **escrito dentro do JavaScript** enviado ao navegador. Para senhas e chaves, use os [arquivos `.env`](/conceitos/variaveis-de-ambiente-no-nextjs).
