> [!definicao]
>
> Para uma biblioteca servir a todos, ela leva **dois arquivos** para cada módulo: o **`.js`**, que roda em qualquer lugar, e o **`.d.ts`**, com os tipos. O `package.json` diz onde cada um está.

> [!analogia] Mandar o produto com o manual
>
> O fornecedor não envia a **planta da fábrica** para o cliente montar. Envia o produto **pronto** e o **manual**. Na caixa, um índice: "produto na gaveta de cima, manual na de baixo". Se o índice estiver errado, o cliente abre a caixa e diz que veio sem manual.

```animacao
produto-com-manual-ts
```

## O projeto

```ts medidas/src/index.ts
export interface Medida {
  valor: number
  unidade: 'kg' | 'g'
}

/** Converte qualquer medida para gramas. */
export function emGramas(medida: Medida): number {
  return medida.unidade === 'kg' ? medida.valor * 1000 : medida.valor
}
```

```json medidas/package.json
{
  "name": "medidas-do-teo",
  "version": "1.0.0",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  },
  "files": ["dist"]
}
```

```json medidas/tsconfig.json
{
  "compilerOptions": {
    "rootDir": "src",
    "outDir": "dist",
    "module": "nodenext",
    "declaration": true
  },
  "include": ["src"]
}
```

| Campo | Para quê |
| --- | --- |
| `exports` | Diz qual arquivo abrir ao importar o pacote |
| `types`, **antes** dos outros | Onde estão os tipos |
| `default` | O JavaScript |
| `files` | O que vai no pacote |

## Construir e olhar dentro

```bash
cd medidas
npx tsc
npm pack --dry-run
```

```text saída
npm notice 175B dist/index.d.ts
npm notice 155B dist/index.js
npm notice 202B package.json
```

`--dry-run` lista o que **seria** enviado, sem enviar nada. Procure o `.d.ts` na lista: esquecê-lo em `files` é o erro mais comum.

## Testar como cliente

Não publique para descobrir se funciona. Gere o pacote de verdade e instale em uma pasta vazia:

```bash
cd medidas && npm pack
cd ../cliente && npm install ../medidas/medidas-do-teo-1.0.0.tgz
```

```ts cliente/usa.ts
import { emGramas } from 'medidas-do-teo'

console.log(emGramas({ valor: 2, unidade: 'kg' }))
emGramas({ valor: 2, unidade: 'quilo' })
```

O resultado:

```text saída
usa.ts:4:22 - error TS2322: Type '"quilo"' is not assignable to type '"g" | "kg"'.

4 emGramas({ valor: 2, unidade: 'quilo' })
                       ~~~~~~~

  node_modules/medidas-do-teo/dist/index.d.ts:3:5 - The expected type comes from property 'unidade' which is declared here on type 'Medida'
    3     unidade: 'kg' | 'g';
          ~~~~~~~
```

```text saída
2000
```

O tipo chegou até o cliente, e a conta também.

## O que não fazer

- **Não publique só `.ts`.** O Node se recusa a apagar tipos dentro de `node_modules`, e cada cliente teria de ter a mesma configuração que você.
- **Não ponha `@types/...` só em `devDependencies`** se os seus tipos públicos os usam. O cliente ficaria com um tipo que não encontra. Ponha em `dependencies`.
- **Não deixe o TypeScript em `dependencies`.** Ele é ferramenta de quem constrói.

## Antes de publicar

**Lista de conferência**

```fluxo
npx tsc | Sem erros
npm pack --dry-run | O .js e o .d.ts estão lá
Instale o .tgz em uma pasta vazia | E importe
Confira com duas ferramentas de fora | publint e attw
npm publish | Só depois
```

`publint` examina o `package.json`, e `attw` (*Are the types wrong?*) examina se os tipos combinam com o código em cada modo de importação. Os dois não foram executados aqui.

> [!atencao] Mudar um tipo é mudar o pacote
>
> Tornar obrigatório um campo que era opcional quebra a compilação de quem usa, mesmo com o JavaScript igual. Conte como mudança grande na numeração da versão.
