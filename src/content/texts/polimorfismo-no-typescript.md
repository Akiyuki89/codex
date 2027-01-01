> [!definicao]
>
> **Polimorfismo** ("muitas formas") é pedir a mesma coisa a objetos diferentes e cada um fazer **do seu jeito**. No TypeScript, um tipo em comum garante que todos sabem responder ao pedido.

> [!analogia] "Entregue!"
>
> O Téo aperta um botão e diz "**entreguem!**". A moto sai pela avenida, o barco desce o rio, o drone sobe. Ele não pergunta "você é moto? então vire à direita". Cada um sabe o que fazer. E, se amanhã chegar uma bicicleta, o botão continua o mesmo.

```animacao
botao-entreguem-ts
```

## Perguntar a cada um

```ts pergunta.ts
function calcular(tipo: string, peso: number) {
  if (tipo === 'moto') return peso * 2
  if (tipo === 'caminhao') return 50 + peso
  return 0
}

console.log(calcular('moto', 10), calcular('caminhao', 10), calcular('barco', 10))
```

O resultado:

```text saída
20 60 0
```

O barco saiu de graça. E a mesma fila de `if` costuma se repetir no prazo, na etiqueta e no relatório.

## Cada um sabe responder

```ts sabem.ts
interface Transporte {
  readonly nome: string
  calcular(peso: number): number
}

class Moto implements Transporte {
  readonly nome = 'moto'
  calcular(peso: number) {
    return peso * 2
  }
}

class Caminhao implements Transporte {
  readonly nome = 'caminhão'
  calcular(peso: number) {
    return 50 + peso
  }
}

function maisBarato(opcoes: Transporte[], peso: number) {
  return opcoes.toSorted((a, b) => a.calcular(peso) - b.calcular(peso))[0]
}

const opcoes = [new Moto(), new Caminhao()]

console.log(maisBarato(opcoes, 10)?.nome)
console.log(maisBarato(opcoes, 90)?.nome)
```

O resultado:

```text saída
moto
caminhão
```

`maisBarato` não cita moto nem caminhão. Um `Barco` novo entra na lista e é considerado, sem mudar essa função.

E não dá para esquecer o cálculo:

```ts esquece.ts
interface Transporte {
  readonly nome: string
  calcular(peso: number): number
}

class Barco implements Transporte {
  readonly nome = 'barco'
}
```

O resultado:

```text saída
esquece.ts:6:7 - error TS2420: Class 'Barco' incorrectly implements interface 'Transporte'.
  Property 'calcular' is missing in type 'Barco' but required in type 'Transporte'.

6 class Barco implements Transporte {
        ~~~~~

  esquece.ts:3:3 - 'calcular' is declared here.
    3   calcular(peso: number): number
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
```

## Não precisa de classe

Pela tipagem estrutural, um objeto comum também responde:

```ts objeto.ts
type Transporte = { nome: string; calcular: (peso: number) => number }

const opcoes: Transporte[] = [
  { nome: 'moto', calcular: (peso) => peso * 2 },
  { nome: 'drone', calcular: () => 35 },
]

console.log(opcoes.map((opcao) => `${opcao.nome}: ${opcao.calcular(10)}`))
```

O resultado:

```text saída
[ 'moto: 20', 'drone: 35' ]
```

Quando cada forma é só uma função e um nome, isto é mais curto.

## Ou uma união com switch?

As duas soluções tratam de variação. A pergunta é: **o que vai crescer**?

| | Objetos que respondem | União com `switch` |
| --- | --- | --- |
| Criar um **tipo** novo | Um arquivo novo, nada muda | Mexer em cada `switch` |
| Criar uma **operação** nova | Mexer em cada classe | Uma função nova, nada muda |
| Bom para | Transportes, pagamentos, plugins | Estados, eventos, mensagens |
| Dados vindos de JSON | Precisa reconstruir a classe | Funciona direto |

> [!atencao] Não pergunte o tipo depois de ter polimorfismo
>
> Um `if (opcao instanceof Moto)` no meio da função geral desfaz o ganho. Se a moto precisa de algo especial, isso é um **método** do contrato.
