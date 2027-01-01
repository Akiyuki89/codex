> [!definicao]
>
> **`Record<Chave, Valor>`** é um objeto usado como **tabela**: de um lado as chaves, do outro valores todos do mesmo tipo. `Record<Zona, number>` é "um número para **cada** zona".

> [!analogia] O quadro de taxas
>
> No quadro do galpão há uma linha para cada zona e, ao lado, a taxa. Se as zonas são **conhecidas**, uma linha em branco chama a atenção na hora. Já em um caderno em que cada cliente vira uma linha, não há como dizer que "falta" alguém: as linhas vão surgindo.

```animacao
quadro-de-taxas-ts
```

## Chaves conhecidas

```ts conhecidas.ts
type Zona = 'norte' | 'sul' | 'leste'

const taxas: Record<Zona, number> = {
  norte: 30,
  sul: 12,
}
```

O resultado:

```text saída
conhecidas.ts:3:7 - error TS2741: Property 'leste' is missing in type '{ norte: number; sul: number; }' but required in type 'Record<Zona, number>'.

3 const taxas: Record<Zona, number> = {
        ~~~~~
```

É uma das melhores ferramentas do TypeScript: uma lista de nomes e uma tabela que **não pode** ter buracos. Ela substitui muitos `switch`:

```ts tabela.ts
type Zona = 'norte' | 'sul'

const regras: Record<Zona, { taxa: number; prazo: string }> = {
  norte: { taxa: 30, prazo: '5 dias' },
  sul: { taxa: 12, prazo: '2 dias' },
}

const etiqueta = (zona: Zona) => `${regras[zona].prazo}, R$ ${regras[zona].taxa}`
console.log(etiqueta('sul'))
```

O resultado:

```text saída
2 dias, R$ 12
```

## Chaves livres

Com `string`, o conferente acredita que **toda** chave existe:

```ts livres.ts
const pesos: Record<string, number> = { A1: 4 }

const peso = pesos['Z9']
//    ^?
console.log(peso)
```

O resultado:

```text saída
const peso: number
undefined
```

O tipo diz `number`, e saiu `undefined`. Duas saídas: ligar `noUncheckedIndexedAccess` ou escrever `Record<string, number | undefined>`.

## Só algumas chaves

Nomes conhecidos, mas nem todos presentes:

```ts algumas.ts
type Zona = 'norte' | 'sul' | 'leste'

const avisos: Partial<Record<Zona, string>> = { sul: 'chuva forte' }

const doNorte = avisos.norte
//    ^?
console.log(doNorte ?? 'sem aviso')
```

O resultado:

```text saída
const doNorte: string | undefined
sem aviso
```

## Percorrer perde o nome das chaves

```ts percorrer.ts
type Zona = 'norte' | 'sul'
const taxas: Record<Zona, number> = { norte: 30, sul: 12 }

for (const [zona, taxa] of Object.entries(taxas)) {
  //        ^?
  console.log(zona, taxa)
}
```

O resultado:

```text saída
const zona: string
norte 30
sul 12
```

A chave virou `string`. O objeto pode ter mais campos do que o tipo diz, e o conferente prefere não prometer.

## Record, Map ou interface?

| | `Record` | `Map` | `interface` |
| --- | --- | --- | --- |
| Valores | Todos do mesmo tipo | Todos do mesmo tipo | Cada campo com o seu |
| Chaves | Texto, número, símbolo | Qualquer coisa | Nomes fixos |
| Cobra todas as chaves | Sim, com uma união | Não | Sim |
| Vai direto para JSON | Sim | Não | Sim |
| Entra e sai muita coisa | Não é o ideal | Sim | Não |

> [!atencao] Cuidado com chaves que vêm de fora
>
> Em um objeto comum, `pesos['constructor']` existe, porque é herdado. Se as chaves são escritas por usuários, use um `Map`.
