> [!definicao]
>
> Um **parâmetro de tipo `const`** se escreve **`<const T>`**. Ele pede ao conferente o palpite **mais exato possível**: `['norte', 'sul']` é guardado como esses dois textos, e não como "uma lista de textos".

> [!analogia] Anotar o recado ao pé da letra
>
> Você diz: "chegaram o azul e o verde". Um atendente resume: "chegaram **cores**". Outro anota **palavra por palavra**: "azul, verde". Para saber se o vermelho chegou, só a segunda anotação serve. Com `const`, o balcão anota ao pé da letra, sem você precisar pedir.

```animacao
ao-pe-da-letra-ts
```

## O resumo que perde informação

```ts resumo.ts
function criarZonas<T extends string>(config: { zonas: T[]; cor: string }) {
  return config
}

function guardar<T>(valor: T) {
  return valor
}

const a = guardar({ zonas: ['norte', 'sul'], cor: 'azul' })
//    ^?
const b = guardar({ zonas: ['norte', 'sul'], cor: 'azul' } as const)
//    ^?
const c = criarZonas({ zonas: ['norte', 'sul'], cor: 'azul' })
//    ^?
```

O resultado:

```text saída
const a: {
    zonas: string[];
    cor: string;
}
const b: {
    readonly zonas: readonly ["norte", "sul"];
    readonly cor: 'azul';
}
const c: {
    zonas: ("norte" | "sul")[];
    cor: string;
}
```

Na primeira, os nomes viraram `string`. Na segunda, `as const` guardou tudo, mas **quem chama** precisa lembrar de escrever.

## Ao pé da letra

```ts letra.ts
function guardar<const T>(valor: T) {
  return valor
}

const a = guardar({ zonas: ['norte', 'sul'], cor: 'azul' })
//    ^?
type Zona = (typeof a)['zonas'][number]
//   ^?
```

O resultado:

```text saída
const a: {
    readonly zonas: readonly ["norte", "sul"];
    readonly cor: "azul";
}
type Zona = "norte" | "sul"
```

O efeito é o do `as const`, com a responsabilidade dentro da função. Quem usa não precisa saber do detalhe.

## Um uso de verdade

Uma função que recebe os passos de um processo e só deixa pedir passos que existem:

```ts passos.ts
function criarRoteiro<const Passos extends readonly string[]>(passos: Passos) {
  return {
    irPara(passo: Passos[number]) {
      return `passo ${passos.indexOf(passo) + 1} de ${passos.length}`
    },
  }
}

const roteiro = criarRoteiro(['receber', 'pesar', 'despachar'])

console.log(roteiro.irPara('pesar'))
roteiro.irPara('pesagem')
```

O resultado:

```text saída
passos.ts:12:16 - error TS2345: Argument of type '"pesagem"' is not assignable to parameter of type '"despachar" | "pesar" | "receber"'.

12 roteiro.irPara('pesagem')
                  ~~~~~~~~~
```

O nome errado foi pego, e o editor oferece os três passos ao digitar.

## readonly no limite

Repare em `readonly string[]`. Com `const`, a lista é guardada como **somente leitura**. Se o limite pedir uma lista que muda, o resultado também pode mudar:

```ts limite.ts
function semReadonly<const T extends string[]>(itens: T) {
  return itens
}

function comReadonly<const T extends readonly string[]>(itens: T) {
  return itens
}

const a = semReadonly(['norte', 'sul'])
//    ^?
const b = comReadonly(['norte', 'sul'])
//    ^?
```

O resultado:

```text saída
const a: ["norte", "sul"]
const b: readonly ["norte", "sul"]
```

Os valores exatos ficaram nos dois. No TypeScript 5.0, o primeiro caso perdia o efeito e virava `string[]`. Por isso, e porque aceita também listas somente leitura, o costume é escrever `readonly` no limite.

## Só vale na hora

```ts antes.ts
function guardar<const T>(valor: T) {
  return valor
}

const zonas = ['norte', 'sul']
const a = guardar(zonas)
//    ^?
```

O resultado:

```text saída
const a: string[]
```

A variável já tinha sido resumida para `string[]` antes de chegar à função. O `const` não recupera o que se perdeu: ele só afeta o que é escrito **dentro** da chamada.

> [!nao] Desde quando
>
> Os parâmetros `const` chegaram no TypeScript 5.0, de 2023. Em projeto mais antigo, peça `as const` a quem chama.

> [!atencao] Não congela nada de verdade
>
> O `readonly` é só da etiqueta. Com o programa rodando, a lista continua mudável. Para congelar, use `Object.freeze`.
