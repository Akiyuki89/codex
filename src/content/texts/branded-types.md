> [!definicao]
>
> Um **tipo com marca** é um tipo comum somado a uma etiqueta que só existe na conferência. Ele serve para separar valores que têm o **mesmo formato** e significados diferentes, como quilos e reais, ou o id do cliente e o id do pedido.

> [!analogia] Duas caixas brancas iguais
>
> Duas caixas brancas, do mesmo tamanho. Uma tem sal, a outra tem açúcar. Quem olha de fora não distingue. O Téo passa uma **fita azul** na do sal e uma **fita rosa** na do açúcar. A fita não muda o conteúdo nem o peso. Mas, a partir dali, ninguém troca uma pela outra.

```animacao
fita-azul-e-rosa-ts
```

## O engano que passa

```ts engano.ts
type IdCliente = number
type IdPedido = number

function cancelar(pedido: IdPedido) {
  console.log('Cancelando o pedido', pedido)
}

const cliente: IdCliente = 7
cancelar(cliente)
```

O resultado:

```text saída
Cancelando o pedido 7
```

Foi cancelado o pedido 7, que é de outra pessoa. O conferente aprovou porque os dois são `number`.

## A fita

```ts marca.ts
type IdCliente = number & { readonly marca: 'IdCliente' }
type IdPedido = number & { readonly marca: 'IdPedido' }

function cancelar(pedido: IdPedido) {
  console.log('Cancelando o pedido', pedido)
}

const cliente = 7 as IdCliente
cancelar(cliente)
cancelar(7)
```

O resultado:

```text saída
marca.ts:9:10 - error TS2345: Argument of type 'IdCliente' is not assignable to parameter of type 'IdPedido'.
  Type 'IdCliente' is not assignable to type '{ readonly marca: "IdPedido"; }'.
    Types of property 'marca' are incompatible.
      Type '"IdCliente"' is not assignable to type '"IdPedido"'.

9 cancelar(cliente)
           ~~~~~~~

marca.ts:10:10 - error TS2345: Argument of type 'number' is not assignable to parameter of type 'IdPedido'.
  Type 'number' is not assignable to type '{ readonly marca: "IdPedido"; }'.

10 cancelar(7)
            ~
```

Agora nem o id trocado nem um número solto passam.

O campo `marca` **não existe** com o programa rodando: o valor é só o número 7. É uma ficção combinada com o conferente.

## Um lugar só para aplicar

O `as` afirma sem conferir. Por isso ele deve aparecer **em uma função**, que confere antes:

```ts quilos.ts
type Quilos = number & { readonly marca: 'Quilos' }

function emQuilos(valor: number): Quilos {
  if (!Number.isFinite(valor) || valor <= 0) {
    throw new Error(`Peso inválido: ${valor}`)
  }

  return valor as Quilos
}

function calcularFrete(peso: Quilos) {
  return peso * 3
}

console.log(calcularFrete(emQuilos(4)))

try {
  emQuilos(-2)
} catch (erro) {
  console.log((erro as Error).message)
}
```

O resultado:

```text saída
12
Peso inválido: -2
```

Ganhou-se mais do que um nome. Quem recebe `Quilos` sabe que o valor **já foi conferido**. Não é preciso testar de novo em cada função.

## Como o valor se comporta

```ts conta.ts
type Quilos = number & { readonly marca: 'Quilos' }

const a = 2 as Quilos
const b = 3 as Quilos

const soma = a + b
//    ^?
```

O resultado:

```text saída
const soma: number
```

A conta funciona, e o resultado volta a ser `number`, sem a fita. Se precisar dela, passe pela função de novo.

## Quando vale o trabalho

| Situação | Vale? |
| --- | --- |
| Ids de coisas diferentes no mesmo código | Sim |
| Dinheiro em centavos e em reais | Sim |
| Texto que já passou por validação, como e-mail | Sim |
| Idade, quantidade, título | Não |

Para criar a marca com menos texto repetido, muitos projetos usam um tipo auxiliar: `type Marca<T, Nome> = T & { readonly marca: Nome }`.

> [!atencao] A marca some no JSON
>
> Um id que volta de uma API é um número puro, sem fita. Passe-o pela função que confere assim que ele entrar no programa.
