> [!definicao]
>
> Um **painel de finanças** recebe uma lista de entradas e saídas e responde perguntas: quanto sobrou, o que estourou, qual mês foi pior. Aqui ele é feito com React para a estrutura e **Tailwind CSS** para toda a aparência.

> [!analogia] A caixa de sapatos
>
> Seu Jorge guarda todas as notas numa caixa de sapatos. Está **tudo** ali, e ele não sabe se pode viajar em julho. Numa tarde, a neta separa por mês, soma e cola um resumo na tampa. As notas são as mesmas. O que mudou foi dar para ver.

```animacao
caixa-de-sapatos-tailwind
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Centavos que somem | `0.1 + 0.2` não dá `0.3` no computador | Dinheiro em centavos inteiros |
| Classe que não existe | `bg-${cor}-500` funciona às vezes | Nomes inteiros, e um teste que procura cada um |
| Cor sozinha | Quem não distingue vermelho não vê o alerta | Texto, forma e tabela junto da cor |
| A mesma lista de classes em dez lugares | Muda-se nove | Saber a hora de criar um componente |
| Tabela enorme | Dez mil linhas travam a página | Só existem as linhas à vista |

## As pastas

```arvore
financas/
├── index.html
├── package.json
├── tsconfig.json
├── src/
│   ├── estilo.css  # cores e temas: o único CSS escrito à mão
│   ├── dominio/  # dinheiro, extrato e resumo
│   ├── dados/  # um extrato inventado
│   ├── pecas/
│   ├── graficos/
│   ├── telas/
│   └── entrada.tsx
├── ferramentas/
│   └── construir.js
├── testes/
└── medir/
```

## Preparar

```json package.json
{
  "name": "financas",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "construir": "node ferramentas/construir.js",
    "tipos": "tsc --noEmit",
    "test": "npm run construir && node --test testes/*.test.ts",
    "medir": "npm run construir && node medir/medir.ts"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@tailwindcss/cli": "^4.3.5",
    "@types/node": "^26.6.12",
    "@types/react": "^19.2.0",
    "@types/react-dom": "^19.2.0",
    "esbuild": "^0.28.2",
    "playwright": "^1.66.1",
    "tailwindcss": "^4.3.5",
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
  "include": ["src", "testes", "medir"]
}
```

```html index.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>Minhas finanças</title>
    <script>
      // Antes da primeira pintura, para a página não piscar.
      document.documentElement.dataset.tema =
        localStorage.getItem('tema') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro')
    </script>
    <link rel="stylesheet" href="estilo.css" />
  </head>
  <body class="bg-fundo text-tinta">
    <div id="app"></div>
    <script src="painel.js"></script>
  </body>
</html>
```

```bash
npm install
npx playwright install chromium
npm run construir
```

Depois abra `dist/index.html` no navegador. Não é preciso servidor. Com `?linhas=10000` no fim do endereço, o extrato fica gigante.

O `<script>` no `<head>` lê o tema guardado **antes** da primeira pintura. Se ele esperasse o React, a página escura nasceria clara e piscaria.

## Aonde queremos chegar

| Pergunta | Primeira ideia | Este projeto |
| --- | --- | --- |
| CSS publicado, comprimido | 13,2 KB, com cores “por garantia” | 3,7 KB |
| Elementos na página com 10 mil lançamentos | 49.983 | 119 |
| Abrir a tabela, com processador 4 vezes mais lento | 1.719 ms | 63 ms |
| Digitar “padaria” na busca | 1.007 ms | 153 ms |

O projeto usa Tailwind CSS 4.3. Se o seu ainda tem `tailwind.config.js`, veja [como migrar](/conceitos/migrar-para-o-tailwind-4).

> [!atencao] Leia na ordem
>
> Cada artigo mostra os arquivos inteiros. O projeto só fica de pé no sexto, quando a última tela chega.
