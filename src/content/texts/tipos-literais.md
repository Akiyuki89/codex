> [!definicao]
>
> Um **tipo literal** é um valor escrito no lugar de um tipo. `'norte'`, como tipo, aceita só o texto `'norte'`. Sozinho serve pouco. Juntando vários com `|` ("ou"), você descreve uma **lista de opções**.

> [!analogia] O formulário com quadradinhos
>
> Um campo aberto, "região: ______", recebe "Norte", "nrte" e "sei lá". O Téo trocou por quadradinhos: ( ) norte ( ) sul ( ) leste. Agora ninguém inventa. A pessoa só **escolhe**.

```animacao
quadradinhos-de-escolha-ts
```

## De texto livre a lista

```ts regiao.ts
type Regiao = 'norte' | 'sul' | 'leste'

function prazo(regiao: Regiao) {
  return regiao === 'norte' ? 7 : 3
}

console.log(prazo('norte'))
console.log(prazo('nrte'))
```

O resultado:

```text saída
regiao.ts:8:19 - error TS2345: Argument of type '"nrte"' is not assignable to parameter of type 'Regiao'.

8 console.log(prazo('nrte'))
                    ~~~~~~
```

Com `regiao: string`, o erro de digitação passaria, e o prazo sairia 3 dias, errado e em silêncio.

E o editor ajuda antes: ao abrir aspas em `prazo('`, ele mostra as três opções.

```text saída
leste
norte
sul
```

## Não é só texto

```ts outros.ts
type Dado = 1 | 2 | 3 | 4 | 5 | 6
type Resposta = 'sim' | 'não' | true | false
type Codigo = 200 | 404 | 500

const sorteio: Dado = 7
const resposta: Resposta = 'sim'
```

O resultado:

```text saída
outros.ts:5:7 - error TS2322: Type '7' is not assignable to type 'Dado'.

5 const sorteio: Dado = 7
        ~~~~~~~
```

O próprio `boolean` é, por baixo, a lista `true | false`.

## Campos que dependem um do outro

Uma opção literal pode dizer **qual formato** o objeto tem:

```ts envio.ts
type Retirada = { tipo: 'retirada'; loja: string }
type Entrega = { tipo: 'entrega'; rua: string; km: number }

function resumo(envio: Retirada | Entrega) {
  if (envio.tipo === 'retirada') {
    return `Buscar em ${envio.loja}`
  }

  return `Levar a ${envio.rua}, ${envio.km} km`
}

console.log(resumo({ tipo: 'retirada', loja: 'Centro' }))
console.log(resumo({ tipo: 'entrega', rua: 'Rua do Sol', km: 4 }))
```

O resultado:

```text saída
Buscar em Centro
Levar a Rua do Sol, 4 km
```

Ao conferir `tipo`, o TypeScript descobriu quais campos existem. Isso é uma **união discriminada**, um dos recursos mais úteis da linguagem.

## O tropeço mais comum

```ts tropeco.ts
type Regiao = 'norte' | 'sul' | 'leste'
const buscar = (regiao: Regiao) => regiao

const filtro = { regiao: 'norte' }
buscar(filtro.regiao)
```

O resultado:

```text saída
tropeco.ts:5:8 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'Regiao'.

5 buscar(filtro.regiao)
         ~~~~~~~~~~~~~
```

O valor é `'norte'`, mas o campo de um objeto pode mudar, e o TypeScript anotou só `string`. Duas saídas: `{ regiao: 'norte' } as const`, ou anotar `const filtro: { regiao: Regiao }`.

| Quero aceitar | Tipo |
| --- | --- |
| Qualquer texto | `string` |
| Três palavras | `'norte' \| 'sul' \| 'leste'` |
| Três palavras, ou vazio | `'norte' \| 'sul' \| 'leste' \| null` |
| Textos com um formato | `` `caixa-${number}` `` |

> [!atencao] O dado de fora não conhece a sua lista
>
> Se a região vem de um formulário ou da internet, ela chega como `string`. Confira com o programa rodando antes de tratá-la como `Regiao`.
