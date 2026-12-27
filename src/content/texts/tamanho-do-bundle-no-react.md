> [!definicao]
>
> O **bundle** é o pacote de JavaScript que o build gera a partir do seu código **e das bibliotecas**. Quanto maior, mais a pessoa espera para a página funcionar.

> [!analogia] A mochila da escola
>
> Levar os livros do ano inteiro todos os dias acaba com as costas. O aluno esperto olha o horário e leva **só os cadernos de hoje**. O resto fica no armário, e ele busca se precisar.

```animacao
mochila-da-escola-react
```

## Leia o que o Vite já mostra

O `npm run build` termina com uma lista. Esta é de uma página com um botão que abre um relatório, e o relatório usa o Zod:

```text
dist/index.html                  0.15 kB │ gzip:  0.14 kB
dist/assets/index-C6LZj-mr.js  284.96 kB │ gzip: 87.78 kB
```

- **O primeiro número** é o que o aparelho precisa ler e executar.
- **`gzip`** é o que passa pela rede, comprimido.

Uma página com React e um parágrafo já tem 218 kB, ou 68 kB comprimidos. É o seu ponto de partida.

## Leve só o caderno de hoje

Quase ninguém abre o relatório, e todos o baixam. O [`lazy`](/conceitos/suspense-e-lazy-loading) o separa:

```tsx App.tsx
import { lazy, Suspense, useState } from "react";

const Relatorio = lazy(() => import("./Relatorio"));

export function App() {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <button onClick={() => setAberto(true)}>Relatório</button>
      <Suspense fallback={<p>Abrindo…</p>}>{aberto && <Relatorio />}</Suspense>
    </>
  );
}
```

```text
dist/index.html                      0.15 kB │ gzip:  0.14 kB
dist/assets/Relatorio-CyIfTRyY.js   66.31 kB │ gzip: 19.62 kB
dist/assets/index-CWKV15x4.js      220.23 kB │ gzip: 69.14 kB
```

A entrada encolheu 18 kB comprimidos, e o relatório só desce no primeiro clique. Comece pelas **rotas**: cada página vira um arquivo.

## Uma função ou a biblioteca toda?

O mesmo resultado, com dois jeitos de importar do `lodash`:

| Código | Bundle, com gzip |
| --- | --- |
| `import _ from "lodash"` | 93,34 kB |
| `import capitalize from "lodash/capitalize"` | 69,53 kB |

Foram 24 kB para deixar uma letra maiúscula. O build descarta o que ninguém usa, e isso se chama ***tree shaking***: sacudir a árvore para as folhas secas caírem. Só que ele depende de a biblioteca ser feita em módulos separados, com `import` e `export`. O `lodash` antigo é um bloco só, e não solta folhas.

## Veja o que há dentro

```bash
npm install -D rollup-plugin-visualizer
```

```ts vite.config.ts
import react from "@vitejs/plugin-react";
import { visualizer } from "rollup-plugin-visualizer";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), visualizer({ filename: "bundle.html", gzipSize: true })],
});
```

Depois do build, abra o `bundle.html`. Cada retângulo é um arquivo, e o tamanho dele é o peso. As surpresas costumam ser três:

- **Uma biblioteca grande para algo pequeno**, como uma de datas para mostrar um dia. O `Intl.DateTimeFormat` já vem no navegador.
- **A mesma biblioteca em duas versões**, porque dois pacotes pedem versões diferentes. `npm ls nome-do-pacote` mostra quem.
- **Um pacote de ícones inteiro** por causa de três ícones.

## O aviso dos 500 kB

O Vite avisa quando um arquivo passa de 500 kB. O `build.chunkSizeWarningLimit` aumenta o limite e **só cala o aviso**. O conserto é dividir.

> [!sim] Antes de instalar
>
> Pergunte: “o navegador já faz isso?”. Depois, olhe o tamanho em um site como o Bundlephobia. É mais fácil não colocar do que tirar.

> [!nao] Dividir tudo em pedacinhos
>
> Cada arquivo é uma viagem à rede. Um botão separado custa mais do que pesa. E nunca adie o que aparece no topo da página.

> [!atencao] O peso continua depois do download
>
> Uma imagem de 200 kB baixa e aparece. Já 200 kB de JavaScript baixam **e ainda precisam ser lidos e executados**, o que em um celular simples demora bem mais do que no seu computador. Por isso, quilobyte de JavaScript é o mais caro da página.
