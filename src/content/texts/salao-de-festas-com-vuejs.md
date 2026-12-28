> [!definicao]
>
> O **Salão de festas** é um editor visual. Na tela há uma planta com mesas redondas, e cada cadeira tem uma pessoa. Você arrasta mesas, troca convidados de lugar, aproxima e afasta. Um botão **arruma os lugares sozinho**, respeitando os pedidos: “a Lia longe do João”, “o Gil perto do Beto”.

> [!analogia] Botões na cartolina
>
> A família estende uma cartolina na mesa da cozinha. Pratos viram mesas, e **botões coloridos viram convidados**. Todo mundo mexe, alguém se arrepende, outro diz “esses dois brigaram”. Funciona com trinta botões. Com dois mil, a cozinha para. O nosso trabalho é fazer a cartolina **aguentar os dois mil**.

```animacao
botoes-na-cartolina-vuejs
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Volume | Mexer em uma mesa redesenha as duzentas | Cada mesa só escuta a si mesma |
| Conta demorada | A página congela enquanto procura lugares | A conta vai para um *Web Worker* |
| Resposta velha | A conta termina, mas o salão já mudou | O resultado atrasado é jogado fora |
| Duas abas | Cada uma mostra uma festa diferente | Toda mudança leva um número, e a mais nova vence |
| Arrependimento | “Volta, estava melhor antes” | Desfazer e refazer, até para a arrumação inteira |

Um **Web Worker** é um segundo trabalhador dentro do navegador. Ele calcula em outra *thread*, uma linha de execução separada, e a tela continua livre.

## O caminho de uma mudança

**Da mão à outra aba**

```fluxo
A pessoa solta a mesa em outro ponto
O editor anota de onde ela saiu e para onde foi
A cópia do salão muda e avisa só aquela mesa
O navegador guarda, para abrir igual amanhã
As outras abas recebem a mesma notícia
```

## As pastas

```arvore
salao-de-festas/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── src/
│   ├── dominio/  # regras e contas, sem Vue
│   ├── aplicacao/  # editor, histórico, cópia entre abas
│   ├── infra/  # worker, abas, armazenamento
│   ├── ui/  # os componentes
│   └── main.ts  # encaixa as peças
├── testes/
└── medir/  # a versão ingênua e a medição
```

## Preparar

Você precisa do Node.js 24 ou mais novo. Crie as pastas e estes quatro arquivos:

```json package.json
{
  "name": "salao-de-festas",
  "private": true,
  "type": "module",
  "engines": {
    "node": ">=24"
  },
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc && vite build",
    "preview": "vite preview",
    "test": "node --test 'testes/*.test.ts'",
    "medir": "vite build --mode ingenua && node medir/medir.ts"
  },
  "dependencies": {
    "vue": "^3.5.48"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "@vitejs/plugin-vue": "^6.1.2",
    "playwright": "^1.66.1",
    "typescript": "~6.0.3",
    "vite": "^8.4.6",
    "vue-tsc": "^3.4.5"
  }
}
```

```ts vite.config.ts
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  plugins: [vue()],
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
    "lib": ["ES2024", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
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
    <title>Salão de festas</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

```bash
npm install
npm run dev
```

A única dependência que vai para o navegador é o **Vue**. O `vite.config.ts` conhece um segundo modo, `ingenua`, que só serve para a comparação do final.

O endereço aceita o tamanho da festa: `/?convidados=2000`. Sem nada, são 240 pessoas.

## Aonde queremos chegar

Duas versões, dois mil convidados, duzentas mesas e o processador quatro vezes mais lento, para lembrar um computador simples:

| Situação | Ingênua | Rápida |
| --- | --- | --- |
| Abrir a festa | cerca de 0,7 s | cerca de 0,3 s |
| Trabalho a cada movimento do mouse | cerca de 135 ms | cerca de 8 ms |
| Tela parada durante a conta | 3,2 s | menos de 0,1 s |
| Pedidos sem atender depois da conta | cerca de 165 de 192 | nenhum |

A tela troca de imagem a cada 16 ms. Quem gasta 135 ms por movimento perde oito imagens seguidas, e a mesa anda aos trancos. [No último artigo](/conceitos/salao-de-festas-com-vuejs-desempenho-e-entrega) você repete a medição.

> [!nao] Começar pelo desenho
>
> É tentador fazer a tela bonita com trinta pessoas e deixar o volume para depois. Quase tudo que trava nasce da forma como o estado foi guardado, e isso custa caro para trocar no fim. Abra com dois mil desde o primeiro dia.

> [!atencao] Leia na ordem
>
> Cada artigo resolve um perigo e mostra os arquivos inteiros. O `npm run dev` só mostra o salão quando todos estiverem no lugar.
