> [!definicao]
>
> São três funções das listas que recebem uma [closure](/conceitos/closures-em-swift). **`map`** faz a mesma coisa com cada item. **`filter`** escolhe quais ficam. **`reduce`** junta todos em **um** resultado.

> [!analogia] O suco de laranja
>
> Na cozinha, são três gestos. Você **escolhe** as boas e põe de lado as estragadas. **Espreme** cada uma, e cada laranja vira um pouco de suco. **Junta** tudo numa jarra só. `filter`, `map`, `reduce`. Ninguém descreve como mover o braço: basta dizer “escolha, esprema, junte”.

```animacao
suco-de-laranja-sw
```

## Os três

```swift Rega.swift
struct Rega {
    let planta: String
    let ml: Int
    let dia: Int
}

let regas = [
    Rega(planta: "Alecrim", ml: 200, dia: 1),
    Rega(planta: "Salsa", ml: 150, dia: 1),
    Rega(planta: "Alecrim", ml: 250, dia: 5),
]
```

```swift main.swift
let nomes = regas.map { $0.planta }
let doAlecrim = regas.filter { $0.planta == "Alecrim" }
let total = regas.reduce(0) { soma, rega in soma + rega.ml }

print(nomes)
print(doAlecrim.count)
print(total)
```

```text
["Alecrim", "Salsa", "Alecrim"]
2
600
```

O `reduce` recebe um **começo**, o 0, e uma regra para juntar o que já tem com o próximo item. Ele anda assim: 0, 200, 350, 600.

Um atalho para o `map` de uma propriedade só: `regas.map(\.planta)`. A barra é um [key path](/conceitos/key-paths-em-swift).

## Encadear

Cada um devolve uma lista, e o próximo trabalha nela:

```swift main.swift
let mlDoAlecrim = regas
    .filter { $0.planta == "Alecrim" }
    .map(\.ml)
    .reduce(0, +)

print(mlDoAlecrim)
```

```text
450
```

Lê-se de cima para baixo: fique com as do alecrim, pegue os ml, some. O `+` sozinho é a função de somar.

O mesmo com `for`:

```swift main.swift
var soma = 0
for rega in regas where rega.planta == "Alecrim" {
    soma += rega.ml
}
print(soma)
```

```text
450
```

Este também está certo. Prefira o que a sua equipe lê melhor. O encadeado ganha quando cada etapa tem um nome claro. O `for` ganha quando a volta faz várias coisas ou precisa parar no meio.

## Os parentes

```swift main.swift
let texto = ["200", "abc", "350"]
print(texto.compactMap { Int($0) })

let prateleiras = [["Salsa", "Alecrim"], ["Hortelã"]]
print(prateleiras.flatMap { $0 })

let umidades = [55, 12, 48]
print(umidades.contains { $0 < 20 }, umidades.allSatisfy { $0 > 10 })
print(umidades.first { $0 < 50 } as Any, umidades.count { $0 > 40 })
```

```text
[200, 350]
["Salsa", "Alecrim", "Hortelã"]
true true
Optional(12) 2
```

- `compactMap` transforma e joga fora os `nil`.
- `flatMap` transforma e **achata** listas de listas em uma.
- `contains`, `allSatisfy`, `first` e `count` respondem perguntas e **param** assim que sabem a resposta, menos o `count`, que precisa ver todos.

> [!nao] Não escreva filter e depois count ou first
>
> `regas.filter { … }.count` monta uma lista inteira só para medi-la. `regas.count { … }` conta direto, e `first(where:)` para no primeiro.

## reduce(into:)

Para juntar em uma lista ou dicionário, a versão comum cria uma cópia nova a cada volta. A `into` altera **a mesma**:

```swift main.swift
let porPlanta = regas.reduce(into: [String: Int]()) { contas, rega in
    contas[rega.planta, default: 0] += rega.ml
}
print(porPlanta["Alecrim"]!, porPlanta["Salsa"]!)
```

```text
450 150
```

## Quanto custa

Cada etapa cria uma lista nova e percorre tudo. Para as cem plantas da horta, não faz diferença. Para cem mil fotos com cinco etapas, faz: são cinco listas temporárias. Duas saídas são um `for` só ou as [coleções preguiçosas](/conceitos/colecoes-preguicosas-em-swift).

> [!sim] Não faça trabalho escondido no map
>
> O `map` é para **transformar**. Se a closure salva no banco ou muda uma variável de fora, use `for`: quem lê `map` não espera efeitos.

> [!atencao] for in com where
>
> `for rega in regas where rega.ml > 200` já filtra sem criar lista nenhuma. É pouco conhecido, e muitas vezes é o texto mais curto e o mais rápido ao mesmo tempo.
