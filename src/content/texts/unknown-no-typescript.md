> [!definicao]
>
> **`unknown`** ("desconhecido") é o tipo de um valor que **pode ser qualquer coisa** e ainda não foi conferido. Guardar é livre. Usar, só depois de descobrir o que é.

> [!analogia] A caixa lacrada sem remetente
>
> Chega uma caixa lacrada, sem nada escrito. Recebê-la não tem problema: vai para a mesa. Mas ninguém a põe na esteira, nem diz "são livros", sem **abrir e olhar**. Com o `any`, ela iria direto para o caminhão.

```animacao
caixa-lacrada-na-mesa-ts
```

## Entrar pode, usar não

```ts lacrada.ts
const chegou: unknown = JSON.parse('{"peso":4}')

console.log(chegou)
console.log(chegou.peso)
const texto: string = chegou
```

O resultado:

```text saída
lacrada.ts:4:13 - error TS18046: 'chegou' is of type 'unknown'.

4 console.log(chegou.peso)
              ~~~~~~

lacrada.ts:5:7 - error TS2322: Type 'unknown' is not assignable to type 'string'.

5 const texto: string = chegou
        ~~~~~
```

Mostrar na tela pode. Pegar um campo ou guardar como texto, não.

## Abrir a caixa

Cada pergunta estreita o que se sabe:

```ts abrir.ts
function descrever(valor: unknown): string {
  if (typeof valor === 'string') return `texto com ${valor.length} letras`
  if (typeof valor === 'number') return `número, e o dobro é ${valor * 2}`
  if (Array.isArray(valor)) return `lista com ${valor.length} itens`
  if (valor instanceof Date) return `data do ano ${valor.getFullYear()}`
  if (valor === null) return 'vazio'

  return 'outra coisa'
}

console.log(descrever('livros'))
console.log(descrever(21))
console.log(descrever([1, 2, 3]))
console.log(descrever(null))
```

O resultado:

```text saída
texto com 6 letras
número, e o dobro é 42
lista com 3 itens
vazio
```

Dentro de cada `if`, o valor já tem tipo, e o editor completa normalmente.

## Um objeto vindo de fora

Para objetos são três perguntas: é objeto? não é `null`? tem o campo?

```ts pedido.ts
type Pedido = { cliente: string; peso: number }

function lerPedido(texto: string): Pedido {
  const dados: unknown = JSON.parse(texto)

  if (
    typeof dados === 'object' && dados !== null &&
    'cliente' in dados && typeof dados.cliente === 'string' &&
    'peso' in dados && typeof dados.peso === 'number'
  ) {
    return { cliente: dados.cliente, peso: dados.peso }
  }

  throw new Error('Pedido fora do formato')
}

console.log(lerPedido('{"cliente":"Lia","peso":4}'))

try {
  lerPedido('{"cliente":"Lia","peso":"4"}')
} catch (erro) {
  console.log('Recusado:', (erro as Error).message)
}
```

O resultado:

```text saída
{ cliente: 'Lia', peso: 4 }
Recusado: Pedido fora do formato
```

O `dados !== null` é necessário porque, no JavaScript, `typeof null` é `'object'`.

É bastante texto para dois campos. Com formatos grandes, uma biblioteca como o **Zod** faz essas perguntas por você.

## any e unknown, frente a frente

| | `any` | `unknown` |
| --- | --- | --- |
| Aceita qualquer valor | Sim | Sim |
| Deixa usar sem conferir | Sim | **Não** |
| Cabe em uma variável `string` | Sim | Não |
| Contagia o que encosta | Sim | Não |

`unknown` é o `any` com tranca. Onde hoje há um `any` na entrada de uma função, trocar por `unknown` mostra quais conferências faltavam.

## Onde usar

- Resposta da internet, arquivo lido, `localStorage`.
- O erro recebido no `catch`.
- Parâmetro de uma função que aceita de tudo, como um registrador.

> [!atencao] Não pule a conferência com as
>
> `chegou as Pedido` transforma `unknown` em `Pedido` sem olhar. É abrir mão da única vantagem. Se você afirma, seja em um lugar só, **depois** de conferir.
