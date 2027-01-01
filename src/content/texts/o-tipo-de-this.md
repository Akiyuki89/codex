> [!definicao]
>
> Dentro de uma função comum, **`this`** é o objeto que está à esquerda do ponto na chamada. Como isso só se decide na hora, o TypeScript às vezes não sabe o que ele é. Você pode dizer, com um **parâmetro especial chamado `this`**.

> [!analogia] "Minha caixa"
>
> Um bilhete diz: "pese **a minha caixa**". Minha de quem? De quem estiver segurando o bilhete. Na mão da Lia, é a caixa da Lia. Se o bilhete cai no chão e alguém o lê, **ninguém é "eu"**. O parâmetro `this` escreve no alto do papel: "só vale nas mãos de quem tem uma caixa".

```animacao
bilhete-minha-caixa-ts
```

## Quando ele não sabe

```ts solto.ts
function descrever() {
  return `Peso: ${this.peso}`
}
```

O resultado:

```text saída
solto.ts:2:19 - error TS2683: 'this' implicitly has type 'any' because it does not have a type annotation.

2   return `Peso: ${this.peso}`
                    ~~~~
```

É a regra `noImplicitThis`, que faz parte do `strict`. Diga quem é:

```ts dito.ts
type Caixa = { peso: number }

function descrever(this: Caixa) {
  return `Peso: ${this.peso}`
}

const caixa = { peso: 4, descrever }
console.log(caixa.descrever())

descrever()
```

O resultado:

```text saída
dito.ts:10:1 - error TS2684: The 'this' context of type 'void' is not assignable to method's 'this' of type 'Caixa'.

10 descrever()
   ~~~~~~~~~~~
```

`caixa.descrever()` é aceito. `descrever()` sozinho, não: falta alguém à esquerda do ponto.

O `this` nos parênteses **não é um argumento**. Ele desaparece no JavaScript, e quem chama não manda nada:

```text saída
function descrever() {
    return `Peso: ${this.peso}`;
}
```

## O this que se perde

Um método tirado do objeto fica sem dono:

```ts perde.ts
class Balanca {
  limite = 30

  aceita(peso: number) {
    return peso <= this.limite
  }
}

const balanca = new Balanca()

try {
  console.log([4, 40].filter(balanca.aceita))
} catch (erro) {
  console.log(erro instanceof Error && erro.message)
}
```

O resultado:

```text saída
Cannot read properties of undefined (reading 'limite')
```

O conferente **aprovou**, e o programa falhou. Em um método comum, ele não registra a exigência. Declare-a, e o aviso vem:

```ts avisa.ts
class Balanca {
  limite = 30

  aceita(this: Balanca, peso: number) {
    return peso <= this.limite
  }
}

const balanca = new Balanca()
const aceita = balanca.aceita
aceita(4)
```

O resultado:

```text saída
avisa.ts:11:1 - error TS2684: The 'this' context of type 'void' is not assignable to method's 'this' of type 'Balanca'.

11 aceita(4)
   ~~~~~~~~~
```

## Dois consertos

```ts conserto.ts
class Balanca {
  limite = 30

  aceita = (peso: number) => peso <= this.limite

  aceitaComum(peso: number) {
    return peso <= this.limite
  }
}

const balanca = new Balanca()

console.log([4, 40].filter(balanca.aceita))
console.log([4, 40].filter((peso) => balanca.aceitaComum(peso)))
```

O resultado:

```text saída
[ 4 ]
[ 4 ]
```

A **arrow function** não tem `this` próprio: usa o de onde foi escrita. Na segunda forma, a seta em volta mantém `balanca.` na chamada.

| Forma | De onde vem o `this` |
| --- | --- |
| `objeto.metodo()` | De `objeto` |
| `const f = objeto.metodo; f()` | De ninguém |
| Arrow function | De onde ela foi escrita |
| `funcao.call(caixa)` | De `caixa` |

## this em eventos da página

Em um ouvinte escrito com `function`, `this` é o elemento clicado, e o TypeScript sabe disso. Em uma arrow, não é. Nos dois casos, `evento.currentTarget` diz a mesma coisa com mais clareza.

> [!atencao] Precisa mesmo de this?
>
> Fora de classes, receber a caixa como parâmetro comum é mais claro: `descrever(caixa)`. O `this` economiza uma palavra e cobra em confusão.
