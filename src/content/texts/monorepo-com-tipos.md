> [!definicao]
>
> Um **monorepo** é um repositório com **vários projetos**: o site, o servidor e um pacote comum. Com TypeScript, o ganho maior é este: mudou um tipo no pacote comum, e o erro aparece **no site e no servidor**, antes de publicar.

> [!analogia] Três galpões, um manual
>
> O galpão norte e o galpão sul usam o mesmo manual de etiquetas. Se cada um tiver a **própria cópia**, um dia elas ficam diferentes, e um não entende a etiqueta do outro. Com **um** manual no meio, uma regra nova vale para os dois **no mesmo dia**.

```animacao
tres-galpoes-um-manual-ts
```

## A estrutura

```arvore
galpao/
├── package.json          # lista os pacotes
├── tsconfig.base.json    # regras de todos
├── tsconfig.json         # aponta para cada pacote
└── pacotes/
    ├── comum/            # tipos e regras compartilhados
    ├── servidor/
    └── site/
```

```json galpao/package.json
{
  "private": true,
  "type": "module",
  "workspaces": ["pacotes/*"]
}
```

Com `workspaces`, o `npm install` cria **atalhos** em `node_modules`. O pacote `@galpao/comum` passa a ser importado pelo nome, como se viesse da internet.

## O pacote comum

```json galpao/pacotes/comum/package.json
{
  "name": "@galpao/comum",
  "version": "1.0.0",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  }
}
```

```ts galpao/pacotes/comum/src/index.ts
export interface Caixa {
  codigo: string
  peso: number
}

export const LIMITE = 30

export const ehPesada = (caixa: Caixa) => caixa.peso > LIMITE
```

## As configurações

A base vale para todos, e cada pacote a **estende**:

```json galpao/tsconfig.base.json
{
  "compilerOptions": {
    "composite": true,
    "declarationMap": true,
    "module": "nodenext",
    "rootDir": "${configDir}/src",
    "outDir": "${configDir}/dist"
  },
  "include": ["${configDir}/src"]
}
```

`${configDir}` é a pasta **de quem estendeu**. Sem ele, todos gravariam na mesma `dist`.

```json galpao/pacotes/comum/tsconfig.json
{
  "extends": "../../tsconfig.base.json"
}
```

```json galpao/pacotes/servidor/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "references": [{ "path": "../comum" }]
}
```

```json galpao/tsconfig.json
{
  "files": [],
  "references": [
    { "path": "pacotes/comum" },
    { "path": "pacotes/servidor" }
  ]
}
```

O site segue o mesmo modelo do servidor.

## Usar e construir

```ts galpao/pacotes/servidor/src/index.ts
import { ehPesada, type Caixa } from '@galpao/comum'

const caixa: Caixa = { codigo: 'A1', peso: 40 }

console.log(ehPesada(caixa) ? 'vai de caminhão' : 'vai de moto')
```

```bash
npx tsc --build --verbose
node pacotes/servidor/dist/index.js
```

```text saída
Projects in this build: 
    * pacotes/comum/tsconfig.json
    * pacotes/servidor/tsconfig.json
    * tsconfig.json
Project 'pacotes/comum/tsconfig.json' is out of date because output file 'pacotes/comum/tsconfig.tsbuildinfo' does not exist
Building project 'pacotes/comum/tsconfig.json'...
Project 'pacotes/servidor/tsconfig.json' is out of date because output file 'pacotes/servidor/tsconfig.tsbuildinfo' does not exist
Building project 'pacotes/servidor/tsconfig.json'...
vai de caminhão
```

Ele construiu o `comum` **antes**, porque o servidor depende dele. Rodando de novo, sem mudanças, não refaz nada.

## A mudança que atravessa

Alguém troca `peso` por `quilos` no pacote comum:

```bash
sed -i 's/peso/quilos/g' pacotes/comum/src/index.ts
npx tsc --build
```

```text saída
pacotes/servidor/src/index.ts(3,38): error TS2353: Object literal may only specify known properties, and 'peso' does not exist in type 'Caixa'.
```

O servidor acusou o problema **na hora**. Em repositórios separados, isso seria descoberto depois de publicar.

## Detalhes que poupam tempo

| Detalhe | Motivo |
| --- | --- |
| Importe pelo **nome**, e não por `../../comum/src` | Caminhos relativos furam a fronteira e quebram o `rootDir` |
| Ligue `declarationMap` | "Ir para a definição" abre o `.ts`, e não o `.d.ts` |
| Uma versão só do TypeScript, na raiz | Evita duas opiniões sobre o mesmo código |
| Evite círculos entre pacotes | O `--build` os recusa |

Ferramentas como Turborepo e Nx guardam resultados e rodam só o que mudou. Elas usam o `tsc` por baixo e fazem mais sentido quando os pacotes passam de uma dezena.

> [!atencao] Não comece pelo monorepo
>
> Dois projetos pequenos, com poucas coisas em comum, vivem bem separados. Junte quando a cópia de tipos entre eles **já** estiver causando erros.
