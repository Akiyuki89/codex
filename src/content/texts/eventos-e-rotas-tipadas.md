> [!definicao]
>
> Com textos montados em tipos, dá para **derivar nomes**: se a caixa tem o campo `peso`, existe o evento `pesoMudou`. E dá para dizer quais **caminhos** existem no sistema, para que um link errado não compile.

> [!analogia] Placas de rua
>
> A prefeitura tem a lista das ruas. As placas são feitas **a partir da lista**: "Rua X, início", "Rua X, fim". Ninguém inventa placa para rua que não existe. Nasceu uma rua, nascem as placas dela. E uma carta para a "Rua Nrote" volta **antes** de sair do correio.

```animacao
placas-de-rua-ts
```

## Um evento para cada campo

```ts eventos.ts
interface Caixa {
  peso: number
  zona: string
}

type NomeDoEvento = `${keyof Caixa}Mudou`
//   ^?

function observar(caixa: Caixa) {
  const ouvintes: Record<string, ((valor: never) => void) | undefined> = {}

  return {
    quando<Campo extends keyof Caixa>(
      evento: `${Campo}Mudou`,
      ouvinte: (valor: Caixa[Campo]) => void,
    ) {
      ouvintes[evento] = ouvinte
    },
    mudar<Campo extends keyof Caixa>(campo: Campo, valor: Caixa[Campo]) {
      caixa[campo] = valor
      ouvintes[`${campo}Mudou`]?.(valor as never)
    },
  }
}

const caixa = observar({ peso: 4, zona: 'norte' })

caixa.quando('pesoMudou', (peso) => console.log(peso.toFixed(1)))
caixa.quando('zonaMudou', (zona) => console.log(zona.toUpperCase()))

caixa.mudar('peso', 9)
caixa.mudar('zona', 'sul')
```

O resultado:

```text saída
type NomeDoEvento = "pesoMudou" | "zonaMudou"
9.0
SUL
```

Repare no que aconteceu: ao escrever `'pesoMudou'`, o conferente **descobriu** que o Campo era `peso` e que o valor era um número. O nome puxou o tipo.

E um nome errado não passa:

```ts errado.ts
type Campo = 'peso' | 'zona'

declare function quando(evento: `${Campo}Mudou`, ouvinte: () => void): void

quando('pesoMudo', () => {})
```

O resultado:

```text saída
errado.ts:5:8 - error TS2345: Argument of type '"pesoMudo"' is not assignable to parameter of type '"pesoMudou" | "zonaMudou"'.

5 quando('pesoMudo', () => {})
         ~~~~~~~~~~
```

## Rotas que existem

```ts rotas.ts
type Rota = '/' | '/caixas' | `/caixas/${string}` | `/zonas/${'norte' | 'sul'}`

function link(destino: Rota) {
  return `<a href="${destino}">`
}

console.log(link('/caixas/A1'), link('/zonas/sul'))
link('/caixa/A1')
link('/zonas/leste')
```

O resultado:

```text saída
rotas.ts:8:6 - error TS2345: Argument of type '"/caixa/A1"' is not assignable to parameter of type 'Rota'.

8 link('/caixa/A1')
       ~~~~~~~~~~~

rotas.ts:9:6 - error TS2345: Argument of type '"/zonas/leste"' is not assignable to parameter of type 'Rota'.

9 link('/zonas/leste')
       ~~~~~~~~~~~~~~
```

Trocou o nome de uma rota na união? Todos os links antigos viram erro, com o endereço de cada um.

## O buraco do string

`` `/caixas/${string}` `` aceita **qualquer** coisa depois da barra, inclusive outras barras e nada:

```ts buraco.ts
type Rota = `/caixas/${string}`

const estranha: Rota = '/caixas/A1/apagar/tudo'
const vazia: Rota = '/caixas/'
console.log(estranha, vazia)
```

O resultado:

```text saída
/caixas/A1/apagar/tudo /caixas/
```

Para montar endereços com segurança, uma função por rota é melhor: `rotas.caixa('A1')`.

## Quem já faz isso

| Ferramenta | O que entrega |
| --- | --- |
| Next.js | Uma opção que gera a união das rotas do projeto |
| TanStack Router | Links e parâmetros conferidos |
| Nomes de eventos do React | `onClick`, `onChange`, no mesmo padrão |

Os exemplos da tabela vêm da documentação de cada uma e não foram executados aqui.

> [!atencao] Não gere nomes que ninguém procura
>
> `${Campo}Mudou` não aparece em uma busca por "pesoMudou" no projeto. Se a busca importa mais que a economia, escreva os nomes.
