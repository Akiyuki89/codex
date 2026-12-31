> [!definicao]
>
> Na Square Cloud, o Next.js roda como um **servidor Node sempre ligado**, com `next start`.

> [!analogia] O food truck que já saiu montado
>
> A chapa, a geladeira e o cardápio são instalados **na oficina**. Na praça, o motorista só gira a chave.

```animacao
food-truck-montado-square
```

## Passo a passo

```bash
npm ci
npm run build
```

```properties squarecloud.app
RUNTIME=nodejs
START=npm run start
MEMORY=1024
VERSION=recommended
DISPLAY_NAME=Recados Next
SUBDOMAIN=recados-next
AUTORESTART=true
```

```text squarecloud.ignore
.env
.env.*
.next/cache/
!package-lock.json
```

```bash
squarecloud upload
```

| Vai no zip | Por quê |
| --- | --- |
| `.next/` | O site construído |
| `public/` | Imagens e arquivos soltos |
| `package.json`, lockfile e `next.config.*` | Para instalar e configurar |

O `next start` lê `PORT` sozinho. Não há porta para ajustar.

## Dois tipos de variável

| Nome | Quando vale | Onde pôr |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | No build | No seu computador, antes do `npm run build` |
| `DATABASE_URL` | Com o servidor ligado | `squarecloud app env set` |

## Só páginas prontas?

Se o site não usa nada de servidor, exporte arquivos e economize metade da memória:

```ts next.config.ts
import type { NextConfig } from "next";

const config: NextConfig = { output: "export" };

export default config;
```

O build cria a pasta `out`. Envie o conteúdo dela como [site estático](/conceitos/deploy-do-front-na-square-cloud).

> [!sim] `sharp` já vem com o Next
>
> A otimização de imagem usa memória. Se o gráfico encostar em 1 GB, sirva imagens já no tamanho certo.

> [!nao] `START=npm run dev`
>
> O modo de desenvolvimento gasta muito mais memória, é lento e mostra detalhes do erro para o visitante.

> [!atencao] Página gerada guarda em disco
>
> Com uma cópia só, o cache do Next funciona aqui como em casa. Na atualização, ele recomeça vazio.
