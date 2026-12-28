> [!definicao]
>
> Um **key path** é o **caminho até uma propriedade**, guardado como um valor. `\Planta.nome` quer dizer “o nome de uma planta”, sem dizer **de qual**. Mais tarde, você aplica o caminho a uma planta e recebe o nome dela.

> [!analogia] O mapa sem o tesouro
>
> “Entre na casa, suba a escada, segunda porta, gaveta de cima.” Isso é um **caminho**. Não é a gaveta nem o que há dentro dela. O mesmo caminho serve para **qualquer casa** daquele modelo. Você pode anotá-lo, dar a um amigo, usar amanhã em outra casa. O key path é o bilhete com o caminho.

```animacao
mapa-sem-tesouro-sw
```

## Guardar e aplicar

```swift Planta.swift
struct Planta {
    var nome: String
    var altura: Int
    var vaso = Vaso()
}

struct Vaso {
    var cor = "azul"
}

let horta = [
    Planta(nome: "Salsa", altura: 15),
    Planta(nome: "Alecrim", altura: 40, vaso: Vaso(cor: "branco")),
]
```

```swift main.swift
let caminho = \Planta.nome
print(horta[0][keyPath: caminho])
print(horta[1][keyPath: caminho])

let corDoVaso = \Planta.vaso.cor
print(horta[1][keyPath: corDoVaso])
print(type(of: caminho))
```

```text
Salsa
Alecrim
branco
WritableKeyPath<Planta, String>
```

A barra invertida diz “não leia agora, **anote o caminho**”. O tipo do valor mostra de onde sai e aonde chega: de uma `Planta` até uma `String`.

O compilador confere: `\Planta.nomi` não compila. É a vantagem sobre guardar o texto `"nome"`.

## O uso de todo dia

Onde uma função pede “como tirar algo do item”, o caminho serve:

```swift main.swift
print(horta.map(\.nome))
print(horta.map(\.vaso.cor))

let porCor = Dictionary(grouping: horta, by: \.vaso.cor)
print(porCor["azul"]!.count)
```

```text
["Salsa", "Alecrim"]
["azul", "branco"]
1
```

`map(\.nome)` é o mesmo que `map { $0.nome }`. O tipo sumiu porque o `map` já sabe que os itens são `Planta`.

No SwiftUI, você vai encontrar `\.self` em `ForEach(cores, id: \.self)`. É o caminho que **não anda**: “a identidade do item é ele próprio”.

## Uma função para qualquer campo

O caminho vira parâmetro, e a função para de ser só de altura ou só de nome:

```swift main.swift
extension Array {
    func ordenada<Valor: Comparable>(por caminho: KeyPath<Element, Valor>) -> [Element] {
        sorted { $0[keyPath: caminho] < $1[keyPath: caminho] }
    }
}

print(horta.ordenada(por: \.nome).map(\.nome))
print(horta.ordenada(por: \.altura).map(\.nome))
```

```text
["Alecrim", "Salsa"]
["Salsa", "Alecrim"]
```

`KeyPath<Element, Valor>` se lê “um caminho que sai do item e chega a algum valor”. O `Valor: Comparable` exige que dê para ordenar. É assunto de [generics](/conceitos/generics-em-swift). A Foundation traz algo parecido pronto: `sorted(using: KeyPathComparator(\.altura))`.

## Escrever pelo caminho

Se o campo é `var`, o caminho serve também para mudar:

```swift main.swift
func ajustar<Valor>(_ planta: inout Planta, _ campo: WritableKeyPath<Planta, Valor>, para valor: Valor) {
    planta[keyPath: campo] = valor
}

var salsa = horta[0]
ajustar(&salsa, \.altura, para: 18)
ajustar(&salsa, \.vaso.cor, para: "verde")
print(salsa.altura, salsa.vaso.cor)
```

```text
18 verde
```

| Tipo | Permite |
| --- | --- |
| `KeyPath` | Ler |
| `WritableKeyPath` | Ler e escrever em uma `var` |
| `ReferenceWritableKeyPath` | Ler e escrever dentro de um objeto de classe |

## Key path ou closure

| Situação | Use |
| --- | --- |
| Só pegar um campo | `\.nome` |
| Pegar e fazer conta | `{ $0.altura * 2 }` |
| Precisa escrever no campo depois | Key path |
| Precisa comparar dois caminhos | Key path, que é `Hashable` |

> [!sim] Bom para telas de ajustes
>
> Uma tela com dez interruptores pode receber dez caminhos, e um componente só cuida de todos. O ambiente do SwiftUI funciona assim: `@Environment(\.dismiss)`.

> [!atencao] Não é o mesmo que o de texto
>
> Código antigo da Apple usa `#keyPath(...)` e textos como `"nome"` em `value(forKey:)`. Aquilo é do Objective-C, só vale para classes marcadas e, com um erro de digitação no texto, **derruba** o aplicativo. O `\.nome` é conferido na compilação.
