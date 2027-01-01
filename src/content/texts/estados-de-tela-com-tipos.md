> [!definicao]
>
> Uma tela que busca dados passa por **estados**: parada, carregando, com erro ou com os dados. Em vez de vários campos soltos, descreva **cada estado como um tipo**, com um campo que diz qual é. As misturas absurdas deixam de ser possíveis.

> [!analogia] O semáforo
>
> Um semáforo com três lâmpadas independentes pode acender **verde e vermelho** juntos, e dá acidente. Um semáforo de verdade tem **uma chave só**, que gira: vermelho, amarelo ou verde. Ele não precisa de uma regra que proíba a mistura. A mistura **não cabe** nele.

```animacao
semaforo-de-uma-chave-ts
```

## Três lâmpadas soltas

```ts soltas.ts
interface Tela {
  carregando: boolean
  erro: string | null
  caixas: string[] | null
}

const absurda: Tela = {
  carregando: true,
  erro: 'sem rede',
  caixas: ['A1'],
}

function desenhar(tela: Tela) {
  if (tela.carregando) return 'aguarde...'
  if (tela.erro) return tela.erro
  return `${tela.caixas.length} caixas`
}
```

O resultado:

```text saída
soltas.ts:16:13 - error TS18047: 'tela.caixas' is possibly 'null'.

16   return `${tela.caixas.length} caixas`
               ~~~~~~~~~~~
```

A tela absurda passou: está carregando, **com** erro **e** com dados. E o conferente ainda reclamou de `caixas`, que pode ser `null`. Nada no tipo diz que, sem erro e sem espera, os dados existem.

## Uma chave só

```ts chave.ts
type Tela =
  | { estado: 'parada' }
  | { estado: 'carregando' }
  | { estado: 'erro'; mensagem: string }
  | { estado: 'sucesso'; caixas: string[] }

function desenhar(tela: Tela): string {
  switch (tela.estado) {
    case 'parada':
      return 'clique em buscar'
    case 'carregando':
      return 'aguarde...'
    case 'erro':
      return `algo deu errado: ${tela.mensagem}`
    case 'sucesso':
      return `${tela.caixas.length} caixas`
  }
}

console.log(desenhar({ estado: 'carregando' }))
console.log(desenhar({ estado: 'erro', mensagem: 'sem rede' }))
console.log(desenhar({ estado: 'sucesso', caixas: ['A1', 'B2'] }))
```

O resultado:

```text saída
aguarde...
algo deu errado: sem rede
2 caixas
```

Nenhum `null`, nenhuma exclamação. Em `'sucesso'`, as caixas **existem**.

E a mistura não compila:

```ts mistura.ts
type Tela =
  | { estado: 'carregando' }
  | { estado: 'erro'; mensagem: string }

const absurda: Tela = { estado: 'carregando', mensagem: 'sem rede' }
```

O resultado:

```text saída
mistura.ts:5:47 - error TS2353: Object literal may only specify known properties, and 'mensagem' does not exist in type '{ estado: "carregando"; }'.

5 const absurda: Tela = { estado: 'carregando', mensagem: 'sem rede' }
                                                ~~~~~~~~
```

## Um tipo para todas as telas

O miolo muda, e o resto é igual. É um bom lugar para um generic:

```ts generico.ts
type Busca<T> =
  | { estado: 'parada' }
  | { estado: 'carregando' }
  | { estado: 'erro'; mensagem: string }
  | { estado: 'sucesso'; dados: T }

async function executar<T>(acao: () => Promise<T>, mostrar: (busca: Busca<T>) => void) {
  mostrar({ estado: 'carregando' })
  try {
    mostrar({ estado: 'sucesso', dados: await acao() })
  } catch (erro) {
    mostrar({ estado: 'erro', mensagem: erro instanceof Error ? erro.message : 'falhou' })
  }
}

const mostrar = (busca: Busca<number>) => console.log(busca)

await executar(async () => 42, mostrar)
await executar(async () => { throw new Error('sem rede') }, mostrar)

export {}
```

O resultado:

```text saída
{ estado: 'carregando' }
{ estado: 'sucesso', dados: 42 }
{ estado: 'carregando' }
{ estado: 'erro', mensagem: 'sem rede' }
```

## Casos que parecem novos

| Situação | Como descrever |
| --- | --- |
| Lista vazia | `sucesso` com zero itens, ou um estado `vazio` próprio |
| Atualizando, com os dados antigos na tela | `{ estado: 'atualizando'; dados: T }` |
| Erro que permite tentar de novo | Um campo a mais: `podeTentar: boolean` |

Se a situação é **real**, ganha um estado. Se não é, não há como escrevê-la.

## O teste das combinações

**Seu tipo permite absurdos?**

```fluxo
Conte as combinações | Três booleanos dão oito
Conte as que fazem sentido | Quatro, neste caso
Se os números diferem | O tipo permite estados impossíveis
Escreva um tipo para cada estado real | E junte com a barra
```

> [!nao] Bibliotecas já fazem assim
>
> O resultado de busca do TanStack Query tem um campo `status` com essa mesma ideia. Perguntar por ele estreita `data` e `error`.

> [!atencao] Não desmonte o objeto cedo demais
>
> Separar os campos em variáveis soltas antes do `switch`, como `const { estado, ...resto } = tela`, pode desfazer a ligação entre o estado e os dados dele. Pergunte primeiro e pegue os campos dentro de cada caso.
