> [!definicao]
>
> Quando o **tipo de um callback** diz `=> void`, ele promete: "não vou usar o que você devolver". Então qualquer função serve, até uma que devolve número. Já em uma função **declarada** com `: void`, devolver um valor é erro.

> [!analogia] "Não precisa responder"
>
> O Téo diz: "avise cada cliente, **não precisa me contar nada**". Se um ajudante volta contando uma história, tudo bem: o Téo só não escuta. Seria estranho **demitir** o ajudante por falar. Mas, se o próprio ajudante assinou "farei em silêncio" e fala, aí quebrou a promessa **dele**.

```animacao
nao-precisa-responder-ts
```

## O caso que motivou a regra

```ts foreach.ts
const destino: number[] = []

;[4, 9].forEach((peso) => destino.push(peso))

console.log(destino)
```

O resultado:

```text saída
[ 4, 9 ]
```

`push` devolve o novo tamanho da lista. O `forEach` espera um callback `void`. Se o retorno fosse proibido, essa linha comum viraria erro, e todo mundo teria de pôr chaves à toa.

## As duas situações

```ts duas.ts
type AoChegar = (codigo: string) => void

const contar: AoChegar = (codigo) => codigo.length

function registrar(codigo: string): void {
  return codigo.length
}
```

O resultado:

```text saída
duas.ts:6:3 - error TS2322: Type 'number' is not assignable to type 'void'.

6   return codigo.length
    ~~~~~~
```

Só a segunda é recusada.

| Onde está o `void` | Significa | Devolver valor |
| --- | --- | --- |
| No **tipo** de um callback | "Vou ignorar" | Permitido |
| No retorno de uma função **declarada** | "Não devolvo nada" | Erro |

E quem usa `contar` recebe o que o tipo promete:

```ts recebe.ts
type AoChegar = (codigo: string) => void

const contar: AoChegar = (codigo) => codigo.length

const resposta = contar('A1')
//    ^?
console.log(resposta)
```

O resultado:

```text saída
const resposta: void
2
```

O valor existe (é `2`), mas a etiqueta diz `void`: não conte com ele.

## Onde isso morde: async

Uma função `async` devolve uma Promise. Ela também é aceita onde se pede `void`, e aí **ninguém espera**:

```ts morde.ts
async function enviar(codigo: string) {
  await new Promise((pronto) => setTimeout(pronto, 20))
  console.log('enviado', codigo)
}

;['A1', 'B2'].forEach(async (codigo) => {
  await enviar(codigo)
})

console.log('todos enviados?')

export {}
```

O resultado:

```text saída
todos enviados?
enviado A1
enviado B2
```

A frase final saiu **antes** dos envios. Os tipos estão certos, e a ordem, errada. Com `for...of`, cada envio é esperado:

```ts espera.ts
async function enviar(codigo: string) {
  await new Promise((pronto) => setTimeout(pronto, 20))
  console.log('enviado', codigo)
}

for (const codigo of ['A1', 'B2']) {
  await enviar(codigo)
}

console.log('todos enviados')

export {}
```

O resultado:

```text saída
enviado A1
enviado B2
todos enviados
```

## Quando o retorno importa

Se a sua função **vai usar** a resposta, não escreva `void`. Diga o que espera: `boolean`, `string`, `Promise<void>`. Com `=> Promise<void>`, quem passar uma função comum recebe um aviso, e você pode esperar todas.

> [!atencao] undefined é mais rígido
>
> Se você trocar por `=> undefined`, o callback só pode devolver `undefined`, e o `push` seria recusado. Use `undefined` só se quer mesmo proibir.
