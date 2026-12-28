> [!definicao]
>
> **`Double`** é o tipo para medir: altura, peso, distância. Ele é rápido e **aproximado**. **`Decimal`**, da biblioteca Foundation, faz conta em **base dez**, como a gente no papel. É o tipo para dinheiro.

> [!analogia] A receita dividida em três
>
> Uma receita pede 1 xícara de adubo para três vasos. Um terço é 0,333… e o papel não cabe tanto três. Você escreve 0,33 e segue. Para adubo, tanto faz. Agora divida **uma conta de dez reais** entre três amigos: 3,33 para cada um dá 9,99, e o dono do bar quer o centavo. O computador tem o mesmo problema, com números que para nós parecem redondos.

```animacao
receita-em-tres-sw
```

## O susto

```swift main.swift
let soma = 0.1 + 0.2
print(soma)
print(soma == 0.3)
```

```text
0.30000000000000004
false
```

O computador guarda o `Double` em **base dois**. Um décimo em base dois é dízima, assim como um terço é dízima em base dez. Ele guarda o mais próximo que consegue, e a sobra aparece quando você soma.

Para a altura da planta, ninguém percebe. Para mil notas fiscais, falta dinheiro.

## Decimal

```swift main.swift
import Foundation

let vaso = Decimal(string: "19.90")!
let terra = Decimal(string: "0.10")!

print(vaso + terra)
print(vaso * 3)
print(Decimal(string: "0.1")! + Decimal(string: "0.2")! == Decimal(string: "0.3")!)
```

```text
20
59.7
true
```

A armadilha é **criar** o `Decimal` do jeito errado:

```swift main.swift
import Foundation

print(Decimal(string: "0.07")!, Decimal(0.07))
print(Decimal(string: "4.35")!, Decimal(4.35))
print(Decimal(sign: .plus, exponent: -2, significand: 7))
```

```text
0.07 0.07000000000000001024
4.35 4.35
0.07
```

`Decimal(0.07)` passa antes por um `Double`, e a sujeira entra junto. Repare na segunda linha: com 4,35, **deu certo**. É isso que torna o engano perigoso. Rodando todos os preços de 0,00 a 9.999,99 por esse caminho, 183.681 de um milhão saíram sujos. O seu teste com dois ou três valores passa, e o erro aparece em produção.

Crie a partir de **texto**, ou de **centavos inteiros**, como na última linha: 7 com duas casas.

## Mostrar em reais

```swift main.swift
import Foundation

let preco = Decimal(string: "1234.5")!
let brasil = Locale(identifier: "pt_BR")
let estadosUnidos = Locale(identifier: "en_US")

print(preco.formatted(.currency(code: "BRL").locale(brasil)))
print(preco.formatted(.currency(code: "BRL").locale(estadosUnidos)))
print(preco.formatted(.number.precision(.fractionLength(2)).locale(brasil)))
print((0.256).formatted(.percent.precision(.fractionLength(0)).locale(brasil)))
```

```text
R$ 1.234,50
R$1,234.50
1.234,50
26%
```

**Locale** é o conjunto de costumes de um lugar: vírgula ou ponto, símbolo antes ou depois. Num aplicativo, **não passe** o `locale`: o padrão é o do aparelho da pessoa. A **moeda** você sempre diz, porque ela depende do preço, e não de quem lê.

## Arredondar

```swift main.swift
import Foundation

func arredondado(_ valor: Decimal, casas: Int) -> Decimal {
    var entrada = valor
    var saida = Decimal()
    NSDecimalRound(&saida, &entrada, casas, .bankers)
    return saida
}

print(arredondado(Decimal(string: "2.345")!, casas: 2))
print(arredondado(Decimal(string: "2.355")!, casas: 2))
print((2.345).formatted(.number.precision(.fractionLength(1)).locale(Locale(identifier: "pt_BR"))))
```

```text
2.34
2.36
2,3
```

`.bankers` é o arredondamento bancário: no meio exato, vai para o algarismo **par**. Numa soma longa, os erros para cima e para baixo se cancelam. O modo que se aprende na escola é o `.plain`.

Se você só quer **mostrar** com menos casas, não arredonde o valor. Formate, como na terceira linha.

## Dividir sem perder centavo

```swift main.swift
func dividir(centavos: Int, entre pessoas: Int) -> [Int] {
    let base = centavos / pessoas
    let sobra = centavos % pessoas
    return (0..<pessoas).map { $0 < sobra ? base + 1 : base }
}

let partes = dividir(centavos: 1000, entre: 3)
print(partes, partes.reduce(0, +))
```

```text
[334, 333, 333] 1000
```

Um centavo sobra, e a função decide: ele fica com o primeiro. A soma fecha.

| Situação | Tipo |
| --- | --- |
| Altura, temperatura, posição na tela | `Double` |
| Preço, saldo, imposto | `Decimal`, ou `Int` em centavos |
| Falar com um servidor que manda centavos | `Int` |
| Contar vasos | `Int` |

> [!sim] Guarde a moeda junto
>
> Um preço é um número **e** uma moeda. Uma struct `Preco` com os dois impede somar real com dólar.

> [!atencao] E o preço que chega em JSON?
>
> Um campo `Decimal` lido de `{"preco": 3.133}` chegou exato no teste feito com o Swift 6.4.4 em Linux. Em versões antigas da Foundation, o número passava por um `Double` no caminho e chegava sujo. Além disso, quem está do outro lado também pode usar `Double`. Se puder escolher, combine com o servidor: dinheiro viaja como **texto** ou como **centavos inteiros**.
