> [!definicao]
>
> Um tipo **recursivo** cita a **si mesmo** na própria definição. Serve para descrever coisas que se repetem por dentro, como pastas em pastas, e para percorrer um tipo **passo a passo**, como um laço.

> [!analogia] Bonecas russas
>
> Como descrever uma boneca russa? "Uma boneca que tem dentro **uma boneca russa**, ou nada." A definição usa a si mesma e está completa. O "**ou nada**" é o que faz parar. Sem ele, a boneca não acabaria nunca.

```animacao
bonecas-russas-ts
```

## Dados que se repetem por dentro

```ts pasta.ts
interface Prateleira {
  nome: string
  dentro: Prateleira[]
}

const galpao: Prateleira = {
  nome: 'galpão',
  dentro: [
    { nome: 'corredor A', dentro: [{ nome: 'caixa 1', dentro: [] }] },
    { nome: 'corredor B', dentro: [] },
  ],
}

function contar(prateleira: Prateleira): number {
  return 1 + prateleira.dentro.reduce((soma, filha) => soma + contar(filha), 0)
}

console.log(contar(galpao))
```

O resultado:

```text saída
4
```

A lista vazia é o "ou nada".

## Um laço com tipos

Não existe `for` no mundo dos tipos. A recursão faz esse papel: trate o **primeiro**, chame-se com o **resto**, pare quando acabar.

```ts laco.ts
type Inverter<T extends unknown[]> =
  T extends [infer Primeiro, ...infer Resto] ? [...Inverter<Resto>, Primeiro] : []

type A = Inverter<[1, 2, 3]>
//   ^?
```

O resultado:

```text saída
type A = [3, 2, 1]
```

**Inverter de 1, 2, 3**

```fluxo
Tira o 1 | Inverter de 2, 3, e o 1 no fim
Tira o 2 | Inverter de 3, e 2, 1 no fim
Tira o 3 | Inverter de nada, e 3, 2, 1
Acabou | Lista vazia: para
```

Com textos, a ideia é igual:

```ts texto.ts
type Separar<T extends string, Sinal extends string> =
  T extends `${infer Antes}${Sinal}${infer Depois}` ? [Antes, ...Separar<Depois, Sinal>] : [T]

type A = Separar<'norte/doca/A1', '/'>
//   ^?
```

O resultado:

```text saída
type A = ["norte", "doca", "A1"]
```

## Há um limite

```ts limite.ts
type Repetir<N extends number, Lista extends unknown[] = []> =
  Lista['length'] extends N ? Lista : Repetir<N, [...Lista, 0]>

type Novecentos = Repetir<900>['length']
//   ^?
type DoisMil = Repetir<2000>['length']
```

O resultado:

```text saída
type Novecentos = 900
limite.ts:6:16 - error TS2589: Type instantiation is excessively deep and possibly infinite.

6 type DoisMil = Repetir<2000>['length']
                 ~~~~~~~~~~~~~
```

"A montagem do tipo é profunda demais e talvez infinita." Até cerca de **mil** passos, tudo bem, **se** a chamada a si mesmo for a **última coisa** feita. Quando há algo em volta dela, como em `[...Inverter<Resto>, Primeiro]`, o limite chega muito antes, perto de **cinquenta**, e a mensagem é outra:

```ts emvolta.ts
type Zeros<N extends number, Lista extends unknown[] = []> =
  Lista['length'] extends N ? [] : [0, ...Zeros<N, [...Lista, 0]>]

type Quarenta = Zeros<40>['length']
//   ^?
type Sessenta = Zeros<60>['length']
```

O resultado:

```text saída
type Quarenta = 40
emvolta.ts:6:17 - error TS5114: Instantiations of type 'Zeros' appear infinitely circular.

6 type Sessenta = Zeros<60>['length']
                  ~~~~~~~~~
```

A mensagem diz "parece circular sem fim", embora houvesse parada. Os limites exatos mudam entre versões do TypeScript.

## O erro apareceu e eu não fiz nada disso

O TS2589 costuma surgir ao usar **bibliotecas** com tipos pesados:

```ramos
TS2589 no meu código
Um tipo meu sem caso de parada -> Acrescente a parada
Um any ou unknown entrou em um tipo recursivo -> Anote o valor com o tipo certo
Uma cadeia enorme de chamadas encadeadas -> Quebre em variáveis, com anotação
Só com uma biblioteca -> Atualize-a e veja os avisos abertos dela
```

## Vale a pena?

| Uso | Resposta |
| --- | --- |
| Árvores, menus, comentários com respostas | Sim, é natural |
| JSON genérico | Sim |
| Ler uma rota ou um texto curto | Às vezes, em bibliotecas |
| Fazer contas com tipos | É divertido, e é só isso |

> [!atencao] Recursão no tipo e no dado são coisas diferentes
>
> O tipo `Prateleira` aceita um objeto que contém **a si mesmo**. Uma função como `contar` rodaria para sempre. O conferente não vê círculos nos dados.
