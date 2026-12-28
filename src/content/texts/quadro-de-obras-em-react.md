> [!definicao]
>
> Um **quadro kanban** mostra o trabalho em colunas. Cada cartão é um serviço, e ele anda da esquerda para a direita até ficar pronto. O nosso cuida de **dez mil serviços** de uma construtora e é usado por muita gente ao mesmo tempo, inclusive dentro da obra, onde o sinal some.

> [!analogia] O quadro na parede do canteiro
>
> No canteiro há um quadro com papéis presos por ímãs. O mestre muda um papel de coluna com a mão, **na hora**. Ele não telefona para o escritório pedindo licença. No fim do dia, alguém passa a limpo. O nosso quadro funciona assim: primeiro a mão, **depois o escritório**.

```animacao
papel-na-parede-react
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Volume | Dez mil cartões no HTML deixam tudo lento | Só existe no HTML o que cabe na tela |
| Arrasto | Cada movimento do mouse renderiza o quadro todo | O estado fica fora do React e avisa só quem mudou |
| Falta de sinal | A mudança some quando a página fecha | Uma fila gravada no aparelho |
| Conflito | Duas pessoas mudam o mesmo cartão, e uma apaga a outra | O servidor compara com o que cada pessoa viu |
| Arrependimento | “Soltei no lugar errado” | Desfazer e refazer, que também passam pela fila |

## O caminho de uma mudança

**Do dedo ao servidor**

```fluxo
A pessoa solta o cartão em outra coluna
A tela muda na hora
A mudança é gravada no aparelho
A fila tenta entregar, quantas vezes for preciso
O servidor aceita ou diz que há conflito
As outras telas recebem só o cartão que mudou
```

A tela **não espera** o servidor. Isso se chama *atualização otimista*: apostamos que vai dar certo e sabemos voltar atrás se não der.

## As pastas

```arvore
quadro-de-obras/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── public/
│   └── sw.js  # abre sem internet
├── src/
│   ├── dominio/  # as regras, sem React
│   ├── aplicacao/  # a loja e a fila
│   ├── infra/  # rede, disco, relógio
│   ├── ui/  # os componentes
│   └── main.tsx  # encaixa as peças
├── servidor/  # uma API pequena, em Node.js
├── testes/
└── medir/  # antes e depois
```

O servidor existe para o projeto rodar de verdade. Ele guarda tudo na memória e volta ao começo quando reinicia.

## Preparar

Você precisa do Node.js 24 ou mais novo. Crie as pastas e estes quatro arquivos:

```json package.json
{
  "name": "quadro-de-obras",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "dev": "node servidor/main.ts & vite",
    "build": "tsc && vite build",
    "start": "node servidor/main.ts",
    "test": "node --test 'testes/*.test.ts'",
    "medir": "vite build --mode ingenua && node medir/medir.ts"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@babel/core": "^8.1.9",
    "@rolldown/plugin-babel": "^0.3.2",
    "@types/node": "^26.6.12",
    "@types/react": "^19.3.4",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.4.0",
    "babel-plugin-react-compiler": "^1.0.0",
    "playwright": "^1.66.1",
    "typescript": "^7.1.2",
    "vite": "^8.4.6"
  }
}
```

```ts vite.config.ts
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  server: { proxy: { '/api': 'http://127.0.0.1:4000' } }, // só para `npm run dev`
  build:
    mode === 'ingenua'
      ? { outDir: 'dist-ingenua', rolldownOptions: { input: 'ingenua.html' } } // só para medir
      : { outDir: 'dist' },
}))
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "types": ["node", "vite/client"],
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true
  }
}
```

```html index.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>Quadro de obras</title>
  </head>
  <body>
    <div id="raiz"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

```bash
npm install
npm run dev
```

No navegador entram **só o React e o react-dom**. A lista virtualizada, o arrasto e a fila são nossos, para você ver como funcionam por dentro. O `vite.config.ts` liga o [React Compiler](/conceitos/react-compiler), que memoriza os componentes sozinho.

## Aonde queremos chegar

Medimos duas versões com dez mil cartões e o processador quatro vezes mais lento, para lembrar um celular comum:

| Situação | Ingênua | Rápida |
| --- | --- | --- |
| Abrir o quadro | cerca de 2,3 s | cerca de 0,4 s |
| Nós na página | 80 mil | 716 |
| Trabalho a cada movimento do mouse | cerca de 70 ms | cerca de 8 ms |

A tela troca de imagem a cada 16 ms. Quem gasta 70 ms por movimento perde quatro imagens seguidas, e o cartão anda aos pulos. [No último artigo](/conceitos/quadro-de-obras-em-react-desempenho-e-entrega) você repete a medição.

> [!atencao] Leia na ordem
>
> Cada artigo resolve um perigo e mostra os arquivos inteiros. O `npm run dev` só mostra o quadro quando todos estiverem no lugar.
