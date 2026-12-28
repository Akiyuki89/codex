> [!definicao]
>
> Um **operador** é uma função escrita como **sinal**: `+`, `==`, `<`. No Swift, você pode dizer o que o `+` faz com o **seu** tipo, e até criar sinais novos.

> [!analogia] O sinal entre amigos
>
> Dois amigos combinam: polegar para cima é “estou indo”. Para eles, um gesto substitui uma frase. Numa roda grande, o gesto só confunde: cada um entende uma coisa. Sinais que **todo mundo conhece**, como o aceno de tchau, funcionam em qualquer lugar. Operador é gesto. Use os conhecidos.

```animacao
sinal-entre-amigos-sw
```

## Ensinar o + ao seu tipo

```swift Dinheiro.swift
struct Dinheiro: Equatable, Comparable {
    let centavos: Int

    static func + (a: Dinheiro, b: Dinheiro) -> Dinheiro {
        Dinheiro(centavos: a.centavos + b.centavos)
    }

    static func * (valor: Dinheiro, vezes: Int) -> Dinheiro {
        Dinheiro(centavos: valor.centavos * vezes)
    }

    static func < (a: Dinheiro, b: Dinheiro) -> Bool {
        a.centavos < b.centavos
    }
}
```

```swift main.swift
let vaso = Dinheiro(centavos: 1990)
let terra = Dinheiro(centavos: 850)

let compra = vaso * 2 + terra
print(compra.centavos)
print(terra < vaso, max(vaso, terra).centavos)
```

```text
4830
true 1990
```

São funções `static` com nome de sinal e dois parâmetros. A ordem das contas vem de fábrica: o `*` antes do `+`. Do `<`, o Swift deduziu `>`, `<=` e `>=`, e ainda o `max`.

O ganho está no que **não** dá para fazer. `vaso * terra` não compila, porque dinheiro vezes dinheiro não existe. Com dois `Int`, compilaria e daria 1.691.500 de coisa nenhuma.

## Os que mudam o lado esquerdo

```swift main.swift
extension Dinheiro {
    static func += (total: inout Dinheiro, parcela: Dinheiro) {
        total = total + parcela
    }

    static prefix func - (valor: Dinheiro) -> Dinheiro {
        Dinheiro(centavos: -valor.centavos)
    }
}

var gasto = Dinheiro(centavos: 0)
for preco in [1990, 850] { gasto += Dinheiro(centavos: preco) }

print(gasto.centavos, (-gasto).centavos)
```

```text
2840 -2840
```

O `+=` recebe o lado esquerdo como [inout](/conceitos/parametros-inout-em-swift). O `prefix` marca um sinal que vai **antes** do valor. Com `+` definido, some uma lista com `reduce`, dando o zero e o sinal.

Se o seu tipo soma, subtrai e tem zero, siga o protocolo `AdditiveArithmetic`. Com ele, você ganha o `+=`, e funções que aceitam “qualquer coisa que se some” passam a aceitar o seu tipo.

## Um sinal novo

Sinais que não existem precisam ser declarados, com o grupo que diz a **ordem**:

```swift main.swift
infix operator ~=~: ComparisonPrecedence

func ~=~ (a: Double, b: Double) -> Bool {
    abs(a - b) < 0.0001
}

print(0.1 + 0.2 == 0.3)
print(0.1 + 0.2 ~=~ 0.3)
```

```text
false
true
```

`ComparisonPrecedence` põe o sinal junto do `==`, então as somas são feitas primeiro. `infix` é entre dois valores. Existem também `prefix` e `postfix`.

Funciona. E quem abre o arquivo amanhã vai procurar no código o que é `~=~`, sem conseguir pesquisar na internet. Um método `x.quaseIgual(a: y)` diria tudo.

## Quando vale

| Tipo | Operador faz sentido? |
| --- | --- |
| Dinheiro, medida, vetor, duração | Sim: `+`, `-`, `* Int`, `<` |
| Tipos que se comparam | Sim: `==` e `<` |
| Juntar duas hortas com `+` | Duvidoso. `unir(com:)` se explica |
| `planta << agua` para regar | Não |

> [!sim] Peça a opinião de quem não escreveu
>
> Mostre `a + b` a alguém e pergunte o que faz. Se a pessoa hesitar, dê um nome à função.

> [!nao] Não mude o que todos conhecem
>
> Um `+` entre plantas que **remove** duplicatas engana. Quem lê `+` espera que nada se perca.

> [!atencao] O compilador paga a conta
>
> Cada versão nova do `+` é mais uma possibilidade a testar em **toda** soma do projeto. Projetos com muitas versões próprias, e expressões longas, são o caminho mais curto para o `unable to type-check this expression in reasonable time`. Veja [tempo de compilação](/conceitos/tempo-de-compilacao-em-swift).
