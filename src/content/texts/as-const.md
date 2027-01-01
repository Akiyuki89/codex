> [!definicao]
>
> **`as const`**, escrito depois de um valor, pede ao TypeScript o tipo **mais exato possível**: textos e números viram o próprio valor, campos viram só leitura, e listas viram tuplas.

> [!analogia] Plastificar a etiqueta
>
> Uma etiqueta de papel pode ser rabiscada, e por isso o conferente anota "texto qualquer". O Téo passa a etiqueta na **plastificadora**. Agora o que está escrito ali é definitivo, e o conferente pode copiar palavra por palavra.

```animacao
etiqueta-plastificada-ts
```

## Antes e depois

```ts compara.ts
const solta = { zona: 'norte', dias: [2, 5] }
//    ^?
const presa = { zona: 'norte', dias: [2, 5] } as const
//    ^?
```

O resultado:

```text saída
const solta: {
    zona: string;
    dias: number[];
}
const presa: {
    readonly zona: 'norte';
    readonly dias: readonly [2, 5];
}
```

Três mudanças: `'norte'` no lugar de `string`, `readonly` nos campos e uma tupla no lugar da lista.

## O uso que mais vale: lista e tipo juntos

Às vezes você precisa da **lista** (para desenhar um menu) e do **tipo** (para conferir). Escrever as duas é pedir para esquecer uma:

```ts repetido.ts
type Zona = 'norte' | 'sul' | 'leste'
const zonas: Zona[] = ['norte', 'sul'] // faltou leste, e ninguém avisa
```

Com `as const`, você escreve a lista e **tira o tipo dela**:

```ts unico.ts
const zonas = ['norte', 'sul', 'leste'] as const

type Zona = (typeof zonas)[number]
//   ^?

function ehZona(texto: string): texto is Zona {
  return (zonas as readonly string[]).includes(texto)
}

console.log(zonas.join(', '))
console.log(ehZona('sul'), ehZona('banana'))
```

O resultado:

```text saída
type Zona = "leste" | "norte" | "sul"
norte, sul, leste
true false
```

Leia `(typeof zonas)[number]` assim: "o tipo de um item qualquer de `zonas`". Acrescentou `'oeste'` na lista? O tipo acompanha.

## Com objetos

O mesmo truque serve para tirar tipos das chaves e dos valores:

```ts status.ts
const STATUS = {
  aguardando: 'Aguardando coleta',
  viajando: 'Em viagem',
  entregue: 'Entregue',
} as const

type Status = keyof typeof STATUS
//   ^?
type Frase = (typeof STATUS)[Status]
//   ^?

const atual: Status = 'viajando'
console.log(STATUS[atual])
```

O resultado:

```text saída
type Status = "aguardando" | "entregue" | "viajando"
type Frase = "Aguardando coleta" | "Em viagem" | "Entregue"
Em viagem
```

## Ele não congela de verdade

`as const` só existe na conferência. Com o programa rodando, o objeto é comum:

```ts derrete.ts
const caixa = { peso: 4 } as const

Object.assign(caixa, { peso: 99 })
console.log(caixa.peso)
```

O resultado:

```text saída
99
```

Para travar na execução, use `Object.freeze({ peso: 4 })`.

| | Trava no conferente | Trava rodando |
| --- | --- | --- |
| `const` | A variável | A variável |
| `as const` | O conteúdo todo | Nada |
| `Object.freeze` | O primeiro andar | O primeiro andar |

> [!atencao] Não confunda com as Tipo
>
> `as Zona` força uma etiqueta, mesmo errada. `as const` só descreve melhor o que já está ali e não mente sobre o valor. Um é arriscado, o outro não.
