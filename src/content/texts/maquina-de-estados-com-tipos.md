> [!definicao]
>
> Uma **máquina de estados** é uma lista de **situações** possíveis e das **setas** permitidas entre elas. Um pedido vai de "aberto" para "pago", e de "pago" para "enviado", mas nunca de "aberto" direto para "enviado". Com tipos, a seta proibida **não compila**.

> [!analogia] O mapa do trenzinho
>
> O trenzinho do galpão só anda nos **trilhos**. Da estação "aberto" sai um trilho para "pago". Não existe trilho de "aberto" para "enviado". Ninguém precisa pôr um guarda proibindo: o caminho **não foi construído**.

```animacao
trilhos-do-trenzinho-ts
```

## O perigo de mudar o campo direto

```ts direto.ts
type Estado = 'aberto' | 'pago' | 'enviado' | 'cancelado'

const pedido: { codigo: string; estado: Estado } = { codigo: 'P1', estado: 'aberto' }

pedido.estado = 'enviado'
console.log(pedido)
```

O resultado:

```text saída
{ codigo: 'P1', estado: 'enviado' }
```

O pedido foi enviado sem pagar. Cada **valor** é válido, mas a **mudança** não é.

## Os trilhos em uma tabela

```ts tabela.ts
const trilhos = {
  aberto: ['pago', 'cancelado'],
  pago: ['enviado', 'cancelado'],
  enviado: [],
  cancelado: [],
} as const

type Estado = keyof typeof trilhos
type Destino<E extends Estado> = (typeof trilhos)[E][number]

type DeAberto = Destino<'aberto'>
//   ^?
type DeEnviado = Destino<'enviado'>
//   ^?

function mudar<E extends Estado>(de: E, para: Destino<E>) {
  return `${de} -> ${para}`
}

console.log(mudar('aberto', 'pago'))
mudar('aberto', 'enviado')
mudar('enviado', 'pago')
```

O resultado:

```text saída
type DeAberto = "cancelado" | "pago"
type DeEnviado = never
tabela.ts:21:17 - error TS2345: Argument of type '"enviado"' is not assignable to parameter of type '"cancelado" | "pago"'.

21 mudar('aberto', 'enviado')
                   ~~~~~~~~~

tabela.ts:22:18 - error TS2345: Argument of type '"pago"' is not assignable to parameter of type 'never'.

22 mudar('enviado', 'pago')
                    ~~~~~~
```

`enviado` é o fim da linha: dele não sai trilho, e o tipo do destino é `never`. A tabela existe também com o programa rodando, e serve para desenhar os botões da tela.

## Estados que carregam dados

Um pedido pago tem um recibo. Um enviado tem um rastreio. Com uma união, cada passo é uma função que **só aceita** o estado anterior:

```ts passos.ts
type Aberto = { estado: 'aberto'; codigo: string }
type Pago = { estado: 'pago'; codigo: string; recibo: string }
type Enviado = { estado: 'enviado'; codigo: string; recibo: string; rastreio: string }

function pagar(pedido: Aberto, recibo: string): Pago {
  return { ...pedido, estado: 'pago', recibo }
}

function enviar(pedido: Pago, rastreio: string): Enviado {
  return { ...pedido, estado: 'enviado', rastreio }
}

const aberto: Aberto = { estado: 'aberto', codigo: 'P1' }
const pago = pagar(aberto, 'R-9')
console.log(enviar(pago, 'BR-77'))

enviar(aberto, 'BR-78')
```

O resultado:

```text saída
passos.ts:17:8 - error TS2741: Property 'recibo' is missing in type 'Aberto' but required in type 'Pago'.

17 enviar(aberto, 'BR-78')
          ~~~~~~

  passos.ts:2:47 - 'recibo' is declared here.
    2 type Pago = { estado: 'pago'; codigo: string; recibo: string }
                                                    ~~~~~~
```

Não dá para enviar o que não foi pago. A regra do negócio virou tipo.

## Estados e eventos juntos

Quando muitos eventos chegam de fora, junte tudo em uma função que recebe o estado e o evento:

```ts eventos.ts
type Pedido =
  | { estado: 'aberto' }
  | { estado: 'pago'; recibo: string }
  | { estado: 'enviado'; rastreio: string }

type Evento = { tipo: 'PAGAR'; recibo: string } | { tipo: 'ENVIAR'; rastreio: string }

function proximo(pedido: Pedido, evento: Evento): Pedido {
  switch (pedido.estado) {
    case 'aberto':
      return evento.tipo === 'PAGAR' ? { estado: 'pago', recibo: evento.recibo } : pedido
    case 'pago':
      return evento.tipo === 'ENVIAR' ? { estado: 'enviado', rastreio: evento.rastreio } : pedido
    case 'enviado':
      return pedido
  }
}

const eventos: Evento[] = [
  { tipo: 'ENVIAR', rastreio: 'cedo demais' },
  { tipo: 'PAGAR', recibo: 'R-9' },
  { tipo: 'ENVIAR', rastreio: 'BR-77' },
]

let pedido: Pedido = { estado: 'aberto' }
for (const evento of eventos) {
  pedido = proximo(pedido, evento)
  console.log(evento.tipo, '->', pedido.estado)
}
```

O resultado:

```text saída
ENVIAR -> aberto
PAGAR -> pago
ENVIAR -> enviado
```

O primeiro `ENVIAR` chegou cedo e não teve efeito. É o mesmo desenho do `useReducer` do React.

## Qual usar

| Jeito | Bom para |
| --- | --- |
| Tabela de trilhos | Muitos estados sem dados próprios |
| Uma função por passo | Regras de negócio, com dados em cada passo |
| Função de estado e evento | Telas e jogos, com eventos vindos de fora |
| Biblioteca, como o XState | Estados dentro de estados, esperas, desenho do fluxo |

> [!atencao] O banco não conhece os seus tipos
>
> O pedido que vem do banco tem `estado: string`. Confira o valor ao ler, e faça a gravação exigir o estado anterior: `UPDATE ... WHERE estado = 'pago'`. Assim duas pessoas não enviam o mesmo pedido.
