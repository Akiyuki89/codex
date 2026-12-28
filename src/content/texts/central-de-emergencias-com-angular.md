> [!definicao]
>
> A **Central de emergências** é o painel de quem atende pedidos de socorro. Cada linha é um **chamado**: uma queda, uma batida, um incêndio. Os despachantes assumem, mandam a viatura e encerram. Tudo muda ao vivo, para todos ao mesmo tempo.

> [!analogia] As panelas no fogão
>
> No almoço de domingo, a avó cuida de seis panelas. O arroz está calmo **agora**. Se ela esquecer, daqui a dez minutos ele é o mais urgente de todos, e ninguém precisa avisar. Um bom painel faz como ela: olha primeiro a panela certa e **sabe a hora de olhar a próxima**.

```animacao
panelas-no-fogao-angular
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Avalanche | Duzentas mudanças por segundo travam a tela | Um *signal* por chamado, e só a parte visível no HTML |
| Tempo | Recalcular a urgência de cinco mil a cada segundo | Um despertador, armado para a próxima mudança |
| Silêncio | O cabo cai, e o painel parece calmo | Pulso do servidor e religação que pede só o que perdeu |
| Disputa | Dois despachantes assumem o mesmo chamado | O servidor decide, e o segundo sabe quem chegou antes |
| Curiosos | O telão da sala mostra o telefone de quem ligou | Cada papel recebe só o que pode ver |

O terceiro é o pior. Um painel travado chama atenção. Um painel **parado que parece normal** faz alguém esperar por uma viatura que ninguém mandou.

## O caminho de um chamado

**Do telefone à viatura**

```fluxo
O chamado entra no servidor, com gravidade e hora
Vinte vezes por segundo, o servidor conta o que mudou
O painel junta as novidades e mexe só nas linhas certas
Se a espera passa do limite, o chamado sobe sozinho
Um despachante assume, e o servidor confirma antes de a tela dizer que sim
```

## As pastas

```arvore
central-de-emergencias/
├── angular.json
├── package.json
├── proxy.json
├── tsconfig.json
├── tsconfig.node.json
├── src/
│   ├── dominio/  # urgência, fila, quem pode o quê
│   ├── aplicacao/  # a central, com signals
│   ├── infra/  # rede e relógio
│   ├── ui/  # os componentes
│   ├── index.html
│   ├── estilo.css
│   └── main.ts  # encaixa as peças
├── servidor/  # um servidor pequeno, em Node.js
├── testes/
└── medir/  # a versão ingênua e a medição
```

## Preparar

Você precisa do Node.js 24 ou mais novo. Crie as pastas e estes arquivos:

```json package.json
{
  "name": "central-de-emergencias",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "servidor": "node servidor/main.ts",
    "dev": "ng serve",
    "build": "ng build",
    "tipos": "tsc -p tsconfig.node.json",
    "test": "node --test 'testes/*.test.ts'",
    "medir": "ng build && ng build --configuration ingenua && node medir/medir.ts"
  },
  "dependencies": {
    "@angular/common": "^22.3.4",
    "@angular/compiler": "^22.3.4",
    "@angular/core": "^22.3.4",
    "@angular/platform-browser": "^22.3.4",
    "@angular/router": "^22.3.4",
    "rxjs": "^7.8.2",
    "tslib": "^2.9.1"
  },
  "devDependencies": {
    "@angular/build": "^22.3.2",
    "@angular/cli": "^22.3.2",
    "@angular/compiler-cli": "^22.3.4",
    "@types/node": "^26.6.12",
    "playwright": "^1.66.1",
    "typescript": "~6.0.3"
  }
}
```

```json angular.json
{
  "version": 1,
  "cli": { "analytics": false },
  "projects": {
    "central": {
      "projectType": "application",
      "root": "",
      "architect": {
        "build": {
          "builder": "@angular/build:application",
          "options": { "browser": "src/main.ts", "index": "src/index.html", "styles": ["src/estilo.css"], "tsConfig": "tsconfig.json", "outputPath": "dist" },
          "configurations": {
            "producao": { "outputHashing": "all" },
            "ingenua": { "browser": "medir/ingenua.ts", "outputPath": "dist-ingenua" },
            "desenvolvimento": { "optimization": false, "sourceMap": true }
          },
          "defaultConfiguration": "producao"
        },
        "serve": {
          "builder": "@angular/build:dev-server",
          "options": { "buildTarget": "central:build:desenvolvimento", "proxyConfig": "proxy.json" }
        }
      }
    }
  }
}
```

```json proxy.json
{ "/api": { "target": "http://localhost:4500" } }
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "ES2024",
    "lib": ["ES2024", "ESNext.Array", "DOM", "DOM.Iterable"],
    "module": "preserve",
    "types": ["node"],
    "strict": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "experimentalDecorators": true,
    "importHelpers": true,
    "allowImportingTsExtensions": true,
    "rewriteRelativeImportExtensions": true
  },
  "angularCompilerOptions": { "strictTemplates": true, "strictInjectionParameters": true },
  "files": ["src/main.ts", "medir/ingenua.ts"]
}
```

```json tsconfig.node.json
{
  "extends": "./tsconfig.json",
  "compilerOptions": { "noEmit": true },
  "files": [],
  "include": ["servidor", "testes", "medir/medir.ts"]
}
```

```html src/index.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Central de emergências</title>
    <base href="/" />
    <meta name="viewport" content="width=device-width" />
  </head>
  <body>
    <app-raiz></app-raiz>
  </body>
</html>
```

O projeto é **zoneless**: sem o Zone.js, a biblioteca que avisava o Angular a cada clique e a cada resposta da rede. No Angular 22 isso já é o padrão, e quem avisa são os signals.

## O servidor de mentira

Ele inventa os chamados e agita a cidade. Esta parte entrega os arquivos do site:

```ts servidor/arquivos.ts
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import type { ServerResponse } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { pipeline } from 'node:stream/promises'

const TIPOS: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' }

/** Entrega o que o `ng build` criou. Endereço sem arquivo é uma tela do Angular, e recebe o index.html. */
export async function entregar(res: ServerResponse, pasta: string, caminho: string) {
  let alvo = join(pasta, normalize(`/${decodeURIComponent(caminho)}`))
  const existe = extname(alvo) && (await stat(alvo).catch(() => null))?.isFile()
  if (!existe && extname(alvo)) return void res.writeHead(404).end()
  if (!existe) alvo = join(pasta, 'index.html')
  res.writeHead(200, {
    'content-type': TIPOS[extname(alvo)] ?? 'application/octet-stream',
    // O nome dos arquivos muda quando o conteúdo muda; o index.html é sempre conferido.
    'cache-control': existe ? 'public, max-age=31536000, immutable' : 'no-cache',
  })
  await pipeline(createReadStream(alvo), res)
}
```

```ts servidor/main.ts
import { criarPlantao } from './plantao.ts'
import { criarServidor } from './servidor.ts'

const { PORT = '4500', HOST = '127.0.0.1', CHAMADOS = '5000', RITMO = '100' } = process.env
const plantao = criarPlantao({ quantos: Number(CHAMADOS) })
plantao.agitar(Number(RITMO))
criarServidor(plantao).listen(Number(PORT), HOST, () => console.log(`Central em http://${HOST}:${PORT}`))
```

```bash
npm install
npm run servidor      # num terminal
npm run dev           # em outro
```

Entre como `dora`, `davi` (despachantes), `sofia` (supervisora) ou `telao`. A senha é `plantao123`.

> [!nao] Tratar como uma tabela comum
>
> “Busca a lista e atualiza a cada cinco segundos” funciona numa loja. Aqui, cinco segundos de atraso escondem uma parada cardíaca. E baixar cinco mil chamados de novo, a cada vez, afoga a rede.

> [!atencao] É um projeto de estudo
>
> Um sistema real de emergência tem gravação de voz, mapas, redundância e lei própria. Aprenda aqui as técnicas. Não ponha isto para atender gente.
