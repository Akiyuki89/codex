> [!definicao]
>
> **Generics** são funções e tipos com um **espaço em branco** no lugar do tipo. Esse espaço tem um nome entre sinais de menor e maior, como `<Item>`. Quem usa preenche, e o compilador passa a conferir **com aquele tipo**.

> [!analogia] O carrinho de carga
>
> Um carrinho de mão leva terra, tijolo ou abóbora. Ninguém fabrica um carrinho “de terra” e outro “de tijolo”. Mas, naquela viagem, você escreveu na etiqueta **“só terra”**, e ninguém joga vidro no meio. O carrinho serve para tudo. **Cada viagem** é de uma coisa só.

```animacao
carrinho-de-carga-sw
```

## O problema

Guardar o último item visto serve para plantas, fotos, textos. Sem generics, seria um tipo para cada. Com `Any`, serviria para tudo, e ninguém saberia o que sai de lá. Com generics:

```swift Historico.swift
struct Historico<Item> {
    private var itens: [Item] = []
    var ultimo: Item? { itens.last }

    mutating func anotar(_ item: Item) { itens.append(item) }
}
```

```swift main.swift
var nomes = Historico<String>()
nomes.anotar("Salsa")
nomes.anotar("Alecrim")

var alturas = Historico<Double>()
alturas.anotar(12.5)

print(nomes.ultimo?.uppercased() ?? "-", (alturas.ultimo ?? 0) * 2)
```

```text
ALECRIM 25.0
```

`Item` é um nome inventado, e pode ser qualquer um. Em exemplos curtos, é comum ver `T`, de *type*. Depois de escrever `Historico<String>`, o espaço está preenchido: `ultimo` é um `String?`, com `uppercased()` e tudo. Misturar não compila:

```swift main.swift
var nomes = Historico<String>()
nomes.anotar(12.5)
```

```text
main.swift:2:14: error: cannot convert value of type 'Double' to expected argument type 'String'
1 | var nomes = Historico<String>()
2 | nomes.anotar(12.5)
  |              `- error: cannot convert value of type 'Double' to expected argument type 'String'
3 |
```

## Funções genéricas

O compilador preenche sozinho, olhando os argumentos:

```swift main.swift
func primeiroEUltimo<Item>(_ lista: [Item]) -> (Item, Item)? {
    guard let primeiro = lista.first, let ultimo = lista.last else { return nil }
    return (primeiro, ultimo)
}

print(primeiroEUltimo(["Salsa", "Hortelã", "Alecrim"])!)
print(primeiroEUltimo([3, 1, 2])!)
```

```text
("Salsa", "Alecrim")
(3, 2)
```

## Exigir algo do tipo

Dentro da função, o Swift não sabe **nada** sobre `T`. Nem que dá para comparar:

```swift main.swift
func maior<T>(_ a: T, _ b: T) -> T {
    a > b ? a : b
}
```

```text
main.swift:2:7: error: referencing operator function '>' on 'Comparable' requires that 'T' conform to 'Comparable'
1 | func maior<T>(_ a: T, _ b: T) -> T {
2 |     a > b ? a : b
  |       `- error: referencing operator function '>' on 'Comparable' requires that 'T' conform to 'Comparable'
3 | }
4 |

Swift.Comparable:1:17: note: where 'Self' = 'T'
1 | public protocol Comparable : Equatable, ~Copyable, ~Escapable {
  |                 `- note: where 'Self' = 'T'
2 |     static func < (lhs: borrowing Self, rhs: borrowing Self) -> Bool
3 |     static func <= (lhs: borrowing Self, rhs: borrowing Self) -> Bool
```

A mensagem pede que `T` siga `Comparable`. Escreva a exigência depois dos dois-pontos:

```swift main.swift
func maior<T: Comparable>(_ a: T, _ b: T) -> T {
    a > b ? a : b
}

print(maior(3, 7), maior("Salsa", "Alecrim"))
```

```text
7 Salsa
```

É a troca justa dos generics: quanto **mais** você exige, mais pode fazer lá dentro, e menos tipos entram.

## where: exigências compridas

```swift main.swift
func repetidos<Lista: Collection>(em lista: Lista) -> Set<Lista.Element>
where Lista.Element: Hashable {
    var vistos: Set<Lista.Element> = []
    return Set(lista.filter { !vistos.insert($0).inserted })
}

print(repetidos(em: ["Salsa", "Alecrim", "Salsa"]))
print(repetidos(em: 1...3))
```

```text
["Salsa"]
[]
```

“`Lista` é uma coleção qualquer, **desde que** os itens dela sejam `Hashable`.” A função serve para `Array`, intervalo, `String` e o que mais for coleção.

Quando o tipo só aparece **uma vez**, existe um jeito curto: `func contar(_ lista: some Collection)`. É a mesma coisa sem precisar inventar um nome. Veja [some e any](/conceitos/some-e-any-em-swift).

## Genérico, Any ou protocolo

| Você quer | Use |
| --- | --- |
| O mesmo código para vários tipos, sem perder qual é | Generics |
| Uma lista com tipos **diferentes** que cumprem um papel | [`any Protocolo`](/conceitos/some-e-any-em-swift) |
| Alternativas fixas, conhecidas por você | [Enum](/conceitos/enums-com-valores-associados-em-swift) |
| Guardar “qualquer coisa” | Quase nunca. Reveja o desenho |

> [!sim] Nomeie o espaço quando ele tem papel
>
> `Dictionary<Key, Value>` ensina. `Dictionary<K, V>` faz pensar. Deixe `T` para quando não há nada a dizer.

> [!nao] Não generalize cedo
>
> Uma função com três tipos genéricos e duas cláusulas `where`, usada em **um** lugar, só atrapalha. Escreva para `Planta`. Quando surgir o segundo tipo, troque.

> [!atencao] Genérico não é caixa que aceita tudo
>
> `Historico<Suculenta>` **não** é um `Historico<Planta>`, mesmo que suculenta seja uma planta. Cada preenchimento é um tipo próprio. A exceção são as coleções do Swift, como `Array`, que o compilador converte para você.
