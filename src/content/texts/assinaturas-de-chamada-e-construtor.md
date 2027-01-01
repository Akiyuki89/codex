> [!definicao]
>
> Dentro de um tipo de objeto, uma linha como `(peso: number): number` diz "este objeto **pode ser chamado**". É a **assinatura de chamada**. Com `new` na frente, diz "este objeto **pode ser construído**". É a **assinatura de construtor**.

> [!analogia] A máquina com visor e a fôrma
>
> Uma balança faz duas coisas: você a **usa** (põe a caixa) e **lê o visor** ao lado (quantas pesagens hoje). É uma função com um campo. Já a **fôrma** de caixas não pesa nada: você a usa para **fabricar** caixas novas. É o construtor.

```animacao
balanca-com-visor-ts
```

## Função com campos

No JavaScript, toda função é também um objeto. Dá para pendurar campos nela:

```ts balanca.ts
type Balanca = {
  (peso: number): string
  unidade: string
  usos: number
}

const pesar: Balanca = Object.assign(
  (peso: number) => {
    pesar.usos++
    return `${peso} ${pesar.unidade}`
  },
  { unidade: 'kg', usos: 0 },
)

console.log(pesar(4), pesar(9))
console.log('usos:', pesar.usos)
```

O resultado:

```text saída
4 kg 9 kg
usos: 2
```

Note os **dois-pontos** antes do retorno, e não a seta. Dentro de chaves, a assinatura usa dois-pontos.

| Onde | Escrita |
| --- | --- |
| Sozinha | `type F = (peso: number) => string` |
| Dentro de um objeto | `type F = { (peso: number): string }` |

Sem campos extras, as duas dizem o mesmo. Use a primeira, que é mais curta.

Você encontra funções com campos em bibliotecas: no Express, `express()` cria o aplicativo, e `express.json()` é uma função guardada nela.

## Algo que se usa com new

Uma função que recebe **a própria classe** e cria um objeto dela:

```ts forma.ts
class Caixa {
  tipo = 'caixa'
}

class Envelope {
  tipo = 'envelope'
}

type Forma<T> = new () => T

function fabricar<T>(forma: Forma<T>, quantidade: number): T[] {
  return Array.from({ length: quantidade }, () => new forma())
}

const caixas = fabricar(Caixa, 2)
//    ^?
console.log(caixas.length, fabricar(Envelope, 1)[0].tipo)
```

O resultado:

```text saída
const caixas: Caixa[]
2 envelope
```

`new () => T` se lê: "algo que, chamado com `new` e sem argumentos, me dá um `T`". Passamos `Caixa`, sem parênteses: a classe, e não uma caixa pronta.

Se a classe pede argumentos, a assinatura precisa dizer:

```ts argumentos.ts
class Palete {
  constructor(readonly lugares: number) {}
}

function criar<T>(Forma: new () => T): T {
  return new Forma()
}

criar(Palete)
```

O resultado:

```text saída
argumentos.ts:9:7 - error TS2345: Argument of type 'typeof Palete' is not assignable to parameter of type 'new () => Palete'.
  Target signature provides too few arguments. Expected 1 or more, but got 0.

9 criar(Palete)
        ~~~~~~
```

O conserto é aceitar os argumentos: `new (lugares: number) => T`.

## Os dois juntos

Algumas peças do JavaScript servem dos dois jeitos. `Date` é uma: `new Date()` cria uma data, e `Date()` devolve um texto.

```ts data.ts
type Relogio = {
  new (ano: number, mes: number): Date
  (): string
}

const relogio: Relogio = Date
console.log(new relogio(2027, 0).getFullYear(), typeof relogio())
```

O resultado:

```text saída
2027 string
```

> [!atencao] Isso é ferramenta de biblioteca
>
> No código do dia a dia, `type F = () => void` cobre quase tudo. Pendurar campos em função confunde quem lê. Um objeto com uma função dentro costuma ser mais claro.
