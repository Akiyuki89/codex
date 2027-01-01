> [!definicao]
>
> Uma **assinatura de índice** descreve um objeto sem dizer o nome dos campos. `{ [cidade: string]: number }` quer dizer: "as chaves são textos quaisquer, e todo valor é um número". É o tipo de um **dicionário**.

> [!analogia] O painel de ganchos
>
> Na parede há um painel de ganchos para chaves. Ninguém sabe quantos ganchos serão usados nem o que estará escrito em cada plaquinha. Mas a regra é uma só: **em cada gancho, uma chave**. Não se pendura guarda-chuva ali. E um gancho pode estar vazio: olhe antes de contar com ele.

```animacao
painel-de-ganchos-ts
```

## Contar caixas por cidade

As cidades vêm dos pedidos. Não dá para escrevê-las no tipo:

```ts contagem.ts
const pedidos = ['Recife', 'Natal', 'Recife', 'Olinda', 'Recife']

const porCidade: { [cidade: string]: number } = {}

for (const cidade of pedidos) {
  porCidade[cidade] = (porCidade[cidade] ?? 0) + 1
}

console.log(porCidade)
```

O resultado:

```text saída
{ Recife: 3, Natal: 1, Olinda: 1 }
```

A palavra `cidade` dentro dos colchetes é só um nome para quem lê. Poderia ser `chave`.

Sem a anotação, o objeto nasce sem campos e recusa qualquer chave:

```ts sem.ts
const porCidade = {}
const cidade: string = 'Recife'

porCidade[cidade] = 1
```

O resultado:

```text saída
sem.ts:4:1 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{}'.
  No index signature with a parameter of type 'string' was found on type '{}'.

4 porCidade[cidade] = 1
  ~~~~~~~~~~~~~~~~~
```

## Campos fixos junto com livres

Dá para misturar, desde que os fixos sigam a regra do valor:

```ts misto.ts
type Precos = {
  padrao: number
  [cidade: string]: number
}

const precos: Precos = { padrao: 15, Recife: 10 }

type Errado = {
  nome: string
  [cidade: string]: number
}
```

O resultado:

```text saída
misto.ts:9:3 - error TS2411: Property 'nome' of type 'string' is not assignable to 'string' index type 'number'.

9   nome: string
    ~~~~
```

`nome` também é uma chave de texto, e por isso teria de ser número. Quando os tipos são diferentes, separe em dois campos: `{ nome: string, precos: { [cidade: string]: number } }`.

## Chave que não existe

Aqui mora o perigo. O tipo **promete** um número para qualquer chave:

```ts promessa.ts
const precos: { [cidade: string]: number } = { Recife: 10 }

const valor = precos['Manaus']
//    ^?
console.log(valor)
```

O resultado:

```text saída
const valor: number
undefined
```

O tipo diz `number`, e o valor é `undefined`. A opção `noUncheckedIndexedAccess` conserta a promessa. Sem ela, escreva o aviso você mesmo: `{ [cidade: string]: number | undefined }`.

## Qual ferramenta usar

| Situação | Ferramenta |
| --- | --- |
| Sei todas as chaves | Um tipo comum, com campos |
| Sei a lista de chaves possíveis | `Record<'norte' \| 'sul', number>` |
| Chaves só aparecem rodando, e vai virar JSON | Assinatura de índice, ou `Record<string, number>` |
| Muda o tempo todo, adiciona e remove | `Map<string, number>` |

`Record<string, number>` é um jeito mais curto de escrever a mesma assinatura de índice.

> [!nao] Que tipo de chave pode?
>
> `string`, `number`, `symbol` e textos com formato, como `` `caixa-${number}` ``. Com `number`, lembre que o JavaScript guarda a chave como texto de qualquer jeito.

> [!atencao] Um texto vindo do usuário como chave
>
> Chaves como `constructor` já existem em todo objeto e causam surpresa. Para dicionários montados com dados de fora, prefira `Map` ou `Object.create(null)`.
