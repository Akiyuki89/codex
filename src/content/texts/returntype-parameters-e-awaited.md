> [!definicao]
>
> Três tipos prontos que **leem uma função**. **`Parameters`** diz o que **entra**. **`ReturnType`** diz o que **sai**. **`Awaited`** abre uma `Promise` e diz o que **chega** dentro dela.

> [!analogia] Observar a máquina
>
> O Téo comprou uma máquina sem ficha. Ele não a desmonta: olha o **buraco de entrada** e a **bandeja de saída**. "Entra uma caixa e um número, sai uma etiqueta." Se a bandeja entrega um **vale** para buscar depois, ele quer saber o que o vale **vai trazer**.

```animacao
entrada-e-saida-da-maquina-ts
```

## Entrada e saída

```ts maquina.ts
function etiquetar(codigo: string, peso: number, urgente = false) {
  return { texto: `${codigo}/${peso}`, urgente }
}

type Entra = Parameters<typeof etiquetar>
//   ^?
type Sai = ReturnType<typeof etiquetar>
//   ^?
type Primeiro = Parameters<typeof etiquetar>[0]
//   ^?
```

O resultado:

```text saída
type Entra = [codigo: string, peso: number, urgente?: boolean | undefined]
type Sai = {
    texto: string;
    urgente: boolean;
}
type Primeiro = string
```

Ninguém precisou criar uma interface para o retorno. Ele é lido da função, e acompanha as mudanças.

## Faltou o typeof

```ts faltou.ts
function etiquetar(codigo: string) {
  return { codigo }
}

type Sai = ReturnType<etiquetar>
```

O resultado:

```text saída
faltou.ts:5:23 - error TS2749: 'etiquetar' refers to a value, but is being used as a type here. Did you mean 'typeof etiquetar'?

5 type Sai = ReturnType<etiquetar>
                        ~~~~~~~~~
```

`ReturnType` quer um **tipo**. `etiquetar` é um valor, e `typeof` faz a conversão.

## Abrir a Promise

Uma função `async` devolve uma `Promise`. Quase sempre você quer o que há **dentro**:

```ts dentro.ts
async function buscar(codigo: string) {
  return { codigo, peso: 4 }
}

type Vale = ReturnType<typeof buscar>
//   ^?
type Caixa = Awaited<ReturnType<typeof buscar>>
//   ^?

const caixa: Caixa = await buscar('A1')
console.log(caixa.peso)

export {}
```

O resultado:

```text saída
type Vale = Promise<{
    codigo: string;
    peso: number;
}>
type Caixa = {
    codigo: string;
    peso: number;
}
4
```

`Awaited<ReturnType<typeof buscar>>` é uma das combinações que você mais vai ler. De dentro para fora: o tipo da função, o que ela devolve, o que há na promessa.

`Awaited` abre quantas camadas houver: `Awaited<Promise<Promise<string>>>` é `string`, igual ao que o `await` faz.

## Embrulhar uma função

O melhor uso dos dois juntos: uma função que recebe outra e devolve uma versão com algo a mais, **sem perder a assinatura**:

```ts embrulhar.ts
function comRegistro<F extends (...args: any[]) => unknown>(funcao: F) {
  return (...args: Parameters<F>): ReturnType<F> => {
    console.log('chamou com', args)
    return funcao(...args) as ReturnType<F>
  }
}

const somar = comRegistro((a: number, b: number) => a + b)
//    ^?
console.log(somar(4, 9))
somar('4', 9)
```

O resultado:

```text saída
const somar: (a: number, b: number) => number
embrulhar.ts:11:7 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

11 somar('4', 9)
         ~~~
```

O mesmo pode ser escrito com dois parâmetros de tipo, e aí nem precisa de `as`:

```ts dois.ts
function comRegistro<Args extends unknown[], Saida>(funcao: (...args: Args) => Saida) {
  return (...args: Args): Saida => {
    console.log('chamou com', args)
    return funcao(...args)
  }
}

console.log(comRegistro((a: number, b: number) => a + b)(4, 9))
```

O resultado:

```text saída
chamou com [ 4, 9 ]
13
```

Quando você **controla** a função genérica, prefira esta forma. Use `Parameters` e `ReturnType` para ler funções que **já existem**.

| Tenho | Quero | Escreva |
| --- | --- | --- |
| Uma função | O retorno | `ReturnType<typeof f>` |
| Uma função `async` | O valor final | `Awaited<ReturnType<typeof f>>` |
| Uma função | O segundo argumento | `Parameters<typeof f>[1]` |
| Um método de interface | O retorno | `ReturnType<Cofre['abrir']>` |

> [!atencao] Com sobrecargas, só a última conta
>
> Se a função tem várias assinaturas, `ReturnType` e `Parameters` leem apenas a **última**. O resultado pode não ser o que você espera.
