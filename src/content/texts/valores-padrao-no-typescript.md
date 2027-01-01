> [!definicao]
>
> Um **valor padrão** é usado quando o argumento não vem: `function f(copias = 1)`. Ele faz três trabalhos: torna o parâmetro dispensável, define a reserva e **conta o tipo** ao TypeScript.

> [!analogia] "O de sempre"
>
> Cliente antigo chega e diz só o código. O atendente não pergunta quantas etiquetas: imprime **uma**, que é o de sempre. Se o cliente pede três, são três. Em nenhum caso o atendente fica sem saber o que fazer.

```animacao
o-de-sempre-ts
```

## Uma linha, três efeitos

```ts copias.ts
function imprimir(codigo: string, copias = 1, urgente = false) {
//       ^?
  return `${codigo} x${copias}${urgente ? ' URGENTE' : ''}`
}

console.log(imprimir('A1'))
console.log(imprimir('B2', 3, true))
```

O resultado:

```text saída
function imprimir(codigo: string, copias?: number, urgente?: boolean): string
A1 x1
B2 x3 URGENTE
```

Você não escreveu `number` nem `boolean`. Eles vieram do `1` e do `false`. E repare no `?` da assinatura mostrada pelo editor: para quem chama, os dois são opcionais.

## Melhor que o ponto de interrogação

Com `?`, sobra a dúvida dentro da função. Com o padrão, não:

| | `copias?: number` | `copias = 1` |
| --- | --- | --- |
| Quem chama pode pular? | Sim | Sim |
| Tipo dentro da função | `number \| undefined` | `number` |
| Precisa conferir? | Sim | Não |

Use `?` só quando a **ausência** tem um significado próprio.

## Quando a dedução é larga demais

O valor `'kg'` faz o TypeScript deduzir "um texto qualquer". Se só duas unidades são aceitas, anote:

```ts unidade.ts
function pesar(valor: number, unidade: 'kg' | 'g' = 'kg') {
  return `${valor} ${unidade}`
}

console.log(pesar(4))
pesar(4, 'toneladas')
```

O resultado:

```text saída
unidade.ts:6:10 - error TS2345: Argument of type '"toneladas"' is not assignable to parameter of type '"g" | "kg" | undefined'.

6 pesar(4, 'toneladas')
           ~~~~~~~~~~~
```

O mesmo vale para listas: `itens = []` não diz o que a lista guarda. Escreva `itens: string[] = []`.

## null não aciona o padrão

```ts nulo.ts
function imprimir(copias: number | null = 1) {
  return copias
}

console.log(imprimir(), imprimir(undefined), imprimir(null))
```

O resultado:

```text saída
1 1 null
```

Não mandar e mandar `undefined` dão no mesmo. `null` é um valor escolhido, e o JavaScript o respeita. Se `null` também deve virar 1, resolva dentro: `const total = copias ?? 1`.

## Um padrão pode usar outro

A conta é feita a cada chamada, da esquerda para a direita:

```ts conta.ts
function etiqueta(codigo: string, arquivo = `${codigo.toLowerCase()}.pdf`, criadaEm = new Date(0)) {
  return `${arquivo} (${criadaEm.getUTCFullYear()})`
}

console.log(etiqueta('A1'))
```

O resultado:

```text saída
a1.pdf (1970)
```

Se o padrão for `new Date()`, cada chamada pega a hora **daquele momento**.

> [!nao] Um padrão antes de um obrigatório
>
> É permitido: `function f(copias = 1, codigo: string)`. Mas quem chama terá de escrever `f(undefined, 'A1')`. Deixe os que têm padrão no fim.

> [!atencao] Padrão não corrige valor errado
>
> `copias = 1` não entra quando alguém manda `0` ou `NaN`. Se só números positivos servem, confira dentro da função.
