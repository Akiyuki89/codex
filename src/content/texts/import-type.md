> [!definicao]
>
> **`import type`** traz só **tipos**. A linha inteira **desaparece** no JavaScript. Assim fica claro, para as pessoas e para as ferramentas, o que existe de verdade e o que é só etiqueta.

> [!analogia] A lista de compras e a lista de conferência
>
> Uma lista diz o que **trazer** do fornecedor: parafusos, pregos. Outra diz só **como conferir**: "parafuso tem de ter 3 cm". Se as duas vão na mesma folha, sem marca, o motorista pede ao fornecedor "três centímetros", e ninguém entende. O remédio é escrever no alto: "**só para conferir**".

```animacao
lista-de-conferencia-ts
```

## O motorista confuso

```ts caixa.ts
export interface Caixa {
  codigo: string
}

export function abrir(caixa: Caixa) {
  return `abrindo ${caixa.codigo}`
}
```

```ts confuso.ts
import { Caixa, abrir } from './caixa.ts'

const caixa: Caixa = { codigo: 'A1' }
console.log(abrir(caixa))
```

O `tsc`, com a conferência antiga, aprova. Mas o Node, que só apaga os tipos do arquivo que está lendo, tenta importar `Caixa` de verdade:

```text saída
SyntaxError: The requested module './caixa.ts' does not provide an export named 'Caixa'
```

O Node lê **um arquivo por vez**. Ele não tem como saber que `Caixa`, lá no outro arquivo, era só um tipo. O esbuild, o Vite e o SWC têm a mesma limitação.

## Com a marca

```ts marcado.ts
import type { Caixa } from './caixa.ts'
import { abrir } from './caixa.ts'

const caixa: Caixa = { codigo: 'A1' }
console.log(abrir(caixa))
```

```ts junto.ts
import { abrir, type Caixa } from './caixa.ts'

const caixa: Caixa = { codigo: 'B2' }
console.log(abrir(caixa))
```

O resultado:

```text saída
abrindo A1
abrindo B2
```

As duas formas funcionam. A segunda marca só um nome.

## Deixar o conferente cobrar

```bash
npx tsc --noEmit --ignoreConfig --allowImportingTsExtensions --verbatimModuleSyntax confuso.ts
```

```text saída
confuso.ts:1:10 - error TS1484: 'Caixa' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.

1 import { Caixa, abrir } from './caixa.ts'
           ~~~~~
```

`verbatimModuleSyntax` quer dizer "escreva o que você quer, ao pé da letra": o que tem `type` some, o que não tem fica. O `tsc --init` já traz essa opção ligada. No VS Code, a correção rápida põe a palavra para você.

## Repassar um tipo

Arquivos que só reexportam precisam da mesma marca:

```ts indice.ts
export { abrir } from './caixa.ts'
export type { Caixa } from './caixa.ts'
```

O resultado:

```text saída
[ 'abrir' ]
```

Com o programa rodando, só `abrir` existe.

## O que não se faz com um tipo importado

```ts classe.ts
export class Cofre {
  aberto = false
}
```

```ts usa.ts
import type { Cofre } from './classe.ts'

const cofre = new Cofre()
```

O resultado:

```text saída
usa.ts:3:19 - error TS1361: 'Cofre' cannot be used as a value because it was imported using 'import type'.

3 const cofre = new Cofre()
                    ~~~~~

  usa.ts:1:15 - 'Cofre' was imported here.
    1 import type { Cofre } from './classe.ts'
                    ~~~~~
```

Uma classe é valor **e** tipo. Com `import type`, só a etiqueta veio.

| Escrita | No JavaScript |
| --- | --- |
| `import type { A } from './a.ts'` | Some |
| `import { type A } from './a.ts'` | Vira `import {} from './a.ts'`: o arquivo **ainda é carregado** |
| `import { b } from './a.ts'` | Fica |
| `export type { A } from './a.ts'` | Some |

> [!nao] Arquivos que se importam em círculo
>
> Se A usa um tipo de B, e B usa um valor de A, `import type` desfaz o círculo, porque um dos lados some.

> [!atencao] A marca por nome ainda carrega o arquivo
>
> Se você só quer tipos, prefira `import type { ... }`. Com `verbatimModuleSyntax`, `import { type A }` deixa para trás um import vazio, que executa o outro arquivo.
