> [!definicao]
>
> Uma caixa de vidro serve onde se pede uma caixa. E um **fornecedor de** caixas de vidro, serve onde se pede um fornecedor de caixas? E um **recebedor**? A resposta muda. **Variância** é o nome dessa pergunta: a troca vale no mesmo sentido (**covariância**) ou no sentido contrário (**contravariância**).

> [!analogia] Padaria e lixeira
>
> Você precisa de **quem forneça** comida. Uma padaria, que só fornece pão, serve: pão é comida. Agora você precisa de **quem receba qualquer lixo**. Uma lixeira só de papel **não** serve, porque vão jogar casca de banana. Mas, para quem só descarta papel, a lixeira que aceita tudo serve muito bem. O sentido se inverteu.

```animacao
padaria-e-lixeira-ts
```

## Quem entrega

```ts entrega.ts
interface Caixa { codigo: string }
interface CaixaDeVidro extends Caixa { forro: string }

type Fornecedor<T> = () => T

declare let deCaixas: Fornecedor<Caixa>
declare let deVidro: Fornecedor<CaixaDeVidro>

deCaixas = deVidro
deVidro = deCaixas
```

O resultado:

```text saída
entrega.ts:10:1 - error TS2322: Type 'Fornecedor<Caixa>' is not assignable to type 'Fornecedor<CaixaDeVidro>'.
  Property 'forro' is missing in type 'Caixa' but required in type 'CaixaDeVidro'.

10 deVidro = deCaixas
   ~~~~~~~

  entrega.ts:2:40 - 'forro' is declared here.
    2 interface CaixaDeVidro extends Caixa { forro: string }
                                             ~~~~~
```

A primeira troca passou, e a segunda não. Pediram uma caixa, e veio uma de vidro: ótimo. Pediram uma de vidro, e veio uma qualquer: falta o forro. É a **covariância**: a troca segue o **mesmo** sentido do item.

## Quem recebe

```ts recebe.ts
interface Caixa { codigo: string }
interface CaixaDeVidro extends Caixa { forro: string }

type Recebedor<T> = (item: T) => void

declare let deCaixas: Recebedor<Caixa>
declare let deVidro: Recebedor<CaixaDeVidro>

deVidro = deCaixas
deCaixas = deVidro
```

O resultado:

```text saída
recebe.ts:10:1 - error TS2322: Type 'Recebedor<CaixaDeVidro>' is not assignable to type 'Recebedor<Caixa>'.
  Property 'forro' is missing in type 'Caixa' but required in type 'CaixaDeVidro'.

10 deCaixas = deVidro
   ~~~~~~~~

  recebe.ts:2:40 - 'forro' is declared here.
    2 interface CaixaDeVidro extends Caixa { forro: string }
                                             ~~~~~
```

Agora é o contrário. Quem sabe lidar com **qualquer** caixa lida com as de vidro. Quem só sabe de vidro procuraria o forro em uma caixa comum. É a **contravariância**: o sentido **inverte**.

| O tipo só… | Serve no lugar de um fornecedor ou recebedor de `Caixa`? | Nome |
| --- | --- | --- |
| Entrega T | O de `CaixaDeVidro` serve | Covariante |
| Recebe T | O de `CaixaDeVidro` **não** serve | Contravariante |
| Entrega e recebe T | Só o exato | Invariante |

## Onde isso aparece na vida real

Ao passar uma função que **exige demais**:

```ts real.ts
interface Evento { quando: string }
interface EventoDeEntrega extends Evento { codigo: string }

function aoAcontecer(ouvinte: (evento: Evento) => void) {
  ouvinte({ quando: 'agora' })
}

aoAcontecer((evento: EventoDeEntrega) => console.log(evento.codigo.toUpperCase()))
```

O resultado:

```text saída
real.ts:8:13 - error TS2345: Argument of type '(evento: EventoDeEntrega) => void' is not assignable to parameter of type '(evento: Evento) => void'.
  Types of parameters 'evento' and 'evento' are incompatible.
    Property 'codigo' is missing in type 'Evento' but required in type 'EventoDeEntrega'.

8 aoAcontecer((evento: EventoDeEntrega) => console.log(evento.codigo.toUpperCase()))
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  real.ts:2:44 - 'codigo' is declared here.
    2 interface EventoDeEntrega extends Evento { codigo: string }
                                                 ~~~~~~
```

O ouvinte quer um `codigo` que nem todo evento tem. O conferente evitou um erro em execução.

## A folga dos métodos

Essa conferência vale para campos escritos como **função com seta**. Para **métodos**, o TypeScript afrouxa a regra:

```ts folga.ts
interface Caixa { codigo: string }
interface CaixaDeVidro extends Caixa { forro: string }

const a: { guardar(item: Caixa): void } = { guardar: (item: CaixaDeVidro) => {} }
const b: { guardar: (item: Caixa) => void } = { guardar: (item: CaixaDeVidro) => {} }
```

O resultado:

```text saída
folga.ts:5:49 - error TS2322: Type '(item: CaixaDeVidro) => void' is not assignable to type '(item: Caixa) => void'.
  Types of parameters 'item' and 'item' are incompatible.
    Property 'forro' is missing in type 'Caixa' but required in type 'CaixaDeVidro'.

5 const b: { guardar: (item: Caixa) => void } = { guardar: (item: CaixaDeVidro) => {} }
                                                  ~~~~~~~

  folga.ts:2:40 - 'forro' is declared here.
    2 interface CaixaDeVidro extends Caixa { forro: string }
                                             ~~~~~

  folga.ts:5:12 - The expected type comes from property 'guardar' which is declared here on type '{ guardar: (item: Caixa) => void; }'
    5 const b: { guardar: (item: Caixa) => void } = { guardar: (item: CaixaDeVidro) => {} }
                 ~~~~~~~
```

O valor é o mesmo nas duas linhas. Mudou a escrita do contrato: a primeira usa a forma de método e passou; a segunda usa a seta e foi recusada. Prefira a seta em contratos, para ganhar a checagem completa. A opção que liga essa conferência é a `strictFunctionTypes`, que faz parte do `strict`.

## A brecha das listas

```ts brecha.ts
interface Caixa { codigo: string }
interface CaixaDeVidro extends Caixa { forro: string }

const vidros: CaixaDeVidro[] = [{ codigo: 'V1', forro: 'espuma' }]
const caixas: Caixa[] = vidros

caixas.push({ codigo: 'X9' })
console.log(vidros.map((vidro) => vidro.forro.length))
```

O resultado:

```text saída
TypeError: Cannot read properties of undefined (reading 'length')
```

Uma lista entrega **e** recebe, e deveria ser exata. O TypeScript aceita a troca por praticidade, e a brecha existe. A defesa é pedir `readonly Caixa[]` quando a função só lê: sem `push`, não há como estragar.

> [!atencao] Não decore os nomes, faça a pergunta
>
> "Esta peça **entrega** ou **recebe**?" Quem entrega pode ser mais específico. Quem recebe precisa ser mais tolerante.
