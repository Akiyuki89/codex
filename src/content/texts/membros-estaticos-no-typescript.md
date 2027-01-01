> [!definicao]
>
> Um membro **estático** pertence **à classe**, e há um só para todos. Marca-se com **`static`**. Um campo comum existe em cada objeto; um estático existe uma vez.

> [!analogia] O contador na parede
>
> Cada caixa tem o seu peso, escrito nela. Mas "quantas caixas já fizemos hoje?" não está escrito em caixa nenhuma: está no **contador da parede**, ao lado da máquina. Perguntar isso a uma caixa não faz sentido. Pergunta-se **à oficina**.

```animacao
contador-da-parede-ts
```

## Um por objeto, um para todos

```ts contador.ts
class Caixa {
  static readonly PESO_MAXIMO = 30
  static criadas = 0

  readonly peso: number

  constructor(peso: number) {
    this.peso = peso
    Caixa.criadas++
  }

  cabe() {
    return this.peso <= Caixa.PESO_MAXIMO
  }
}

const leve = new Caixa(4)
const pesada = new Caixa(45)

console.log(leve.cabe(), pesada.cabe())
console.log('criadas:', Caixa.criadas)
```

O resultado:

```text saída
true false
criadas: 2
```

## Perguntar no lugar errado

```ts errado.ts
class Caixa {
  static criadas = 0
  peso = 4
}

const caixa = new Caixa()
console.log(caixa.criadas)
console.log(Caixa.peso)
```

O resultado:

```text saída
errado.ts:7:19 - error TS2576: Property 'criadas' does not exist on type 'Caixa'. Did you mean to access the static member 'Caixa.criadas' instead?

7 console.log(caixa.criadas)
                    ~~~~~~~

errado.ts:8:19 - error TS2339: Property 'peso' does not exist on type 'typeof Caixa'.

8 console.log(Caixa.peso)
                    ~~~~
```

Na primeira, ele até sugere a forma certa: `Caixa.criadas`. Na segunda, `peso` é de cada caixa, e não da classe.

## Função que cria

Um uso muito comum: dar **nomes** às formas de criar.

```ts criar.ts
class Caixa {
  readonly codigo: string
  readonly peso: number

  constructor(codigo: string, peso: number) {
    this.codigo = codigo
    this.peso = peso
  }

  static deTexto(linha: string) {
    const [codigo = '', peso = '0'] = linha.split(';')
    return new Caixa(codigo, Number(peso))
  }

  static vazia() {
    return new Caixa('sem código', 0)
  }
}

console.log(Caixa.deTexto('A1;4'))
console.log(Caixa.vazia().codigo)
```

O resultado:

```text saída
Caixa { codigo: 'A1', peso: 4 }
sem código
```

`Caixa.deTexto('A1;4')` explica sozinho o que faz. Um construtor não tem nome.

## O this de um método estático

Dentro de um método `static`, `this` é a própria classe. Muita gente prefere escrever `Caixa` por extenso, que não depende de como o método foi chamado.

## Preparar a classe uma vez só

Quando o valor estático exige umas linhas de código, há o **bloco estático**, que roda uma única vez:

```ts bloco.ts
class Zonas {
  static readonly prazos = new Map<string, number>()

  static {
    Zonas.prazos.set('norte', 7)
    Zonas.prazos.set('sul', 3)
  }
}

console.log(Zonas.prazos.get('norte'))
```

O resultado:

```text saída
7
```

## Em classe genérica

O estático é um só para todos os tipos. Por isso não pode usar o `T`:

```ts generica.ts
class Prateleira<T> {
  static padrao: T
  itens: T[] = []
}
```

O resultado:

```text saída
generica.ts:2:18 - error TS2302: Static members cannot reference class type parameters.

2   static padrao: T
                   ~
```

| | Comum | `static` |
| --- | --- | --- |
| Quantos existem | Um por objeto | Um por classe |
| Como chamar | `caixa.peso` | `Caixa.criadas` |
| Enxerga `this.peso` | Sim | Não |

> [!atencao] Uma classe só com static não precisa ser classe
>
> `class Util { static somar() {} }` é um costume de Java. Em TypeScript, exporte funções soltas de um arquivo. E contadores estáticos que mudam viram um estado global, difícil de testar.
