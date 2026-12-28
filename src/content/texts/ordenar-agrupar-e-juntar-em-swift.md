> [!definicao]
>
> **Ordenar** é pôr em sequência por algum critério. **Agrupar** é separar em montes que têm algo em comum. **Juntar** é casar itens de duas listas. São as três arrumações que toda tela de lista pede.

> [!analogia] A estante de livros
>
> Arrumar a estante é decidir **pelo quê**. Por autor? Por tamanho? Se dois são do mesmo autor, o ano desempata. Depois você separa em **prateleiras**: romance, culinária, viagem. E se alguém mandou uma lista de etiquetas, você cola a primeira no primeiro livro, a segunda no segundo, até acabar **uma das duas**.

```animacao
estante-de-livros-sw
```

## Ordenar

```swift Planta.swift
struct Planta {
    let nome: String
    let altura: Int
    let comodo: String
}

let horta = [
    Planta(nome: "Salsa", altura: 15, comodo: "cozinha"),
    Planta(nome: "Árnica", altura: 30, comodo: "varanda"),
    Planta(nome: "Alecrim", altura: 40, comodo: "varanda"),
    Planta(nome: "Hortelã", altura: 15, comodo: "cozinha"),
]
```

```swift main.swift
print([3, 1, 2].sorted(), [3, 1, 2].sorted(by: >))

let porAltura = horta.sorted { $0.altura < $1.altura }
print(porAltura.map(\.nome))
```

```text
[1, 2, 3] [3, 2, 1]
["Salsa", "Hortelã", "Árnica", "Alecrim"]
```

A closure responde: “o primeiro vem **antes** do segundo?”. `sorted` devolve uma lista nova. `sort`, sem o final, muda a própria lista, que precisa ser `var`.

## Empate

Salsa e Hortelã têm 15 cm. Para decidir o empate, compare [tuplas](/conceitos/tuplas-em-swift), que olham o primeiro valor e só depois o segundo:

```swift main.swift
let ordem = horta.sorted { ($0.altura, $0.nome) < ($1.altura, $1.nome) }
print(ordem.map(\.nome))
```

```text
["Hortelã", "Salsa", "Árnica", "Alecrim"]
```

Para inverter só um dos critérios, troque os lados **dele**: `($1.altura, $0.nome) < ($0.altura, $1.nome)`.

## Acentos

```swift main.swift
import Foundation

print(horta.map(\.nome).sorted())

let brasil = Locale(identifier: "pt_BR")
print(horta.map(\.nome).sorted { $0.compare($1, locale: brasil) == .orderedAscending })
```

```text
["Alecrim", "Hortelã", "Salsa", "Árnica"]
["Alecrim", "Árnica", "Hortelã", "Salsa"]
```

O `sorted()` puro compara **códigos**, e o `Á` tem código maior que o `S`: Árnica foi parar no fim. Para mostrar a uma pessoa, use a comparação do idioma. No aplicativo, `localizedStandardCompare` usa o idioma do aparelho e ainda põe “Vaso 2” antes de “Vaso 10”.

## Agrupar

```swift main.swift
let grupos = Dictionary(grouping: horta, by: \.comodo)

for comodo in grupos.keys.sorted() {
    print(comodo, grupos[comodo]!.map(\.nome))
}
```

```text
cozinha ["Salsa", "Hortelã"]
varanda ["Árnica", "Alecrim"]
```

É o caminho para uma lista com seções. Dentro de cada grupo, a ordem original é mantida. A ordem **dos grupos** você decide, porque dicionário não tem uma.

Parente próximo: `Dictionary(uniqueKeysWithValues:)` monta um índice por `id`, e **derruba o programa** se houver chave repetida. Quando pode haver, use `Dictionary(_:uniquingKeysWith:)` e diga qual fica.

## Juntar

```swift main.swift
let vasos = ["azul", "verde", "branco"]
let plantas = ["Salsa", "Alecrim"]

for (vaso, planta) in zip(vasos, plantas) {
    print("\(planta) no vaso \(vaso)")
}

let etiquetas = Dictionary(uniqueKeysWithValues: zip(plantas, 1...))
print(etiquetas["Alecrim"]!)
```

```text
Salsa no vaso azul
Alecrim no vaso verde
2
```

O vaso branco sobrou, e o `zip` parou sem reclamar. O `1...` é um intervalo sem fim, e só entregou o que a outra lista pediu.

Para unir listas em sequência, `a + b`, ou `a.append(contentsOf: b)`.

## Qual usar

| Você quer | Use |
| --- | --- |
| O maior ou o menor | `max(by:)`, `min(by:)`. Não ordene só para pegar um |
| Os dez primeiros de muitos | `sorted().prefix(10)`, ou o pacote `swift-algorithms` |
| Seções na tela | `Dictionary(grouping:by:)` |
| Embaralhar | `shuffled()` |

> [!nao] Não ordene dentro da tela
>
> Se o `body` de uma tela do SwiftUI chama `sorted`, a lista é ordenada **a cada redesenho**. Ordene quando os dados mudarem, e guarde o resultado. O estrago aparece em [listas longas](/conceitos/listas-longas-e-lazyvstack-em-swift).

> [!atencao] A pergunta precisa ser justa
>
> A closure de ordenação deve responder **falso** para itens iguais. Com `<=` no lugar de `<`, dois itens dizem “eu venho antes” ao mesmo tempo, e o resultado fica indefinido. Funciona nos testes e embaralha com dados de verdade.
