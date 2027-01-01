> [!definicao]
>
> Um arquivo **`.d.ts`** (o "d" é de *declaration*, declaração) contém **só tipos**. Nenhuma conta, nenhum `if`. Ele fica ao lado de um arquivo `.js` e conta ao conferente o que existe lá dentro.

> [!analogia] A ficha técnica na tampa
>
> A caixa vem lacrada, e na tampa há uma **ficha**: "contém 1 furadeira, 220 V, botão liga e desliga". Você sabe usar sem abrir. A ficha não fura nada. E, se alguém colar a ficha errada, você só descobre ao ligar.

```animacao
ficha-na-tampa-ts
```

## Gerando um

```ts frete.ts
export interface Caixa {
  codigo: string
  peso: number
}

const TAXA = 2

function arredondar(valor: number) {
  return Math.round(valor)
}

/** Calcula o frete em reais. */
export function frete(caixa: Caixa) {
  return arredondar(caixa.peso * TAXA)
}
```

```bash
npx tsc --declaration --outDir saida frete.ts
ls saida
```

```text saída
frete.d.ts
frete.js
```

O **código**:

```text saída
const TAXA = 2;
function arredondar(valor) {
    return Math.round(valor);
}
/** Calcula o frete em reais. */
export function frete(caixa) {
    return arredondar(caixa.peso * TAXA);
}
```

A **ficha**:

```text saída
export interface Caixa {
    codigo: string;
    peso: number;
}
/** Calcula o frete em reais. */
export declare function frete(caixa: Caixa): number;
```

Repare no que ficou de fora: `TAXA` e `arredondar` não são exportados, então não aparecem. E o retorno de `frete`, que ninguém escreveu, apareceu deduzido.

## Os dois juntos

```ts usa.ts
import { frete } from './saida/frete.js'

const valor = frete({ codigo: 'A1', peso: 4 })
//    ^?
console.log(valor)
```

O resultado:

```text saída
const valor: number
8
```

O conferente leu o `.d.ts`. O Node leu o `.js`. Cada um abriu o seu, com o mesmo nome.

## A palavra declare

Em um `.d.ts`, quase tudo começa com **`declare`**: "isto **existe** em algum lugar, e estou só descrevendo".

| Escrita | Quer dizer |
| --- | --- |
| `declare function pesar(x: string): number` | Há uma função com esse nome |
| `declare const VERSAO: string` | Há uma constante |
| `declare class Balanca { ... }` | Há uma classe |
| `interface` e `type` | Não precisam: já são só tipos |

Pôr um corpo em uma função é erro:

```ts errado.d.ts
export declare function pesar(codigo: string): number {
  return 4
}
```

O resultado:

```text saída
errado.d.ts:1:55 - error TS1183: An implementation cannot be declared in ambient contexts.

1 export declare function pesar(codigo: string): number {
                                                        ~
```

## Você vai escrever um?

```ramos
Preciso de um .d.ts à mão?
Meu código é TypeScript -> Não, o tsc gera
Uso uma biblioteca sem tipos -> Sim, um pequeno
Importo .svg, .css ou outro arquivo que não é código -> Sim, uma declaração curta
Existe uma variável global posta por um script -> Sim
Quero guardar os tipos do projeto -> Não, use um .ts comum
```

O último caso é um engano frequente. Tipos do **seu** projeto moram em arquivos `.ts`. Um `.d.ts` escrito à mão não é copiado para a saída e, com `skipLibCheck`, nem é conferido.

## declarationMap

Com `declarationMap`, sai um arquivo a mais, que liga a ficha ao código original. Ao pedir "ir para a definição", quem usa a sua biblioteca cai no `.ts`, e não no `.d.ts`.

> [!atencao] A ficha pode mentir
>
> Ninguém confere se o `.d.ts` escrito à mão combina com o `.js`. Gerado pelo `tsc`, combina sempre. Por isso, prefira gerar.
