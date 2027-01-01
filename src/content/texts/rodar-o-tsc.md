> [!definicao]
>
> **`tsc`** é o compilador do TypeScript. Em uma só passada ele faz duas coisas independentes: **confere** os tipos e **gera** os arquivos JavaScript, sem as etiquetas.

> [!analogia] Conferir e despachar
>
> O conferente tem duas tarefas. Primeiro lê as etiquetas e anota o que está errado. Depois, tira as etiquetas e coloca cada caixa na esteira da saída. São dois trabalhos diferentes. Por isso, mesmo com uma anotação na prancheta, **a caixa pode sair**.

```animacao
conferir-e-despachar-ts
```

## Um projeto com dois arquivos

```ts src/frete.ts
export function calcularFrete(peso: number, urgente = false): number {
  const base = peso * 3
  return urgente ? base * 2 : base
}
```

```ts src/principal.ts
import { calcularFrete } from './frete.js'

console.log('Normal:', calcularFrete(4))
console.log('Urgente:', calcularFrete(4, true))
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "es2024",
    "module": "nodenext",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true
  },
  "include": ["src"]
}
```

O `import` cita `./frete.js`, e não `.ts`. Parece engano, mas está certo: o nome é o do arquivo que vai existir **depois de compilar**.

## Compile

```bash
npx tsc
```

Nada aparece. Peça a lista do que foi escrito, para ver o trabalho:

```bash
npx tsc --listEmittedFiles
```

```text saída
TSFILE: dist/frete.js
TSFILE: dist/principal.js
```

Cada `.ts` de `src` virou um `.js` em `dist`. Veja um deles por dentro:

```text saída
export function calcularFrete(peso, urgente = false) {
    const base = peso * 3;
    return urgente ? base * 2 : base;
}
```

E rode o resultado:

```bash
node dist/principal.js
```

```text saída
Normal: 12
Urgente: 24
```

## Quando há erro

Vamos errar a chamada, mandando um texto:

```ts src/principal.ts
import { calcularFrete } from './frete.js'

console.log('Normal:', calcularFrete('4'))
```

O resultado:

```text saída
src/principal.ts(3,38): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
código de saída: 2
```

O **código de saída** é um número que todo comando devolve ao terminar. `0` é sucesso; qualquer outro é problema. Você não o vê, mas os robôs que publicam sites olham para ele: com um número diferente de zero, a publicação para.

Mesmo com erro, o `dist/principal.js` foi reescrito. Para impedir, ligue `"noEmitOnError": true`.

## O que vai para onde

```arvore
deposito/
├── package.json
├── tsconfig.json
├── src/ # você escreve aqui
│   ├── frete.ts
│   └── principal.ts
└── dist/ # o tsc escreve aqui
    ├── frete.js
    └── principal.js
```

| Pasta | Vai para o Git? | Vai para o servidor? |
| --- | --- | --- |
| `src` | Sim | Não precisa |
| `dist` | Não, é refeita | Sim |

## Não funcionou?

```ramos
O que aconteceu?
Não gerou nada e não reclamou -> Veja se noEmit está ligado no tsconfig
Gerou ao lado do .ts -> Faltou outDir
Diz que não achou arquivos -> Confira a pasta em include
Um arquivo apagado continua em dist -> Apague a pasta dist e compile de novo
```

O último caso confunde muita gente: o `tsc` **não apaga** o que sobrou de antes.

> [!atencao] Não conserte nada dentro de dist
>
> Se você corrigir um erro no arquivo gerado, a próxima compilação desfaz a correção. O conserto é sempre no `.ts`.
