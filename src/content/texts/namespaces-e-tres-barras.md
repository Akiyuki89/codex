> [!definicao]
>
> **`namespace`** é um jeito antigo de **agrupar nomes**, criado antes de o JavaScript ter módulos. **Diretivas de três barras** são comentários especiais, no alto do arquivo, que dizem ao conferente que tipos carregar.

> [!analogia] Gavetas antes dos armários
>
> Quando o galpão era uma sala só, o Téo separava tudo em **gavetas com divisórias**. Depois vieram os **armários**, um para cada assunto, e as divisórias perderam a função. Em alguns cantos, elas ainda estão lá e funcionam. Quem chega hoje precisa reconhecê-las, e não fabricar outras.

```animacao
divisorias-antigas-ts
```

## Um namespace

```ts medidas.ts
namespace Medidas {
  const fator = 1000
  export function emGramas(quilos: number) {
    return quilos * fator
  }
}

console.log(Medidas.emGramas(4))
```

O resultado:

```text saída
4000
```

O que tem `export` é visto de fora. O que não tem, como `fator`, fica escondido. Veja o JavaScript que sai:

```bash
npx tsc --outDir saida medidas.ts
```

```text saída
"use strict";
var Medidas;
(function (Medidas) {
    const fator = 1000;
    function emGramas(quilos) {
        return quilos * fator;
    }
    Medidas.emGramas = emGramas;
})(Medidas || (Medidas = {}));
console.log(Medidas.emGramas(4));
```

Uma função que roda na hora e enche um objeto. Como isso **gera código**, não pode ser apenas apagado, e o Node recusa:

```text saída
SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]: TypeScript namespace declaration is not supported in strip-only mode
```

## O jeito de hoje

Um **arquivo** já é um espaço fechado. O mesmo resultado, com módulo:

```ts medidasmodulo.ts
const fator = 1000

export function emGramas(quilos: number) {
  return quilos * fator
}
```

```ts novo.ts
import * as Medidas from './medidasmodulo.ts'

console.log(Medidas.emGramas(4))
```

O resultado:

```text saída
4000
```

## Onde o namespace ainda faz sentido

- **Só com tipos.** Ele some por completo e não gera código.
- **Somar tipos a uma função**, dentro de um `.d.ts`, para descrever coisas como `pesar.versao`.
- **Nomes globais de bibliotecas**, como `React.ReactNode` e `NodeJS.Timeout`.

```ts sotipos.ts
namespace Entrega {
  export interface Moto { placa: string }
  export type Zona = 'norte' | 'sul'
}

const moto: Entrega.Moto = { placa: 'ABC1D23' }
console.log(moto.placa)
```

O resultado:

```text saída
ABC1D23
```

## A palavra module mudou de dono

Em código bem antigo, `module` e `namespace` eram a mesma coisa. Hoje não compila mais:

```ts velho.ts
module Medidas {
  export const fator = 1000
}
```

O resultado:

```text saída
velho.ts:1:8 - error TS1540: A 'namespace' declaration should not be declared using the 'module' keyword. Please use the 'namespace' keyword instead.

1 module Medidas {
         ~~~~~~~
```

Troque a palavra por `namespace`. Já `declare module 'nome'`, com aspas, é outra coisa e continua valendo.

## Três barras

```ts barras.ts
/// <reference types="node" />

console.log(typeof process.pid)
```

O resultado:

```text saída
number
```

| Diretiva | Efeito |
| --- | --- |
| `/// <reference types="node" />` | Carrega os tipos de um pacote |
| `/// <reference path="./outro.d.ts" />` | Carrega um arquivo de tipos |
| `/// <reference lib="dom" />` | Carrega uma parte das bibliotecas do JavaScript |

Só valem no **alto** do arquivo. Depois de qualquer código, viram um comentário comum.

Em um projeto, o tsconfig faz isso melhor, com `types`, `include` e `lib`. As três barras aparecem em `.d.ts` gerados ou publicados, que não têm tsconfig próprio.

> [!atencao] Não comece um projeto com namespaces
>
> Um módulo por arquivo funciona em toda ferramenta. Namespaces com código atrapalham o Node, o esbuild e a remoção de código sem uso.
