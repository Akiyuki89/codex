> [!definicao]
>
> Um **guia de restaurantes** é um site aberto a todos: busca, ficha de cada casa, avaliações de quem foi e um painel para o dono. Quase tudo é igual para todo mundo. Uma pequena parte muda **a cada segundo ou a cada pessoa**, e é ela que complica o resto.

> [!analogia] O guia impresso e o telefone
>
> O guia de papel tem endereço, foto e nota. Está pronto, e mil pessoas o folheiam sem incomodar ninguém. Só uma coisa ele não sabe: **“tem mesa agora?”**. Para isso você liga. Um bom site imprime o que pode e telefona **só** para o que precisa.

```animacao
guia-e-telefone-next
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Movimento | A mesma ficha é montada do zero milhares de vezes | Páginas prontas e consultas guardadas |
| Nota velha | A pessoa avalia e não vê a própria avaliação | Etiquetas que derrubam só o que mudou |
| Parceiro que some | O sistema de reservas trava, e o site trava junto | A ficha aparece antes; a resposta dele chega depois, ou não chega |
| Abuso | Alguém muda a ficha de um restaurante que não é seu | A regra confere o dono no servidor, a cada pedido |
| Tela que pula | A foto chega e empurra o texto | Espaço reservado para foto e fonte |

## O caminho de uma visita

**Quem abre a ficha**

```fluxo
O servidor entrega a página pronta, com avisos de espera
O navegador já mostra nome, foto e avaliações
No mesmo pedido, o servidor pergunta ao parceiro se há mesa
Também confere quem é a pessoa, pelo cookie
As duas respostas entram no lugar dos avisos
```

Isso se chama *streaming*: uma resposta só, que vai chegando em partes.

## As pastas

```arvore
guia-de-restaurantes/
├── app/  # as páginas
│   ├── layout.tsx
│   ├── page.tsx  # a busca
│   ├── r/[slug]/  # a ficha pública
│   ├── painel/  # só para o dono
│   ├── entrar/
│   └── ingenua/  # a versão de comparação
├── src/
│   ├── dominio/  # as regras
│   ├── aplicacao/  # avaliar e mudar a ficha
│   ├── infra/  # banco, senhas, limite
│   ├── consultas.ts  # leituras com cache
│   ├── acoes.ts  # o que os formulários chamam
│   ├── sessao.ts
│   └── montar.ts  # encaixa as peças
├── proxy.ts
├── ferramentas/  # dados de mentira e medição
└── testes/
```

## Preparar

Você precisa do Node.js 24 ou mais novo, porque o banco é o `node:sqlite`, que já vem nele.

```json package.json
{
  "name": "guia-de-restaurantes",
  "private": true,
  "type": "module",
  "engines": {
    "node": ">=24"
  },
  "scripts": {
    "semear": "node ferramentas/semear.ts",
    "reservas": "node ferramentas/reservas.ts",
    "dev": "next dev -p 4100",
    "build": "next build",
    "start": "next start -p 4100",
    "test": "node --test 'testes/*.test.ts'",
    "medir": "node ferramentas/medir.ts"
  },
  "dependencies": {
    "next": "^16.5.3",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "sharp": "^0.35.6"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "@types/react": "^19.3.4",
    "@types/react-dom": "^19.3.0",
    "playwright": "^1.66.1",
    "typescript": "^7.1.2"
  }
}
```

```ts next.config.ts
import type { NextConfig } from 'next'

const config: NextConfig = {
  cacheComponents: true, // nada fica guardado sem um "use cache" escrito
  partialPrefetching: true,
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'], minimumCacheTTL: 60 * 60 * 24 * 30 },
  async headers() {
    const seguros = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ]
    return [{ source: '/:path*', headers: seguros }]
  },
}

export default config
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "ES2023",
    "lib": ["dom", "dom.iterable", "esnext"],
    "module": "esnext",
    "moduleResolution": "bundler",
    "allowJs": true,
    "esModuleInterop": true,
    "incremental": true,
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "plugins": [{ "name": "next" }]
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts", ".next/dev/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

E um arquivo `.env`, que fica fora do repositório:

```text .env
SEGREDO=troque-por-um-segredo-longo-e-sorteado
RESERVAS_URL=http://127.0.0.1:4101/mesas
SITE=http://localhost:4100
```

O `cacheComponents` muda o padrão do Next.js: **nada é guardado sem você pedir** com `"use cache"`. Se um pedaço da página depende da visita e não está dentro de um `<Suspense>`, o build falha e diz onde. É um fiscal trabalhando de graça.

## Aonde queremos chegar

A mesma ficha em duas versões, com cinquenta pessoas ao mesmo tempo e um parceiro que leva 200 ms para responder:

| Situação | Ingênua | Rápida |
| --- | --- | --- |
| Primeiro byte, no caso comum | cerca de 230 ms | cerca de 30 ms |
| Foto na tela, em celular com rede lenta | cerca de 4,1 s | cerca de 1,1 s |
| Perguntas ao parceiro | uma por visita | uma a cada 30 s por restaurante |

> [!atencao] Leia na ordem
>
> Cada artigo resolve um perigo e mostra os arquivos inteiros. O site só constrói quando todos estiverem no lugar.
