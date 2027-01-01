> [!definicao]
>
> As duas descrevem o que outras classes precisam ter. A **interface** é só a lista de exigências. A **classe abstrata** é a lista **mais** uma parte do código pronta, e ocupa a única vaga de "mãe" que uma classe tem.

> [!analogia] Edital ou franquia
>
> Um **edital** diz: "quem quiser participar precisa ter balança e caminhão". Cada um arruma do seu jeito, e dá para participar de vários editais. Uma **franquia** entrega o letreiro, o sistema e o treinamento, e deixa você escolher o cardápio. Mas não se pode ser franqueado de **duas** marcas na mesma loja.

```animacao
edital-ou-franquia-ts
```

## O mesmo problema, dos dois jeitos

**Com interface:** cada classe escreve tudo, e a parte comum vira uma função.

```ts edital.ts
interface Transporte {
  nome: string
  custoPorKg: number
}

function orcamento(transporte: Transporte, peso: number) {
  return `${transporte.nome}: R$ ${transporte.custoPorKg * peso}`
}

const moto: Transporte = { nome: 'moto', custoPorKg: 2 }
console.log(orcamento(moto, 10))
```

O resultado:

```text saída
moto: R$ 20
```

**Com classe abstrata:** a parte comum mora na mãe.

```ts franquia.ts
abstract class Transporte {
  abstract readonly nome: string
  protected abstract custoPorKg(): number

  orcamento(peso: number) {
    return `${this.nome}: R$ ${this.custoPorKg() * peso}`
  }
}

class Moto extends Transporte {
  readonly nome = 'moto'

  protected custoPorKg() {
    return 2
  }
}

console.log(new Moto().orcamento(10))
```

O resultado:

```text saída
moto: R$ 20
```

Para um caso deste tamanho, o primeiro é mais curto e aceita objetos soltos.

## As diferenças que decidem

| Pergunta | Interface | Classe abstrata |
| --- | --- | --- |
| Traz código pronto? | Não | Sim |
| Pode ter `protected`? | Não | Sim |
| Um objeto comum serve? | Sim | Só se não houver `private` nem `protected` |
| Quantas por classe? | Várias | Uma |
| Funciona com `instanceof`? | Não | Sim |
| Aumenta o JavaScript? | Não | Sim |
| Serve de chave em contêiner de dependências? | Não | Sim |

As três últimas linhas têm a mesma causa: a interface some, e a classe fica.

```ts existe.ts
abstract class Transporte {}

class Moto extends Transporte {}

console.log(new Moto() instanceof Transporte)
console.log(typeof Transporte)
```

O resultado:

```text saída
true
function
```

## As duas juntas

Em bibliotecas é comum oferecer ambas: a interface é o contrato que todos citam, e a classe abstrata é uma **ajuda opcional** para quem quer começar com metade pronta.

```ts juntas.ts
interface Transporte {
  orcamento(peso: number): number
}

abstract class TransporteBase implements Transporte {
  protected abstract taxa: number

  orcamento(peso: number) {
    return this.taxa + peso
  }
}

class Caminhao extends TransporteBase {
  protected taxa = 50
}

const doZero: Transporte = { orcamento: (peso) => peso * 9 }
const opcoes: Transporte[] = [new Caminhao(), doZero]

console.log(opcoes.map((opcao) => opcao.orcamento(10)))
```

O resultado:

```text saída
[ 60, 90 ]
```

Quem usa só conhece `Transporte`. Ninguém é obrigado a herdar.

## Decidindo

```ramos
O que as classes têm em comum?
Só o formato -> Interface
Formato e um roteiro com passos que variam -> Classe abstrata
Código solto que várias usam -> Interface e funções em um módulo
Preciso perguntar com instanceof -> Classe abstrata
```

> [!atencao] Começar pela abstrata costuma custar caro
>
> A vaga de mãe é uma só. Quando surgir uma segunda característica em comum, não haverá onde encaixá-la. Comece com a interface e crie a abstrata quando a repetição aparecer de verdade.
