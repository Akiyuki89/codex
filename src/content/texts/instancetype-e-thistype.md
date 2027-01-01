> [!definicao]
>
> Três tipos prontos para casos específicos. **`InstanceType`** e **`ConstructorParameters`** leem uma **classe**: o que sai do `new` e o que ele pede. **`ThisType`** marca, em um objeto solto, **quem é o `this`** dentro dos métodos.

> [!analogia] Olhar a fôrma
>
> Diante de uma fôrma, dá para responder duas perguntas sem usá-la: "que **bolo** sai daqui?" e "quais **ingredientes** ela pede?". Já o `ThisType` é como um bilhete na mesa do teatro: "quando a fala disser *eu*, **eu** é a rainha".

```animacao
olhar-a-forma-ts
```

## Ler uma classe

```ts classe.ts
class Caixa {
  readonly codigo: string
  readonly peso: number

  constructor(codigo: string, peso: number) {
    this.codigo = codigo
    this.peso = peso
  }
}

type Objeto = InstanceType<typeof Caixa>
//   ^?
type Pede = ConstructorParameters<typeof Caixa>
//   ^?
```

O resultado:

```text saída
type Objeto = Caixa
type Pede = [codigo: string, peso: number]
```

Para uma classe conhecida, `InstanceType<typeof Caixa>` é só um jeito comprido de escrever `Caixa`. A utilidade aparece com uma classe que **varia**:

```ts fabrica.ts
function fabricar<C extends new (...args: any[]) => object>(
  Classe: C,
  ...args: ConstructorParameters<C>
): InstanceType<C> {
  console.log('criando', Classe.name)
  return new Classe(...args) as InstanceType<C>
}

class Caixa {
  constructor(readonly codigo: string) {}
}

const caixa = fabricar(Caixa, 'A1')
//    ^?
const data = fabricar(Date, '2027-01-05')
//    ^?
console.log(caixa.codigo, data.getUTCDate())
fabricar(Caixa, 42)
```

O resultado:

```text saída
const caixa: Caixa
const data: Date
fabrica.ts:18:17 - error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.

18 fabricar(Caixa, 42)
                   ~~
```

Uma função só cria qualquer coisa e cobra os ingredientes certos de cada classe.

## ThisType

Há bibliotecas em que você escreve um objeto com dados e métodos **separados**, e, dentro dos métodos, o `this` junta tudo. O Vue, no estilo de opções, funciona assim. `ThisType` conta isso ao conferente:

```ts thistype.ts
type Descricao<Dados, Metodos> = {
  dados: Dados
  metodos: Metodos & ThisType<Dados & Metodos>
}

function criar<Dados extends object, Metodos extends object>(
  descricao: Descricao<Dados, Metodos>,
): Dados & Metodos {
  return Object.assign({ ...descricao.dados }, descricao.metodos)
}

const caixa = criar({
  dados: { peso: 4 },
  metodos: {
    dobrar() {
      this.peso *= 2
      return this
    },
    mostrar() {
      return `${this.peso} kg`
    },
  },
})

console.log(caixa.dobrar().mostrar())
```

O resultado:

```text saída
8 kg
```

`this.peso` é aceito dentro de `metodos`, mesmo sem haver `peso` ali. Ele não gera código e só funciona com `noImplicitThis`, que faz parte do `strict`.

## Ler e tirar o this de uma função

```ts tirar.ts
function pesar(this: { peso: number }, unidade: string) {
  return `${this.peso} ${unidade}`
}

type Dono = ThisParameterType<typeof pesar>
//   ^?
type Solta = OmitThisParameter<typeof pesar>
//   ^?

const solta: Solta = pesar.bind({ peso: 4 })
console.log(solta('kg'))
```

O resultado:

```text saída
type Dono = {
    peso: number;
}
type Solta = (unidade: string) => string
4 kg
```

| Tipo | Responde |
| --- | --- |
| `InstanceType<typeof C>` | O que `new C()` cria |
| `ConstructorParameters<typeof C>` | O que `new C()` pede |
| `ThisType<T>` | Quem é o `this` deste objeto |
| `ThisParameterType<typeof f>` | Que `this` a função exige |
| `OmitThisParameter<typeof f>` | A função, já sem essa exigência |

> [!atencao] Classe abstrata não passa
>
> `InstanceType` aceita uma classe abstrata, mas `new` não a cria. Nas suas funções genéricas, `new (...args: any[]) => object` já recusa as abstratas.
