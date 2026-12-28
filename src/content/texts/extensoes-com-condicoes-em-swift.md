> [!definicao]
>
> Uma **extensão com condição** acrescenta algo a um tipo **só quando** um requisito é cumprido. O requisito vai depois de `where`: “para listas, **desde que** os itens sejam regas”.

> [!analogia] O brinde do cupom
>
> A loja dá um chaveiro na compra. Não para todo mundo: **só para quem tem o cupom**. Você não precisa de duas lojas. É a mesma, com uma condição escrita no balcão. Quem chega sem cupom compra normalmente e nem fica sabendo do chaveiro.

```animacao
brinde-do-cupom-sw
```

## Só para listas de regas

```swift Rega.swift
struct Rega {
    let planta: String
    let ml: Int
}
```

```swift main.swift
extension Array where Element == Rega {
    var totalDeAgua: Int { reduce(0) { $0 + $1.ml } }

    func daPlanta(_ nome: String) -> [Rega] {
        filter { $0.planta == nome }
    }
}

let semana = [
    Rega(planta: "Salsa", ml: 150),
    Rega(planta: "Alecrim", ml: 200),
    Rega(planta: "Salsa", ml: 100),
]

print(semana.totalDeAgua)
print(semana.daPlanta("Salsa").totalDeAgua)
```

```text
450
250
```

`Element` é o nome que a lista dá ao tipo dos itens. Com a condição, o corpo pode usar `$1.ml`, porque ali **só** há regas. Numa lista de textos, `totalDeAgua` é recusado:

```swift main.swift
struct Rega {
    let ml: Int
}

extension Array where Element == Rega {
    var totalDeAgua: Int { reduce(0) { $0 + $1.ml } }
}

let nomes = ["Salsa", "Alecrim"]
print(nomes.totalDeAgua)
```

```text
main.swift:10:13: error: property 'totalDeAgua' requires the types 'String' and 'Rega' be equivalent
 3 | }
 4 |
 5 | extension Array where Element == Rega {
   | `- note: where 'Element' = 'String'
 6 |     var totalDeAgua: Int { reduce(0) { $0 + $1.ml } }
 7 | }
 8 |
 9 | let nomes = ["Salsa", "Alecrim"]
10 | print(nomes.totalDeAgua)
   |             `- error: property 'totalDeAgua' requires the types 'String' and 'Rega' be equivalent
11 |
```

## Um tipo exato ou um papel

```swift main.swift
extension Collection where Element: BinaryInteger {
    var media: Double {
        isEmpty ? 0 : Double(reduce(0, +)) / Double(count)
    }
}

print([10, 15, 20].media)
print(Set([10, 20]).media, (1...4).media)
```

```text
15.0
15.0 2.5
```

| Escrito | Vale para |
| --- | --- |
| `where Element == Rega` | Exatamente `Rega` |
| `where Element: BinaryInteger` | Qualquer inteiro: `Int`, `UInt8`, `Int32` |
| `where Element: Hashable, Element: Comparable` | Quem cumpre os dois |

Como a extensão é de `Collection`, e não de `Array`, o conjunto e o intervalo também ganharam a média.

## Seguir um protocolo, com condição

Uma caixa genérica só pode ser comparada se o que está **dentro** puder:

```swift main.swift
struct Historico<Item> {
    var itens: [Item] = []
}

extension Historico: Equatable where Item: Equatable {}

let a = Historico(itens: ["Salsa", "Alecrim"])
let b = Historico(itens: ["Salsa", "Alecrim"])
print(a == b)
```

```text
true
```

O nome técnico é **conformidade condicional**. O corpo ficou vazio porque o compilador escreve o `==` sozinho. Um `Historico` de closures, que ninguém sabe comparar, continua existindo e não ganha o `==`.

É assim que a biblioteca do Swift trabalha: `[Int]` é `Equatable`, `Hashable` e `Codable` porque `Int` é. A lista **herda a promessa** dos itens.

## Um método só

A condição pode ficar em um método, sem criar outra extensão:

```swift main.swift
struct Prateleira<Item> {
    var itens: [Item]

    func ordenada() -> [Item] where Item: Comparable { itens.sorted() }
}

print(Prateleira(itens: ["Salsa", "Alecrim"]).ordenada())
```

```text
["Alecrim", "Salsa"]
```

## Em protocolos

O mesmo recurso dá um padrão só para quem cumpre algo a mais. O SwiftUI o usa para os atalhos com ponto:

```swift EstiloDaHorta.swift
extension ButtonStyle where Self == EstiloDaHorta {
    static var horta: EstiloDaHorta { EstiloDaHorta() }
}
```

Depois disso, `.buttonStyle(.horta)` funciona igual aos estilos da Apple. O `Self == EstiloDaHorta` é o que permite escrever o ponto. Veja [estilos próprios](/conceitos/modificadores-proprios-em-swift).

> [!sim] Prefira a condição mais larga que funcione
>
> Se o método só precisa comparar, peça `Comparable`, e não `Int`. O texto é o mesmo e serve para mais gente.

> [!nao] Não simule herança de listas
>
> Trinta métodos em `Array where Element == Planta` são sinal de que falta um tipo `Horta`, com a lista dentro e nomes próprios.

> [!atencao] Uma promessa por tipo
>
> Não dá para `Historico` ser `Equatable` de um jeito quando `Item` é `Int` e de outro quando é `String`. Cada par de tipo e protocolo aceita **uma** conformidade. Se tentar a segunda, a mensagem fala em `conflicting conformance`.
