> [!definicao]
>
> Um **tocador de música** parece uma tela pequena, mas nunca fica parado. O ponteiro anda, a capa gira, a pessoa troca de tema no meio da canção. É um bom lugar para aprender o que o Styled Components cobra **enquanto a página está viva**.

> [!analogia] O DJ e a luz da festa
>
> Um bom DJ muda a luz do salão de azul para vermelho **sem parar a música** e sem pedir que ninguém troque de roupa. Um DJ ruim acende tudo, manda a pista esvaziar, pinta as paredes e recomeça. Trocar de tema recriando o estilo de cada peça é a segunda festa.

```animacao
dj-e-a-luz-styled
```

## Os cinco perigos

O Styled Components escreve CSS **durante a execução**: quando uma peça aparece, ele calcula o estilo, cria uma classe e a coloca na página. Isso é prático e tem preço.

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Valor que muda sem parar | Cada passo do ponteiro cria uma classe nova | O valor vai numa variável CSS |
| Tema trocado ao vivo | Todas as peças recalculam o estilo | O tema também é feito de variáveis |
| Página que pisca | O HTML chega sem roupa e se veste depois | O servidor manda o estilo junto |
| Peça que manda na página | O botão traz uma margem que só servia numa tela | Peça não decide posição |
| Movimento demais | Disco girando dá enjoo em algumas pessoas | Só se move para quem não pediu sossego |

Há um sexto, que não é de código. A biblioteca é mantida quase toda por **uma pessoa**. O [último artigo](/conceitos/tocador-em-styled-components-testes-e-entrega) conta o estado dela hoje e quando escolher outra.

## As pastas

```arvore
tocador/
├── package.json
├── tsconfig.json
├── src/
│   ├── nucleo/  # as regras do tocador
│   │   ├── fila.ts
│   │   └── tocador.ts
│   ├── estilo/  # tema e movimento
│   ├── pecas/  # botão, barra, capa, pilha
│   ├── telas/  # quem junta e posiciona
│   └── navegador/  # som e entrada
├── servidor/
├── ferramentas/
│   └── construir.js
├── testes/
└── medir/
```

## Preparar

```json package.json
{
  "name": "tocador",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "construir": "node ferramentas/construir.js",
    "iniciar": "npm run construir && node dist/servidor.js",
    "tipos": "tsc --noEmit",
    "test": "node ferramentas/construir.js --desenvolvimento && node --test testes/*.test.ts",
    "medir": "node ferramentas/construir.js && NODE_ENV=production node medir/medir.ts"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "styled-components": "^6.7.0"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "@types/react": "^19.2.0",
    "@types/react-dom": "^19.2.0",
    "esbuild": "^0.28.2",
    "playwright": "^1.66.1",
    "typescript": "^7.1.2"
  }
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "es2024",
    "lib": ["es2024", "dom", "dom.iterable"],
    "module": "esnext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "types": ["node"]
  },
  "include": ["src", "servidor", "testes", "medir"]
}
```

```bash
npm install
npx playwright install chromium
npm run iniciar
```

Abra `http://127.0.0.1:4000`. Não há arquivo de música: o servidor inventa uma melodia curta para cada faixa.

## Aonde queremos chegar

Mil músicas na fila, processador freado para um quarto da velocidade:

| Trabalho | Primeira ideia | Este projeto |
| --- | --- | --- |
| Cem avisos do ponteiro | 3.397 ms | 138 ms |
| Regras de estilo criadas nesse tempo | 100 | nenhuma |
| Trocar o tema | 79 ms | 52 ms |
| Servidor montar a lista | 6,7 ms | 2,6 ms |

A primeira linha é a que aparece na tela, em engasgos. A troca de tema melhorou menos do que esperávamos, e o [artigo de desempenho](/conceitos/tocador-em-styled-components-desempenho) explica por quê.

> [!atencao] Leia na ordem
>
> Cada artigo mostra os arquivos inteiros. Se você nunca usou a biblioteca, passe antes por [como ela funciona](/conceitos/como-o-styled-components-funciona).
