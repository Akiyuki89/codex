> [!definicao]
>
> **`infer X extends Y`** faz duas coisas: captura o pedaço **e** exige que ele caiba em Y. Se não couber, o molde inteiro não combina.

> [!analogia] O furo com peneira
>
> O molde da Lia tinha um furo que mostrava qualquer coisa. Agora o furo tem uma **peneira**: só deixa ver se for **número**. Aparecendo um nome ali, o molde responde "não combina".

```animacao
furo-com-peneira-ts
```

## Uma pergunta a menos

"O primeiro item da tupla, se for texto":

```ts primeiro.ts
type Antes<T> = T extends [infer P, ...unknown[]] ? (P extends string ? P : never) : never
type Agora<T> = T extends [infer P extends string, ...unknown[]] ? P : never

type A = Antes<['norte', 4]>
//   ^?
type B = Agora<['norte', 4]>
//   ^?
type C = Agora<[4, 'norte']>
//   ^?
```

O resultado:

```text saída
type A = "norte"
type B = "norte"
type C = never
```

Os dois fazem o mesmo. O segundo se lê de uma vez.

## De texto para número

O efeito mais curioso. Um texto `'42'` vira o número `42`, **no mundo dos tipos**:

```ts numero.ts
type ParaNumero<T> = T extends `${infer N extends number}` ? N : never

type A = ParaNumero<'42'>
//   ^?
type B = ParaNumero<'3.5'>
//   ^?
type C = ParaNumero<'quatro'>
//   ^?
```

O resultado:

```text saída
type A = 42
type B = 3.5
type C = never
```

Para que isso serve? Os índices de uma tupla são textos. Com este truque, eles viram números:

```ts indices.ts
type IndicesDe<T extends readonly unknown[]> =
  Extract<keyof T, `${number}`> extends `${infer N extends number}` ? N : never

const fila = ['A1', 'B2', 'C3'] as const

type Posicao = IndicesDe<typeof fila>
//   ^?

function tirar(posicao: Posicao) {
  return fila[posicao]
}

console.log(tirar(2))
tirar(3)
```

O resultado:

```text saída
type Posicao = 0 | 1 | 2
indices.ts:14:7 - error TS2345: Argument of type '3' is not assignable to parameter of type '0 | 1 | 2'.

14 tirar(3)
         ~
```

## Também com booleanos e outros

```ts outros.ts
type Ler<T> = T extends `${infer V extends boolean | null}` ? V : T

type A = Ler<'true'>
//   ^?
type B = Ler<'null'>
//   ^?
type C = Ler<'galpão'>
//   ^?
```

O resultado:

```text saída
type A = true
type B = null
type C = "galpão"
```

## Separar um código

```ts codigo.ts
type Zona = 'N' | 'S'

type LerCodigo<T> = T extends `${infer Z extends Zona}-${infer N extends number}`
  ? { zona: Z; numero: N }
  : 'código inválido'

type A = LerCodigo<'N-42'>
//   ^?
type B = LerCodigo<'X-42'>
//   ^?
```

O resultado:

```text saída
type A = {
    zona: "N";
    numero: 42;
}
type B = "código inválido"
```

Duas peneiras no mesmo molde. `X` não é uma zona, e a resposta foi a mensagem.

| Escrita | Captura |
| --- | --- |
| `infer X` | Qualquer coisa |
| `infer X extends string` | Só se for texto |
| `` `${infer N extends number}` `` | Um texto que é número, **já convertido** |

> [!nao] Desde quando
>
> Chegou no TypeScript 4.7. A conversão de texto em número veio na 4.8. Os dois são de 2022.

> [!atencao] O texto só vale como literal
>
> Com um `string` qualquer, e não um texto exato, não há o que converter: o conferente não lê o conteúdo de variáveis. Em dados de fora, use `Number()` e confira.
