> [!definicao]
>
> A pasta **`shared/`** guarda o que **a tela e o servidor precisam em comum**: tipos, funções de cálculo, regras de validação. Ela é um terreno neutro: não pode depender nem do Vue, nem do servidor.

> [!analogia] A régua da obra
>
> O arquiteto desenha no escritório, e o pedreiro levanta a parede na obra. Os dois usam **metro**, e não "palmos do arquiteto" e "palmos do pedreiro". Se cada um medisse do seu jeito, a porta não caberia. O `shared` é a medida combinada.

```animacao
medida-combinada-nuxtjs
```

## O problema: a regra escrita duas vezes

O total da estadia aparece na tela e é cobrado pelo servidor. Com duas cópias da conta, um dia alguém muda o desconto só numa. A tela mostra R$ 900, e o cartão é cobrado em R$ 960.

## Uma regra, dois lados

```ts shared/types/estadia.ts
export interface Estadia {
  noites: number
  diaria: number
}
```

```ts shared/utils/total.ts
export function totalDaEstadia({ noites, diaria }: Estadia) {
  const bruto = noites * diaria
  return noites >= 7 ? bruto * 0.9 : bruto
}
```

O servidor cobra:

```ts server/api/orcamento.get.ts
import { defineHandler, getQuery } from 'nuxt/server'

export default defineHandler((event) => {
  const noites = Number(getQuery(event).noites)
  return { total: totalDaEstadia({ noites, diaria: 300 }) }
})
```

A tela mostra:

```vue app/app.vue
<script setup lang="ts">
const estadia = ref<Estadia>({ noites: 7, diaria: 300 })
</script>

<template>
  <output>Total: R$ {{ totalDaEstadia(estadia) }}</output>
</template>
```

```bash
curl -s -w '\n' 'http://localhost:3000/api/orcamento?noites=7'
curl -s http://localhost:3000/ | grep -o '<output>.*</output>'
```

```text Resposta
{"total":1890}
<output>Total: R$ 1890</output>
```

Repare: nem a função nem o tipo `Estadia` foram importados, em nenhum dos dois lados.

## O que chega sozinho

```arvore
shared/
├── types/
│   └── estadia.ts      # chega sozinho
├── utils/
│   ├── total.ts        # chega sozinho
│   └── datas/
│       └── feriados.ts # não chega
└── regras.ts           # não chega
```

O que não chega é importado com o apelido **`#shared`**, igual nos dois lados:

```ts shared/regras.ts
export const MAXIMO_DE_NOITES = 30
```

```ts app/utils/limite.ts
import { MAXIMO_DE_NOITES } from '#shared/regras'

export const cabeNoLimite = (noites: number) => noites <= MAXIMO_DE_NOITES
```

## O que pode morar aqui

> [!sim] Bom para shared
>
> Tipos do que a API devolve, contas, formatação de datas e preços, esquemas de [validação](/conceitos/validacao-no-nuxt).

> [!nao] Não ponha aqui
>
> `ref`, `useRoute`, acesso ao banco, leitura de arquivos, senhas. O build recusa o import de `nuxt/server` nesta pasta.

E lembre: o que está em `shared` e é usado por uma tela **vai para o navegador**. Qualquer visitante pode ler. Uma regra secreta de desconto deve ficar em `server/`.

> [!atencao] A tela confere, o servidor decide
>
> Usar a mesma função nos dois lados é conforto para quem digita. A conta que vale é a do servidor, feita com os dados que **ele** buscou. Nunca aceite o total calculado pelo navegador.
