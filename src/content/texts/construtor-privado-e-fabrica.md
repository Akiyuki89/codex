> [!definicao]
>
> Um **construtor privado** impede que se use `new` fora da classe. Quem quer um objeto chama uma **fábrica**: um método estático que confere os dados e só então cria.

> [!analogia] Só sai pela porta da conferência
>
> Antes, qualquer um montava uma caixa no canto e a punha na esteira. Agora a máquina de montar fica **atrás de uma grade**. Você entrega os dados no guichê. O Téo confere e, se estiver certo, entrega a caixa pronta. Se não, devolve o papel com o motivo.

```animacao
maquina-atras-da-grade-ts
```

## Fechar o new

```ts cep.ts
class Cep {
  readonly valor: string

  private constructor(valor: string) {
    this.valor = valor
  }

  static criar(texto: string): Cep | null {
    const digitos = texto.replace(/\D/g, '')
    return digitos.length === 8 ? new Cep(digitos) : null
  }
}

console.log(Cep.criar('50030-230')?.valor)
console.log(Cep.criar('123'))
```

O resultado:

```text saída
50030230
null
```

De fora, o atalho está fechado:

```ts atalho.ts
class Cep {
  private constructor(readonly valor: string) {}

  static criar(texto: string) {
    return new Cep(texto)
  }
}

new Cep('qualquer coisa')
```

O resultado:

```text saída
atalho.ts:9:1 - error TS2673: Constructor of class 'Cep' is private and only accessible within the class declaration.

9 new Cep('qualquer coisa')
  ~~~~~~~~~~~~~~~~~~~~~~~~~
```

O ganho: uma função que recebe um `Cep` **não precisa conferir de novo**. Se ele existe, tem oito dígitos.

## Por que não conferir no construtor?

Dá para lançar um erro lá dentro, e às vezes isso resolve. A fábrica ganha em quatro pontos:

| | Construtor | Fábrica |
| --- | --- | --- |
| Pode ter nome que explica | Não | Sim, `deTexto`, `deJson` |
| Pode devolver "não deu" | Não, só lançar erro | Sim |
| Pode esperar com `await` | Não | Sim |
| Pode devolver um objeto já existente | Não na prática | Sim |

## Fábrica que espera

```ts rota.ts
class Rota {
  readonly km: number

  private constructor(km: number) {
    this.km = km
  }

  static async entre(origem: string, destino: string) {
    const km = await consultar(origem, destino)
    return new Rota(km)
  }
}

async function consultar(origem: string, destino: string) {
  return (origem.length + destino.length) * 10
}

const rota = await Rota.entre('Recife', 'Natal')
console.log(rota.km)

export {}
```

O resultado:

```text saída
110
```

## Um objeto só para o programa todo

Com o construtor fechado, a classe pode garantir que só exista **um** objeto. É o padrão *singleton*:

```ts unico.ts
class Relogio {
  private static unico: Relogio | null = null

  private constructor() {}

  static pegar() {
    Relogio.unico ??= new Relogio()
    return Relogio.unico
  }
}

console.log(Relogio.pegar() === Relogio.pegar())
```

O resultado:

```text saída
true
```

Em TypeScript, raramente compensa: um módulo que exporta um objeto pronto já é único e é mais curto.

## protected também vale

`protected constructor` impede o `new` direto, mas deixa as **classes filhas** chamarem `super()`. É parecido com uma classe abstrata.

> [!atencao] A grade só existe na conferência
>
> `private` some no JavaScript. Um código sem tipos consegue chamar `new Cep('...')`. A proteção é contra engano da equipe, e não contra alguém mal-intencionado.
