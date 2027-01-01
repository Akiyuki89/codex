> [!definicao]
>
> **Build incremental** é guardar um resumo da última conferência e, na próxima, refazer só o que mudou. **Referências de projeto** dividem um código grande em projetos menores, cada um com o seu `tsconfig.json`, e dizem quem depende de quem.

> [!analogia] O livro de conferência e os corredores
>
> O conferente anota em um **livro** o que já olhou. No dia seguinte, só confere as caixas novas. E, quando o galpão cresceu demais, o Téo ergueu paredes: corredor do frete, corredor do balcão. Mudou uma caixa no balcão? O corredor do frete **nem acende a luz**.

```animacao
livro-e-corredores-ts
```

## incremental: o livro

```json
{
  "compilerOptions": {
    "incremental": true
  }
}
```

Depois do primeiro `npx tsc`, surge um arquivo `tsconfig.tsbuildinfo`. É o livro. Não o edite e não o envie ao Git. Se algo parecer estranho, apague-o: ele se refaz.

## Referências: os corredores

Um projeto com duas partes. O `balcao` usa o `frete`:

```arvore
deposito/
├── tsconfig.json
├── frete/
│   ├── tsconfig.json
│   └── src/
│       └── frete.ts
└── balcao/
    ├── tsconfig.json
    └── src/
        └── balcao.ts
```

Cada parte liga `composite`, que quer dizer "sou um pedaço de algo maior":

```json frete/tsconfig.json
{
  "compilerOptions": { "composite": true, "rootDir": "src", "outDir": "dist" },
  "include": ["src"]
}
```

O `balcao` diz de quem depende, em `references`:

```json balcao/tsconfig.json
{
  "compilerOptions": { "composite": true, "rootDir": "src", "outDir": "dist" },
  "include": ["src"],
  "references": [{ "path": "../frete" }]
}
```

O `tsconfig.json` da raiz só lista os pedaços:

```json tsconfig.json
{
  "files": [],
  "references": [{ "path": "./frete" }, { "path": "./balcao" }]
}
```

E o código:

```ts frete/src/frete.ts
export function calcularFrete(peso: number) {
  return peso * 3
}
```

```ts balcao/src/balcao.ts
import { calcularFrete } from '../../frete/src/frete.js'

console.log(calcularFrete(4))
```

## Construir na ordem

O comando é `tsc --build`, ou `tsc -b`. O `--verbose` conta o que ele está pensando:

```bash
npx tsc -b --verbose
```

```text saída
Projects in this build: 
    * frete/tsconfig.json
    * balcao/tsconfig.json
    * tsconfig.json
Project 'frete/tsconfig.json' is out of date because output file 'frete/tsconfig.tsbuildinfo' does not exist
Building project 'frete/tsconfig.json'...
Project 'balcao/tsconfig.json' is out of date because output file 'balcao/tsconfig.tsbuildinfo' does not exist
Building project 'balcao/tsconfig.json'...
```

Ele leu quem depende de quem e começou pelo `frete`. Rodando de novo, sem mudar nada:

```text saída
Project 'frete/tsconfig.json' is up to date because newest input 'frete/src/frete.ts' is older than output 'frete/tsconfig.tsbuildinfo'
Project 'balcao/tsconfig.json' is up to date because newest input 'balcao/src/balcao.ts' is older than output 'balcao/tsconfig.tsbuildinfo'
```

"Up to date" quer dizer "em dia". Nada foi refeito.

## A parte esperta

Agora mude o **interior** da função, sem mexer no que ela recebe e devolve:

```ts frete/src/frete.ts
export function calcularFrete(peso: number) {
  return peso * 3 + 1
}
```

O resultado:

```text saída
Project 'frete/tsconfig.json' is out of date because output 'frete/tsconfig.tsbuildinfo' is older than input 'frete/src/frete.ts'
Building project 'frete/tsconfig.json'...
Project 'balcao/tsconfig.json' is up to date with .d.ts files from its dependencies
Updating output timestamps of project 'balcao/tsconfig.json'...
```

O `frete` foi reconstruído. O `balcao`, não: a **etiqueta** da função continuou igual, e é só isso que o outro corredor enxerga.

## Vale para o seu projeto?

| Situação | O que usar |
| --- | --- |
| Projeto pequeno ou médio | Nada disso |
| `npx tsc` já incomoda pela demora | `incremental` |
| Várias aplicações e bibliotecas no mesmo repositório | Referências |
| Editor lento em um repositório enorme | Referências |

Com o compilador novo, a linha do "incomoda" ficou mais longe. Muitos projetos que precisavam de referências por causa da demora hoje passam sem elas.

> [!nao] E limpar tudo?
>
> `npx tsc -b --clean` apaga o que foi gerado em todos os pedaços. Para refazer do zero sem apagar antes, use `npx tsc -b --force`.

> [!atencao] Importar de um pedaço não declarado
>
> Se o `balcao` usar arquivos do `frete` sem citá-lo em `references`, a construção falha ou refaz trabalho. Toda seta no código precisa de uma seta no `tsconfig.json`.
