> [!definicao]
>
> Um **limite** (em inglês, *constraint*) restringe o espaço em branco. **`<T extends ComPeso>`** quer dizer: "aceito qualquer tipo, **desde que** tenha peso". Em troca, a função pode usar o peso.

> [!analogia] "Qualquer coisa que tenha alça"
>
> O gancho do galpão ergue uma mala, um balde ou uma cesta. Não importa o que é, **desde que tenha alça**. Uma melancia não tem, e é recusada na entrada. E, quando o gancho devolve a mala, ela volta **mala**, com rodinhas e tudo. Não vira "uma coisa com alça".

```animacao
desde-que-tenha-alca-ts
```

## Sem limite, sem acesso

```ts sem.ts
function maisPesada<T>(a: T, b: T) {
  return a.peso > b.peso ? a : b
}
```

O resultado:

```text saída
sem.ts(2,12): error TS2339: Property 'peso' does not exist on type 'T'.
sem.ts(2,21): error TS2339: Property 'peso' does not exist on type 'T'.
```

## Com limite

```ts com.ts
interface ComPeso {
  peso: number
}

function maisPesada<T extends ComPeso>(a: T, b: T) {
  return a.peso > b.peso ? a : b
}

const vencedora = maisPesada(
  { peso: 4, cor: 'azul' },
  { peso: 9, cor: 'verde' },
)
console.log(vencedora.cor)
//          ^?
maisPesada(4, 9)
```

O resultado:

```text saída
const vencedora: {
    peso: number;
    cor: string;
}
com.ts:15:12 - error TS2345: Argument of type 'number' is not assignable to parameter of type 'ComPeso'.

15 maisPesada(4, 9)
              ~
```

A função só conhece o `peso`. Mas o resultado ainda tem `cor`, porque T guardou o tipo **inteiro** de quem chamou.

## Por que não usar só ComPeso?

```ts so.ts
interface ComPeso {
  peso: number
}

function maisPesada(a: ComPeso, b: ComPeso) {
  return a.peso > b.peso ? a : b
}

const vencedora = maisPesada({ peso: 4, cor: 'azul' } as ComPeso, { peso: 9 })
//    ^?
vencedora.cor
```

O resultado:

```text saída
const vencedora: ComPeso
so.ts:11:11 - error TS2339: Property 'cor' does not exist on type 'ComPeso'.

11 vencedora.cor
             ~~~
```

| Assinatura | Aceita | Devolve |
| --- | --- | --- |
| `(a: ComPeso): ComPeso` | Qualquer coisa com peso | Só o que `ComPeso` tem |
| `<T extends ComPeso>(a: T): T` | Qualquer coisa com peso | O tipo de quem chamou |

Se a função **não devolve** o item, a primeira é suficiente e mais curta.

## Limites comuns

| Limite | Aceita |
| --- | --- |
| `T extends string` | Textos, guardando o valor exato |
| `T extends { length: number }` | Textos, listas, tudo que tem tamanho |
| `T extends object` | Objetos, listas e funções |
| `T extends readonly unknown[]` | Listas e tuplas |
| `K extends keyof T` | O nome de um campo de T |

```ts comuns.ts
function maior<T extends { length: number }>(a: T, b: T) {
  return a.length >= b.length ? a : b
}

console.log(maior('galpão', 'doca'), maior([1], [2, 3]))
```

O resultado:

```text saída
galpão [ 2, 3 ]
```

## Devolver o limite não é devolver T

```ts mentira.ts
interface ComPeso {
  peso: number
}

function zerar<T extends ComPeso>(item: T): T {
  return { peso: 0 }
}
```

O resultado:

```text saída
mentira.ts:6:3 - error TS2322: Type '{ peso: number; }' is not assignable to type 'T'.
  '{ peso: number; }' is assignable to the constraint of type 'T', but 'T' could be instantiated with a different subtype of constraint 'ComPeso'.

6   return { peso: 0 }
    ~~~~~~
```

Quem chamou com `{ peso, cor }` espera de volta algo **com cor**. Um objeto novo só com peso não cumpre. O certo é copiar o que veio: `return { ...item, peso: 0 }`.

## Não é herança

A palavra é a mesma da classe, mas a pergunta é outra: "T **cabe** em…?". Não é preciso que ninguém tenha declarado nada. Um objeto solto com o campo certo passa.

> [!atencao] Limite grande demais afasta quem usa
>
> Se a função só lê `peso`, não exija `T extends Caixa`, com dez campos. Peça o mínimo: `{ peso: number }`.
