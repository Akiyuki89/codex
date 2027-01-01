> [!definicao]
>
> Node.js, esbuild e outras ferramentas **apagam** os tipos sem conferi-los, olhando **um arquivo de cada vez**. Certas escritas do TypeScript não permitem isso. Estas três opções fazem o conferente avisar quando você usa uma delas.

> [!analogia] O ajudante que só arranca etiquetas
>
> Na saída há um ajudante muito veloz. Ele só sabe fazer uma coisa: **arrancar o papel**. Não lê, não pergunta, não abre a caixa ao lado. Se alguém escreveu o endereço **na própria caixa** em vez de na etiqueta, ele trava. As três regras garantem que tudo o que é etiqueta seja mesmo de papel.

```animacao
ajudante-que-arranca-ts
```

## Regra 1: só o que dá para apagar

A maior parte do TypeScript some sem deixar buraco. O `enum` não: ele vira um objeto de verdade. O Node.js recusa:

```ts zona.ts
enum Zona {
  Norte,
  Sul,
}

console.log(Zona.Sul)
```

O resultado:

```text saída
SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]: TypeScript enum is not supported in strip-only mode
```

Com `erasableSyntaxOnly` ("só escrita apagável"), você descobre isso antes, no editor:

```text saída
zona.ts:1:6 - error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled.

1 enum Zona {
       ~~~~
```

| Proibido por ela | O que usar no lugar |
| --- | --- |
| `enum` | União de textos: `'norte' \| 'sul'` |
| `namespace` com código | Um módulo, com `export` |
| `constructor(private peso)` | O campo escrito na classe |
| `import x = require('x')` | `import x from 'x'` |

## Regra 2: diga quando o import é só de tipo

Este é o problema mais comum de todos. Um arquivo exporta um tipo e uma função:

```ts caixa.ts
export type Caixa = { peso: number }

export const pesar = (caixa: Caixa) => caixa.peso
```

```ts principal.ts
import { Caixa, pesar } from './caixa.ts'

const caixa: Caixa = { peso: 4 }
console.log(pesar(caixa))
```

O resultado:

```text saída
SyntaxError: The requested module './caixa.ts' does not provide an export named 'Caixa'
```

O Node.js apagou a linha `type Caixa` do primeiro arquivo. Mas, no segundo, ele não tem como saber que `Caixa` **era** um tipo: teria de abrir o outro arquivo. Então tenta importar, e não acha nada.

A palavra `type` resolve:

```ts principal.ts
import { type Caixa, pesar } from './caixa.ts'

const caixa: Caixa = { peso: 4 }
console.log(pesar(caixa))
```

O resultado:

```text saída
4
```

`verbatimModuleSyntax` ("escrita literal dos módulos") torna isso obrigatório. Sem a palavra, o conferente reclama:

```text saída
sem-type.ts:1:10 - error TS1484: 'Caixa' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.

1 import { Caixa, pesar } from './caixa.ts'
           ~~~~~
```

O editor conserta sozinho, com `Ctrl + .`.

## Regra 3: cada arquivo se vira sozinho

`isolatedModules` pega os casos que restam, como repassar um tipo sem avisar:

```ts indice.ts
export { Caixa, pesar } from './caixa.ts'
```

O resultado:

```text saída
indice.ts:1:10 - error TS1205: Re-exporting a type when 'isolatedModules' is enabled requires using 'export type'.

1 export { Caixa, pesar } from './caixa.ts'
           ~~~~~
```

O certo é `export { type Caixa, pesar }`.

## A configuração para Node.js moderno

Estas linhas deixam o projeto pronto para rodar sem compilar:

```json
{
  "compilerOptions": {
    "noEmit": true,
    "module": "nodenext",
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "allowImportingTsExtensions": true
  }
}
```

| Opção | Em uma frase |
| --- | --- |
| `erasableSyntaxOnly` | "Só use o que dá para apagar" |
| `verbatimModuleSyntax` | "Se é tipo, escreva `type`" |
| `isolatedModules` | "Não dependa do arquivo ao lado" |

O `npx tsc --init` já liga a segunda e a terceira.

> [!nao] Meu projeto usa enum e Vite. Está quebrado?
>
> Não. O Vite, o esbuild e o tsx sabem transformar `enum`. Quem recusa é o Node.js, que só apaga. Ligue `erasableSyntaxOnly` se quiser rodar direto nele ou manter essa porta aberta.

> [!atencao] Ligar não converte
>
> Essas opções só **avisam**. Em um projeto antigo, com muitos `enum`, deixe a primeira desligada e comece por `verbatimModuleSyntax`, que o editor conserta automaticamente.
