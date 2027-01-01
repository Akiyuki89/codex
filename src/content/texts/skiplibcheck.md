> [!definicao]
>
> **`skipLibCheck`** manda o conferente **não procurar erros dentro** dos arquivos `.d.ts`. Ele continua **lendo** esses arquivos para saber os tipos. Só não verifica se eles estão certos por dentro.

> [!analogia] Não revisar os manuais dos outros
>
> O galpão tem quatrocentos manuais de fornecedores. Um deles tem uma frase que contradiz outra, na página 90. O Téo **usa** os manuais, mas não vai **revisar** todos a cada manhã. Ele revisa o que o galpão escreve. O risco: se foi **ele** quem escreveu um manual com erro, também não vai saber.

```animacao
quatrocentos-manuais-ts
```

## Um erro que não é seu

O pacote de exemplo `balanca` tem um engano nos tipos dele, em uma parte que nem usamos:

```ts usa.ts
import { pesar } from 'balanca'

console.log(pesar('A1'))
```

O resultado:

```text saída
node_modules/balanca/index.d.ts:4:18 - error TS2430: Interface 'Leitura' incorrectly extends interface 'Base'.
  Types of property 'codigo' are incompatible.
    Type 'number' is not assignable to type 'string'.

4 export interface Leitura extends Base {
                   ~~~~~~~
```

O erro está em `node_modules`. Você não pode consertar, e a sua compilação parou.

```bash
npx tsc --noEmit --skipLibCheck usa.ts
```

```text saída
4
```

## O seu código continua protegido

```ts erro.ts
import { pesar } from 'balanca'

pesar(42)
```

O resultado:

```text saída
erro.ts:3:7 - error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.

3 pesar(42)
        ~~
```

A ficha foi lida e usada. O que deixou de acontecer foi a **revisão** dela.

## O que se perde

Um `.d.ts` **seu** com erro também passa. E o pedaço quebrado vira `any` em silêncio:

```ts minha.d.ts
export interface Caixa {
  codigo: string
  zona: Zonna
}
```

```ts silencio.ts
import type { Caixa } from './minha.js'

const caixa: Caixa = { codigo: 'A1', zona: 42 }
console.log(caixa)
```

O resultado:

```text saída
{ codigo: 'A1', zona: 42 }
```

`Zonna` não existe: é um erro de digitação. Ninguém avisou, e a zona aceita qualquer coisa. Por isso os tipos do projeto devem morar em **`.ts`**, que é sempre conferido.

## Ligar ou não?

| | Ligado | Desligado |
| --- | --- | --- |
| Velocidade do `tsc` | Maior | Menor |
| Erros dentro de bibliotecas | Calados | Aparecem |
| Duas versões de `@types` em conflito | Podem passar calados | Aparecem |
| `.d.ts` escrito por você | Não é conferido | É conferido |

O `tsc --init` já cria o tsconfig com ele **ligado**, e a maioria dos projetos fica assim. Quem publica uma biblioteca tem um bom motivo para desligar: os `.d.ts` são o **produto**. Dá para rodar uma conferência separada, no servidor de testes, com `--skipLibCheck false`.

> [!nao] Os arquivos do próprio TypeScript
>
> Existe também o `skipDefaultLibCheck`, mais antigo, que só pula os arquivos `lib` do TypeScript. Com o `skipLibCheck`, ele não faz diferença.

> [!atencao] Ele não conserta nada
>
> Se o erro em `node_modules` surgiu depois de uma atualização, pode ser sinal de versões que não combinam. Ligue a opção, mas olhe a mensagem antes.
