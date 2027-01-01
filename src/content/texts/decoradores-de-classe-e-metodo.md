> [!definicao]
>
> Dá para decorar **classes**, **métodos**, **campos**, **getters e setters** e **campos `accessor`**. Cada um recebe coisas diferentes. E, para passar **opções**, como em `@limite(30)`, escreve-se uma função que **devolve** o decorador.

> [!analogia] Adesivos para lugares diferentes
>
> Há adesivo para a **caixa inteira**, para uma **tarefa** e para uma **gaveta**. O da gaveta só vale quando ela é **enchida pela primeira vez**. Para saber de **toda** vez que alguém mexe, é preciso uma gaveta com **porta vigiada**: isso é o `accessor`.

```animacao
adesivos-por-lugar-ts
```

## Com opções

```ts opcoes.ts
function repetir(vezes: number) {
  return function <This, Args extends unknown[], Saida>(
    original: (this: This, ...args: Args) => Saida,
    contexto: ClassMethodDecoratorContext,
  ) {
    return function (this: This, ...args: Args): Saida {
      for (let tentativa = 1; tentativa < vezes; tentativa++) {
        try {
          return original.apply(this, args)
        } catch {
          console.log(String(contexto.name), 'falhou, tentativa', tentativa)
        }
      }
      return original.apply(this, args)
    }
  }
}

class Radio {
  #chamadas = 0

  @repetir(3)
  chamar() {
    this.#chamadas++
    if (this.#chamadas < 3) throw new Error('chiado')
    return `respondeu na ${this.#chamadas}ª`
  }
}

console.log(new Radio().chamar())
```

O resultado:

```text saída
chamar falhou, tentativa 1
chamar falhou, tentativa 2
respondeu na 3ª
```

`repetir(3)` roda primeiro e **entrega** o decorador de verdade.

## De classe

Recebe a classe e pode devolver outra:

```ts classe.ts
const registro = new Map<string, new () => object>()

function registrarClasse<C extends new () => object>(Classe: C, contexto: ClassDecoratorContext<C>) {
  registro.set(String(contexto.name), Classe)
}

@registrarClasse
class Moto {}

@registrarClasse
class Barco {}

console.log([...registro.keys()])
```

O resultado:

```text saída
[ 'Moto', 'Barco' ]
```

Aqui ele não trocou nada: só **anotou** a classe em uma lista. É o uso mais comum em frameworks.

## De campo

O campo ainda não existe quando o decorador roda. Ele pode devolver uma função que recebe o **valor inicial**:

```ts campo.ts
function aparar(_: undefined, contexto: ClassFieldDecoratorContext<unknown, string>) {
  return (inicial: string) => inicial.trim()
}

class Caixa {
  @aparar
  codigo = '  A1  '
}

const caixa = new Caixa()
console.log(`[${caixa.codigo}]`)
caixa.codigo = '  B2  '
console.log(`[${caixa.codigo}]`)
```

O resultado:

```text saída
[A1]
[  B2  ]
```

A segunda troca passou sem ser aparada. O decorador de campo só atua **uma vez**.

## accessor: a gaveta vigiada

A palavra `accessor` transforma o campo em um par de leitura e escrita. Aí, sim, dá para vigiar sempre:

```ts accessor.ts
function limite(maximo: number) {
  return function <This>(
    alvo: ClassAccessorDecoratorTarget<This, number>,
    contexto: ClassAccessorDecoratorContext<This, number>,
  ): ClassAccessorDecoratorResult<This, number> {
    return {
      set(valor) {
        if (valor > maximo) throw new Error(`${String(contexto.name)} passa de ${maximo}`)
        alvo.set.call(this, valor)
      },
    }
  }
}

class Caixa {
  @limite(30)
  accessor peso = 4
}

const caixa = new Caixa()
caixa.peso = 20
console.log(caixa.peso)

try {
  caixa.peso = 90
} catch (erro) {
  console.log((erro as Error).message)
}
```

O resultado:

```text saída
20
peso passa de 30
```

## O que cada um recebe

| Decora | Recebe | Pode devolver |
| --- | --- | --- |
| Classe | A classe | Outra classe |
| Método | A função | Outra função |
| Getter ou setter | A função | Outra função |
| Campo | `undefined` | Uma função que muda o valor inicial |
| `accessor` | Um par `get` e `set` | `get`, `set` ou `init` novos |

Parâmetros **não** podem ser decorados no padrão novo.

## Mais de um

```ts ordem.ts
function marca(nome: string) {
  console.log('avalia', nome)
  return (_original: unknown, _contexto: ClassMethodDecoratorContext) => console.log('aplica', nome)
}

class Caixa {
  @marca('de cima')
  @marca('de baixo')
  abrir() {}
}
```

O resultado:

```text saída
avalia de cima
avalia de baixo
aplica de baixo
aplica de cima
```

Eles são lidos de cima para baixo e **aplicados de baixo para cima**, como camadas de embrulho: a de baixo fica mais perto do método.

> [!atencao] O tipo não muda sozinho
>
> Se um decorador de classe acrescenta um campo, o conferente **não fica sabendo**. Para somar campos com tipo, use um mixin.
