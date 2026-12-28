> [!definicao]
>
> Uma **preferência** é um valor que uma view de dentro **anuncia para cima**. Quem contém várias recebe **um valor só**, já combinado. O tipo que descreve o anúncio segue o protocolo **`PreferenceKey`**.

> [!analogia] O abaixo-assinado do prédio
>
> A folha começa no térreo e **sobe de andar em andar**. Cada família assina embaixo da outra. Quando chega à síndica, no último andar, ela não recebe vinte bilhetes. Recebe **uma folha**, com tudo somado. E quem mora no segundo não precisa saber quem é a síndica: só assina e passa adiante.

```animacao
abaixo-assinado-sw
```

## Você já usa uma

```swift TelaDaPlanta.swift
import SwiftUI

struct TelaDaHorta: View {
    var body: some View {
        NavigationStack {
            Text("Doze vasos")
                .navigationTitle("Minha Horta")
        }
    }
}
```

O texto está **dentro** da pilha, e quem mostra o título é a pilha, que está **fora**. O nome subiu. É esse o caminho de uma preferência.

## A chave e a soma

A chave precisa de duas respostas. Qual é o valor quando ninguém diz nada? E como se juntam dois anúncios? A segunda é o método `reduce`. A conta dele roda sem tela:

```swift Chaves.swift
protocol Chave {
    associatedtype Value
    static var defaultValue: Value { get }
    static func reduce(value: inout Value, nextValue: () -> Value)
}

enum SedeTotal: Chave {
    static let defaultValue = 0
    static func reduce(value: inout Int, nextValue: () -> Int) {
        value += nextValue()
    }
}

enum MaiorLargura: Chave {
    static let defaultValue = 0.0
    static func reduce(value: inout Double, nextValue: () -> Double) {
        value = max(value, nextValue())
    }
}

enum Esquecida: Chave {
    static let defaultValue = 0
    static func reduce(value: inout Int, nextValue: () -> Int) {}
}
```

```swift main.swift
func subir<C: Chave>(_ chave: C.Type, _ anuncios: [C.Value]) -> C.Value {
    guard var valor = anuncios.first else { return C.defaultValue }
    for proximo in anuncios.dropFirst() {
        C.reduce(value: &valor) { proximo }
    }
    return valor
}

print("vasos com sede:", subir(SedeTotal.self, [1, 0, 1, 1]))
print("maior largura: ", subir(MaiorLargura.self, [48, 92.5, 61]))
print("ninguém falou: ", subir(SedeTotal.self, []))
print("reduce vazio:  ", subir(Esquecida.self, [5, 7, 9]))
```

```text
vasos com sede: 3
maior largura:  92.5
ninguém falou:  0
reduce vazio:   5
```

O protocolo `Chave` imita o `PreferenceKey` de verdade, com os mesmos nomes. Repare no último: um `reduce` **vazio** fica com o primeiro anúncio e ignora os outros, sem aviso. Vem daí muito “por que só o primeiro aparece?”.

## No SwiftUI

```swift Sede.swift
struct SedeKey: PreferenceKey {
    static let defaultValue = 0
    static func reduce(value: inout Int, nextValue: () -> Int) {
        value += nextValue()
    }
}

struct Vaso: View {
    let nome: String
    let comSede: Bool

    var body: some View {
        Text(nome)
            .preference(key: SedeKey.self, value: comSede ? 1 : 0)
    }
}

struct Prateleira: View {
    @State private var total = 0

    var body: some View {
        VStack {
            Text("Com sede: \(total)")
            Vaso(nome: "Salsa", comSede: true)
            Vaso(nome: "Alecrim", comSede: false)
        }
        .onPreferenceChange(SedeKey.self) { total = $0 }
    }
}
```

O `Vaso` não conhece a `Prateleira`. Se amanhã ele ficar três camadas mais fundo, o valor sobe do mesmo jeito.

## Quando há um jeito mais curto

A preferência é uma ferramenta de quem escreve **componentes**. Para o dia a dia, confira antes:

| Você quer | Use |
| --- | --- |
| Mudar um valor do pai | [`@Binding`](/conceitos/state-e-binding-em-swift) |
| Avisar que algo aconteceu | Uma [closure](/conceitos/closures-em-swift), como `aoRegar` |
| Saber o tamanho de uma peça | `.onGeometryChange`, do iOS 16 em diante |
| Arrumar peças pelo tamanho umas das outras | O protocolo [`Layout`](/conceitos/layout-proprio-em-swift) |
| Somar o que as views de dentro **declaram** | Preferência |

Medir com `onGeometryChange` fica assim:

```swift Medida.swift
struct Medida: View {
    @State private var largura: CGFloat = 0

    var body: some View {
        Text("Manjericão-roxo")
            .onGeometryChange(for: CGFloat.self) { peca in
                peca.size.width
            } action: { nova in
                largura = nova
            }
    }
}
```

> [!sim] Escolha um padrão neutro
>
> O `defaultValue` é o que vale quando ninguém anuncia. Para soma, zero. Para “o maior”, zero ou o menor possível. Para lista, vazia. Um padrão que parece resposta verdadeira esconde o caso em que nada subiu.

> [!nao] Não leve os dados do aplicativo por aqui
>
> Preferência serve para **aparência e arrumação**. A lista de plantas mora em um [objeto observável](/conceitos/observable-e-environment-em-swift). Dado que sobe por preferência chega depois do desenho e é difícil de seguir ao ler o código.

> [!atencao] Cuidado com a volta sem fim
>
> A peça anuncia a largura, o pai muda a letra por causa dela, a letra muda a largura, e a peça anuncia de novo. Faça o que sobe **não depender** do que desce. Se precisar dos dois sentidos, é caso para `Layout`.
