> [!definicao]
>
> **`strictPropertyInitialization`** faz parte do `strict`. Ela exige que todo campo de uma classe tenha valor **até o fim do construtor**. Um campo `peso: number` que ninguém preencheu seria, na verdade, `undefined`.

> [!analogia] A ficha em branco
>
> O projeto diz "toda caixa tem peso". Um montador entrega a caixa sem pesar e diz "depois eu vejo". Quem pega a caixa mais tarde lê a ficha e **confia**. O conferente não aceita: ou pesa agora, ou escreve "**peso a definir**", para ninguém se enganar.

```animacao
peso-a-definir-ts
```

## O erro

```ts vazio.ts
class Caixa {
  codigo: string
  peso: number

  constructor(codigo: string) {
    this.codigo = codigo
  }
}
```

O resultado:

```text saída
vazio.ts:3:3 - error TS2564: Property 'peso' has no initializer and is not definitely assigned in the constructor.

3   peso: number
    ~~~~
```

"`peso` não tem valor inicial e não é preenchido no construtor."

## Quatro saídas

```ts saidas.ts
class Caixa {
  // 1. Um valor inicial
  copias = 1

  // 2. Preencher no construtor
  codigo: string

  // 3. Admitir que pode faltar
  observacao?: string

  // 4. Admitir que começa vazio
  entregueEm: Date | null = null

  constructor(codigo: string) {
    this.codigo = codigo
  }
}

console.log(new Caixa('A1'))
```

O resultado:

```text saída
Caixa {
  copias: 1,
  codigo: 'A1',
  observacao: undefined,
  entregueEm: null
}
```

Olhe a saída: `observacao` **existe** como campo, com `undefined` dentro. Declarar um campo já o cria, no JavaScript moderno.

| O campo | Saída indicada |
| --- | --- |
| Tem um começo óbvio | Valor inicial |
| Depende de quem cria | Construtor |
| Pode nunca existir | `?` |
| Existe depois de um evento | `\| null = null` |

## Preencher fora do construtor não conta

```ts metodo.ts
class Caixa {
  peso: number

  constructor() {
    this.pesar()
  }

  pesar() {
    this.peso = 4
  }
}
```

O resultado:

```text saída
metodo.ts:2:3 - error TS2564: Property 'peso' has no initializer and is not definitely assigned in the constructor.

2   peso: number
    ~~~~
```

O conferente lê só o **corpo do construtor**. Ele não segue as chamadas para dentro dos métodos. Devolva o valor: `this.peso = this.pesar()`.

## O ponto de exclamação

Em alguns casos, outra peça preenche o campo: um framework, ou uma função de preparação nos testes. Aí existe o `!` depois do nome:

```ts exclama.ts
class Painel {
  titulo!: string

  preparar() {
    this.titulo = 'Docas'
  }
}

const painel = new Painel()

try {
  console.log(painel.titulo.length)
} catch (erro) {
  console.log((erro as Error).message)
}
```

O resultado:

```text saída
Cannot read properties of undefined (reading 'length')
```

O `!` diz "eu garanto que estará preenchido". Aqui a garantia falhou, porque ninguém chamou `preparar`. Use só quando há mesmo alguém de fora encarregado disso.

## Dados que chegam depois

Uma dúvida comum: "o valor vem da internet, e o construtor não pode esperar". Não crie o objeto pela metade. Busque **antes** e crie pronto:

```ts depois.ts
class Caixa {
  readonly peso: number

  constructor(peso: number) {
    this.peso = peso
  }

  static async buscar(codigo: string) {
    const peso = await Promise.resolve(codigo.length * 2)
    return new Caixa(peso)
  }
}

console.log((await Caixa.buscar('A1')).peso)

export {}
```

O resultado:

```text saída
4
```

Essa função que cria o objeto se chama **fábrica**.

> [!atencao] Não desligue a regra por um campo
>
> Com `"strictPropertyInitialization": false`, todos os campos esquecidos do projeto voltam a passar calados. Resolva no campo que reclamou.
