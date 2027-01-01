> [!definicao]
>
> Um **`const enum`** é um enum que não deixa rastro. Em vez de criar um objeto, o compilador substitui cada uso pelo **valor** correspondente. `Doca.Liberada` vira `2`, direto no texto.

> [!analogia] O preço anotado na mão
>
> No depósito há uma tabela de preços na parede. Um funcionário apressado **copia o número** na mão em vez de olhar a tabela. É mais rápido. Até o dia em que a tabela muda, e ele continua cobrando o que está na mão.

```animacao
preco-anotado-na-mao-ts
```

## O que acontece com ele

```ts doca.ts
const enum Doca {
  Aguardando,
  Carregando,
  Liberada,
}

const atual = Doca.Liberada
console.log(atual)
```

```bash
npx tsc doca.ts
```

```text saída
"use strict";
const atual = 2 /* Doca.Liberada */;
console.log(atual);
```

O enum sumiu. Ficou o `2`, com um comentário para quem ler. Por isso não dá para fazer `Doca[2]` nem percorrer as opções: não há objeto.

## O primeiro problema: um arquivo por vez

Para trocar `Doca.Liberada` por `2`, é preciso conhecer o enum. Se ele mora em **outro arquivo**, uma ferramenta que olha um arquivo de cada vez não sabe o valor. O `tsc` com `isolatedModules` mantém o objeto em vez de sumir com ele:

```bash
npx tsc --isolatedModules doca.ts
```

```text saída
"use strict";
var Doca;
(function (Doca) {
    Doca[Doca["Aguardando"] = 0] = "Aguardando";
    Doca[Doca["Carregando"] = 1] = "Carregando";
    Doca[Doca["Liberada"] = 2] = "Liberada";
```

Ou seja: nos projetos de hoje, com Vite, esbuild e afins, ele costuma virar **um enum comum**. A vantagem some.

Com um `const enum` que vem só das etiquetas de outro pacote, não há objeto para consultar. Aí é erro:

```ts externa.d.ts
export declare const enum Porte {
  Pequeno = 1,
}
```

```ts usa.ts
import { Porte } from './externa'

console.log(Porte.Pequeno)
```

O resultado:

```text saída
usa.ts:3:13 - error TS2748: Cannot access ambient const enums when 'isolatedModules' is enabled.

3 console.log(Porte.Pequeno)
              ~~~~~
```

## O segundo problema: o valor preso

Você publica uma biblioteca com `const enum Porte { Pequeno = 1 }`. Quem a usa compila, e o `1` fica gravado no programa **dele**. Na versão seguinte você muda para `10`. O programa dele continua com `1` até ser compilado de novo, e ninguém recebe aviso. É o preço anotado na mão.

## O que usar no lugar

```ts objeto.ts
const Doca = {
  Aguardando: 'aguardando',
  Carregando: 'carregando',
  Liberada: 'liberada',
} as const

type Doca = (typeof Doca)[keyof typeof Doca]
//   ^?

const atual: Doca = Doca.Liberada
console.log(atual, Object.values(Doca).length)
```

O resultado:

```text saída
type Doca = "aguardando" | "carregando" | "liberada"
liberada 3
```

Você mantém a escrita `Doca.Liberada`, pode percorrer as opções e roda em qualquer ferramenta.

| | `enum` | `const enum` | Objeto com `as const` |
| --- | --- | --- | --- |
| Deixa objeto | Sim | Não | Sim |
| Dá para percorrer | Sim | Não | Sim |
| Funciona em toda ferramenta | Nas que transformam | Com ressalvas | Sim |
| Node.js direto | Não | Não | Sim |

> [!nao] E o desempenho?
>
> A troca pelo valor evita uma consulta a um objeto. É uma economia tão pequena que não compensa nenhum dos problemas acima.

> [!atencao] Encontrou um no projeto?
>
> Se ele não é exportado para fora, não há urgência. Apagar a palavra `const` já o transforma em um enum comum, e o resto do código continua igual.
