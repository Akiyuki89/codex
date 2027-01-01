> [!definicao]
>
> Há dois jeitos de esconder um campo. **`private peso`** é uma regra do TypeScript: o conferente barra, mas o campo existe e é comum no JavaScript. **`#peso`** é um recurso do próprio JavaScript: ninguém de fora consegue ler, nem com o programa rodando.

> [!analogia] Placa e cadeado
>
> `private` é uma **placa** na porta: "somente funcionários". Gente educada respeita. Mas a porta não está trancada. `#` é um **cadeado**. Não adianta empurrar.

```animacao
placa-e-cadeado-ts
```

## Lado a lado

```ts dois.ts
class Caixa {
  private peso = 4
  #valor = 900

  resumo() {
    return `${this.peso} kg, R$ ${this.#valor}`
  }
}

const caixa = new Caixa()

console.log(caixa.resumo())
console.log(Object.keys(caixa))
console.log(JSON.stringify(caixa))
console.log(caixa['peso'])
```

O resultado:

```text saída
4 kg, R$ 900
[ 'peso' ]
{"peso":4}
4
```

O `peso` aparece nas chaves, no JSON e até pelos colchetes, que o TypeScript **permite de propósito** como saída de emergência. O `#valor` não aparece em lugar nenhum.

## Tentando abrir o cadeado

```ts cadeado.ts
class Caixa {
  #valor = 900
}

const caixa = new Caixa()
caixa.#valor
```

O resultado:

```text saída
cadeado.ts:6:7 - error TS18013: Property '#valor' is not accessible outside class 'Caixa' because it has a private identifier.

6 caixa.#valor
        ~~~~~~
```

E em JavaScript puro, sem conferente nenhum:

```text saída
undefined undefined
```

Com o nome errado vem `undefined`. Escrever `caixa.#valor` fora da classe nem chega a rodar: é erro de escrita da linguagem.

## Comparação

| | `private` | `#` |
| --- | --- | --- |
| De quem é | TypeScript | JavaScript |
| Vale com o programa rodando | Não | Sim |
| Aparece no JSON | Sim | Não |
| A filha pode ter outro campo com o mesmo nome | Não | Sim, são separados |
| Atalho no construtor | Sim | Não |
| Existe `protected` equivalente | Sim | Não |
| Testes conseguem espiar | Sim, com colchetes | Não |

A linha da herança evita uma colisão. Com `private`, uma filha que cria um campo de mesmo nome é recusada:

```ts colisao.ts
class Caixa {
  private peso = 4
}

class Palete extends Caixa {
  private peso = 120
}
```

O resultado:

```text saída
colisao.ts:5:7 - error TS2415: Class 'Palete' incorrectly extends base class 'Caixa'.
  Types have separate declarations of a private property 'peso'.

5 class Palete extends Caixa {
        ~~~~~~
```

## Conferir se um objeto é mesmo da classe

O `#` serve também como prova de origem:

```ts prova.ts
class Caixa {
  #lacre = true

  static ehCaixa(valor: object): valor is Caixa {
    return #lacre in valor
  }
}

console.log(Caixa.ehCaixa(new Caixa()), Caixa.ehCaixa({ lacre: true }))
```

O resultado:

```text saída
true false
```

## Qual usar

```ramos
Por que quero esconder?
Organizar o código da equipe -> private já resolve
Publico uma biblioteca e não quero que dependam do miolo -> #
O campo não pode vazar em um JSON ou registro -> #
Uso Angular ou NestJS com atalho no construtor -> private
```

> [!atencao] Nenhum dos dois guarda segredo de verdade
>
> No navegador, quem abre as ferramentas de desenvolvedor inspeciona a memória e vê o valor do `#` também. Segredos ficam no servidor.
