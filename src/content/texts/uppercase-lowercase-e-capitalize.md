> [!definicao]
>
> O TypeScript traz quatro tipos que transformam **letras**: **`Uppercase`** (tudo maiúsculo), **`Lowercase`** (tudo minúsculo), **`Capitalize`** (primeira maiúscula) e **`Uncapitalize`** (primeira minúscula). Eles trabalham com textos **exatos**, no mundo dos tipos.

> [!analogia] O carimbo de letras
>
> A Lia tem quatro carimbos. Um passa tudo para MAIÚSCULAS. Outro, só a Primeira. Mas o carimbo age na **etiqueta**. O nome escrito **na caixa** continua como estava. Se você muda um e esquece o outro, a etiqueta diz `NORTE` e a caixa diz `norte`.

```animacao
carimbo-de-letras-ts
```

## Os quatro

```ts quatro.ts
type A = Uppercase<'norte'>
//   ^?
type B = Lowercase<'NORTE'>
//   ^?
type C = Capitalize<'peso'>
//   ^?
type D = Uncapitalize<'Peso'>
//   ^?
type E = Uppercase<'norte' | 'sul'>
//   ^?
```

O resultado:

```text saída
type A = "NORTE"
type B = "norte"
type C = "Peso"
type D = "peso"
type E = "NORTE" | "SUL"
```

Em uma união, cada membro é transformado.

## O tipo e o texto andam juntos

```ts juntos.ts
function emMaiusculas<T extends string>(texto: T) {
  return texto.toUpperCase() as Uppercase<T>
}

const zona = emMaiusculas('norte')
//    ^?
console.log(zona)
```

O resultado:

```text saída
const zona: "NORTE"
NORTE
```

O `toUpperCase` do JavaScript devolve `string`, e por isso foi preciso o `as`. Se o código fizer outra coisa, o tipo **mente**. Mantenha os dois na mesma função pequena.

## Montar nomes

O uso mais frequente é o `Capitalize`, para colar palavras:

```ts nomes.ts
type Campo = 'peso' | 'zona'

type Trocadores = { [C in Campo as `set${Capitalize<C>}`]: (valor: string) => void }

const trocadores: Trocadores = {
  setPeso: (valor) => console.log('peso', valor),
  setZona: (valor) => console.log('zona', valor),
}
trocadores.setZona('sul')
```

O resultado:

```text saída
zona sul
```

## De um estilo para outro

Bancos de dados costumam usar `data_de_entrega`, e o JavaScript, `dataDeEntrega`:

```ts estilos.ts
type ParaCamel<T extends string> =
  T extends `${infer Antes}_${infer Depois}` ? `${Antes}${Capitalize<ParaCamel<Depois>>}` : T

type Linha = { codigo: string; data_de_entrega: string }

type Objeto = { [K in keyof Linha as ParaCamel<K>]: Linha[K] }
//   ^?

function converter(linha: Linha) {
  const pares = Object.entries(linha).map(([nome, valor]) => [
    nome.replace(/_(\w)/g, (_, letra: string) => letra.toUpperCase()),
    valor,
  ])
  return Object.fromEntries(pares) as Objeto
}

console.log(converter({ codigo: 'A1', data_de_entrega: '2027-01-05' }).dataDeEntrega)
```

O resultado:

```text saída
type Objeto = {
    codigo: string;
    dataDeEntrega: string;
}
2027-01-05
```

Duas partes: a do tipo, que renomeia a ficha, e a do código, que renomeia o objeto. Uma sem a outra não serve.

## Textos só em maiúsculas

Aplicados a `string`, eles viram uma **forma** a cumprir:

```ts forma.ts
type Sigla = Uppercase<string>

const certa: Sigla = 'PE'
const errada: Sigla = 'Pe'
```

O resultado:

```text saída
forma.ts:4:7 - error TS2322: Type 'string' is not assignable to type 'Uppercase<string>'.

4 const errada: Sigla = 'Pe'
        ~~~~~~
```

| Tipo | `'galpão norte'` vira |
| --- | --- |
| `Uppercase` | `'GALPÃO NORTE'` |
| `Capitalize` | `'Galpão norte'` |

> [!atencao] Sem regras de idioma
>
> Esses tipos mudam letra por letra, como o `toUpperCase` comum. Não conhecem regras especiais de cada língua, como as do turco. Para textos mostrados a pessoas, trate no código.
