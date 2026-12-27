> [!definicao]
>
> **Turbopack** é o **empacotador** (*bundler*) do Next.js. Ele pega os seus arquivos `.tsx`, `.css` e os pacotes do npm, traduz e **junta** tudo em arquivos prontos para o navegador.

> [!analogia] A mala de viagem
>
> Você não leva o guarda-roupa: escolhe, dobra e **encaixa** o que vai usar. E se, na véspera, trocar só a blusa, não desfaz a mala inteira. Tira uma, põe outra. O Turbopack faz a mala assim: leva o que a viagem pede e mexe só no que mudou.

```animacao
mala-de-viagem-nextjs
```

## Por que é preciso empacotar

O navegador não entende TypeScript nem JSX. E, se ele tivesse de baixar cada arquivo do projeto e dos pacotes, faria centenas de pedidos. O empacotador resolve os dois problemas:

**Do seu código ao navegador**

```fluxo
Você escreve: page.tsx, botao.tsx, estilo.css
O Turbopack traduz: TypeScript e JSX viram JavaScript
Junta e divide: cada página recebe só a sua parte
Encolhe: tira espaços e nomes compridos
O navegador baixa: poucos arquivos, pequenos
```

## Três ideias que o deixam ágil

- **Sob demanda.** Em `next dev`, ele prepara a página que você **abriu**. As outras esperam a vez.
- **Incremental.** Cada pedaço de trabalho fica anotado. Mudou um arquivo, só o que depende dele é refeito.
- **Memória em disco.** As anotações ficam em `.next/`. Feche o terminal, abra amanhã, e ele continua de onde parou.

Ele é escrito em [Rust](/tecnologias/rust), uma linguagem compilada que usa bem os vários núcleos do processador.

## Você já está usando

Não há nada a ligar. O nome aparece entre parênteses quando o servidor sobe:

```text
▲ Next.js 16.5.3 (Turbopack)
```

Se um tutorial manda escrever `next dev --turbopack`, ele é de antes da versão 16. A opção não faz mais falta.

## Ajustes no next.config.ts

A maioria dos projetos não precisa. Um uso comum é ensinar o Turbopack a tratar um tipo de arquivo com um **loader**, um tradutor feito para o webpack. Este transforma `.svg` em componente React:

```bash
npm install --save-dev @svgr/webpack
```

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.svg": {
        loaders: ["@svgr/webpack"],
        as: "*.js",
      },
    },
  },
};

export default nextConfig;
```

Nem todo loader funciona, e **plugins** do webpack não funcionam.

## Voltar ao webpack

Se um pacote seu depende de um plugin, peça o empacotador antigo:

```bash
npx next dev --webpack
npx next build --webpack
```

O caminho para sair dele está em [Do webpack para o Turbopack](/conceitos/webpack-para-turbopack).

## Quando algo parece velho

Raro, mas acontece: você corrige um erro, e ele continua na tela. Pare o servidor, apague a pasta e ligue de novo:

```bash
rm -rf .next
npm run dev
```

> [!atencao] Ele não confere tipos
>
> O Turbopack apenas **remove** os tipos do TypeScript para ser ágil. Um erro de tipo não aparece no `next dev`: aparece no editor, no `npx tsc --noEmit` e no `next build`.
