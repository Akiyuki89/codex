> [!definicao]
>
> Um **parâmetro opcional** pode ficar de fora da chamada. Marca-se com **`?`** depois do nome. Dentro da função, o tipo dele ganha "ou `undefined`", e por isso é preciso conferir antes de usar.

> [!analogia] O campo "observação"
>
> No balcão, o atendente pergunta código e peso. "**Alguma observação?**" Se o cliente não tem, segue a vida. Mas o atendente não pode ler em voz alta uma observação que não foi dada: antes, olha se há algo escrito.

```animacao
alguma-observacao-ts
```

## Com e sem

```ts balcao.ts
function etiquetar(codigo: string, observacao?: string) {
  if (observacao === undefined) return codigo

  return `${codigo} (${observacao})`
}

console.log(etiquetar('A1'))
console.log(etiquetar('B2', 'frágil'))
```

O resultado:

```text saída
A1
B2 (frágil)
```

## Usar sem conferir

```ts direto.ts
function etiquetar(codigo: string, observacao?: string) {
  return codigo + observacao.toUpperCase()
}
```

O resultado:

```text saída
direto.ts:2:19 - error TS18048: 'observacao' is possibly 'undefined'.

2   return codigo + observacao.toUpperCase()
                    ~~~~~~~~~~
```

Os três remédios são os de sempre: um `if`, o `?.` ou o `??`:

```ts curto.ts
function etiquetar(codigo: string, observacao?: string) {
  return codigo + (observacao?.toUpperCase() ?? '')
}

console.log(etiquetar('A1'), etiquetar('B2', ' frágil'))
```

O resultado:

```text saída
A1 B2 FRÁGIL
```

## A ordem importa

Os argumentos são casados pela posição. Um opcional no meio deixaria a conta impossível:

```ts ordem.ts
function etiquetar(codigo?: string, peso: number) {
  return `${codigo}: ${peso}`
}
```

O resultado:

```text saída
ordem.ts:1:37 - error TS1016: A required parameter cannot follow an optional parameter.

1 function etiquetar(codigo?: string, peso: number) {
                                      ~~~~
```

Regra: **primeiro os obrigatórios, depois os opcionais**.

## Pular um do meio

Com dois opcionais, para mandar só o último, escreva `undefined` no lugar do outro:

```ts pular.ts
function etiquetar(codigo: string, observacao?: string, copias?: number) {
  return `${codigo} x${copias ?? 1} ${observacao ?? ''}`.trim()
}

console.log(etiquetar('A1', undefined, 3))
```

O resultado:

```text saída
A1 x3
```

Se isso começa a acontecer bastante, é hora de trocar por um **objeto de opções**, em que cada coisa tem nome.

## Opcional, padrão ou obrigatório?

| Situação | Escrita |
| --- | --- |
| Sem ele, o comportamento é outro | `observacao?: string` |
| Sem ele, há um valor óbvio | `copias = 1` |
| A função não faz sentido sem ele | `codigo: string` |

> [!nao] E em JavaScript puro?
>
> Lá, todo parâmetro é opcional: quem não mandar, mandou `undefined`. O TypeScript inverte a regra. Tudo é obrigatório, e o `?` é a exceção, à vista de todos.

> [!atencao] Não marque como opcional para calar um erro
>
> Se `etiquetar()` sem código deixou de dar erro porque você pôs um `?`, o problema só mudou de lugar: agora é a função que recebe `undefined`. Pergunte se **faz sentido** não mandar.
