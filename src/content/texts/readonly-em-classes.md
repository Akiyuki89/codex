> [!definicao]
>
> Um campo **`readonly`** recebe valor ao nascer, na declaração ou no construtor. Depois disso, nem a própria classe pode trocá-lo.

> [!analogia] Gravado a fogo
>
> O código da caixa é **gravado a fogo** na madeira quando ela é montada. Depois, ninguém regrava, nem o Téo. Já o peso é escrito a giz e muda a cada nova pesagem. Se você vê o código hoje, sabe que amanhã será o mesmo.

```animacao
gravado-a-fogo-ts
```

## Escrever uma vez

```ts fogo.ts
class Caixa {
  readonly codigo: string
  readonly criadaEm = '2027-01-05'
  peso = 0

  constructor(codigo: string) {
    this.codigo = codigo
  }

  trocarCodigo(novo: string) {
    this.codigo = novo
  }
}

const caixa = new Caixa('A1')
caixa.peso = 4
caixa.codigo = 'B2'
```

O resultado:

```text saída
fogo.ts:11:10 - error TS2540: Cannot assign to 'codigo' because it is a read-only property.

11     this.codigo = novo
            ~~~~~~

fogo.ts:17:7 - error TS2540: Cannot assign to 'codigo' because it is a read-only property.

17 caixa.codigo = 'B2'
         ~~~~~~
```

As duas trocas foram recusadas: a de dentro, no método, e a de fora. O peso mudou sem problema.

## readonly não congela o conteúdo

```ts conteudo.ts
class Caixa {
  readonly selos: string[] = []
  readonly firmes: readonly string[] = ['lacrada']
}

const caixa = new Caixa()

caixa.selos.push('frágil')
console.log(caixa.selos)

caixa.firmes.push('outro')
```

O resultado:

```text saída
conteudo.ts:11:14 - error TS2339: Property 'push' does not exist on type 'readonly string[]'.

11 caixa.firmes.push('outro')
                ~~~~
```

O primeiro `readonly` impede trocar **a lista** por outra. Para impedir mexer **nela**, o tipo da lista também precisa de `readonly`, como em `firmes`.

## Mudar criando outro

Com tudo `readonly`, o objeto não muda. Para alterar algo, devolve-se uma **cópia**:

```ts copia.ts
class Caixa {
  readonly codigo: string
  readonly peso: number

  constructor(codigo: string, peso: number) {
    this.codigo = codigo
    this.peso = peso
  }

  comPeso(peso: number) {
    return new Caixa(this.codigo, peso)
  }
}

const antes = new Caixa('A1', 4)
const depois = antes.comPeso(7)

console.log(antes.peso, depois.peso)
```

O resultado:

```text saída
4 7
```

Quem guardou `antes` não leva susto. Objetos assim são ótimos para dinheiro, datas e endereços.

## Palavras que se combinam

| Escrita | Quem lê | Quem escreve |
| --- | --- | --- |
| `readonly codigo` | Todos | Só o construtor |
| `private readonly banco` | A classe | Só o construtor |
| `static readonly MAXIMO` | Todos, pela classe | Ninguém depois de criada |
| `get total()` | Todos | Ninguém: é calculado |

`private readonly` é a combinação mais comum para as **dependências** de uma classe: o banco, o relógio, o serviço de e-mail.

## readonly ou const?

`const` é para **variáveis**. `readonly` é para **campos**. Não dá para escrever `const` dentro de uma classe como campo.

> [!atencao] A porta dos fundos
>
> Um objeto `readonly` cabe em um tipo sem `readonly`. Uma função que recebe `{ codigo: string }` consegue trocar o código do seu objeto, e o conferente não percebe. É um limite conhecido. `Object.freeze` protege com o programa rodando.
