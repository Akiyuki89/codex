> [!definicao]
>
> Uma **função guarda** devolve `true` ou `false`, e o retorno é escrito como **`valor is Caixa`**. Isso diz ao conferente: "se eu responder **sim**, pode tratar esse valor como `Caixa`".

> [!analogia] O perito de confiança
>
> O Téo não sabe se um quadro é verdadeiro. Ele chama uma **perita**. Ela examina e diz "é autêntico". A partir daí, o galpão inteiro trata o quadro como autêntico, **confiando nela**. Se ela for descuidada, o erro se espalha com carimbo e tudo.

```animacao
perita-do-quadro-ts
```

## Sem o is, a resposta se perde

```ts semis.ts
interface Caixa {
  codigo: string
}

function ehCaixa(valor: unknown): boolean {
  return typeof valor === 'object' && valor !== null && 'codigo' in valor
}

function mostrar(valor: unknown) {
  if (ehCaixa(valor)) {
    console.log(valor.codigo)
  }
}
```

O resultado:

```text saída
semis.ts:11:17 - error TS18046: 'valor' is of type 'unknown'.

11     console.log(valor.codigo)
                   ~~~~~
```

A função conferiu tudo. Mas `boolean` só diz "sim ou não", e não diz **sobre o quê**.

## Com o is

```ts comis.ts
interface Caixa {
  codigo: string
  peso: number
}

function ehCaixa(valor: unknown): valor is Caixa {
  return (
    typeof valor === 'object' &&
    valor !== null &&
    'codigo' in valor &&
    typeof valor.codigo === 'string' &&
    'peso' in valor &&
    typeof valor.peso === 'number'
  )
}

const recebido: unknown = JSON.parse('{"codigo":"A1","peso":4}')

if (ehCaixa(recebido)) {
  console.log(recebido.codigo, recebido.peso + 1)
} else {
  console.log('não é uma caixa')
}

console.log(ehCaixa({ codigo: 'A1' }), ehCaixa(null), ehCaixa('A1'))
```

O resultado:

```text saída
A1 5
false false false
```

Repare que cada campo foi conferido **por nome e por tipo**.

## Ela pode mentir

```ts mentira.ts
interface Caixa {
  codigo: string
}

function ehCaixa(valor: unknown): valor is Caixa {
  return true
}

const recebido: unknown = 42

if (ehCaixa(recebido)) {
  console.log(recebido.codigo.length)
}
```

O resultado:

```text saída
TypeError: Cannot read properties of undefined (reading 'length')
```

O conferente **não verifica** se o corpo combina com a promessa. Escreva testes para as suas guardas, com valores bons e ruins.

## O não também ensina

```ts nao.ts
type Volume = { tipo: 'caixa'; peso: number } | { tipo: 'carta' }

function ehCaixa(volume: Volume): volume is Extract<Volume, { tipo: 'caixa' }> {
  return volume.tipo === 'caixa' && volume.peso > 0
}

function ver(volume: Volume) {
  if (ehCaixa(volume)) return volume.peso
  const resto = volume
  //    ^?
  return resto.tipo
}

console.log(ver({ tipo: 'caixa', peso: 0 }))
```

O resultado:

```text saída
const resto: {
    tipo: 'carta';
}
caixa
```

Aqui há uma armadilha. A guarda também recusa caixas de peso zero, mas o conferente concluiu que, se ela disse não, **só pode ser carta**. E a saída mostra que era uma caixa. Com `is`, responda `false` **somente** quando o valor não for daquele tipo.

## Em métodos

Dentro de uma classe ou de um objeto, `this is` funciona do mesmo jeito:

```ts metodo.ts
class Caixa {
  nota?: string

  temNota(): this is { nota: string } {
    return this.nota !== undefined
  }
}

const caixa = new Caixa()
caixa.nota = 'N-7'

if (caixa.temNota()) console.log(caixa.nota.toLowerCase())
```

O resultado:

```text saída
n-7
```

| Retorno | Se der `true` | Se der `false` |
| --- | --- | --- |
| `boolean` | Nada muda | Nada muda |
| `valor is Caixa` | É `Caixa` | Não é `Caixa` |

> [!atencao] Muitos campos? Use uma biblioteca
>
> Conferir vinte campos à mão é cansativo, e um esquecimento passa calado. Uma biblioteca de esquemas, como o Zod, escreve a guarda e o tipo a partir de uma descrição só.
