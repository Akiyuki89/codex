> [!definicao]
>
> Um **subscript** é o que responde quando alguém usa **colchetes** em um valor: `lista[0]`, `intervalo["Salsa"]`. Você pode escrever o do **seu** tipo.

> [!analogia] A poltrona numerada
>
> No cinema, você não pede “por favor, me leve ao lugar que fica na sexta fileira, contando da frente…”. Você diz **F12**. O endereço curto basta, porque o cinema combinou o que a letra e o número querem dizer. O subscript é esse combinado: você decide o que `[F, 12]` significa no seu tipo.

```animacao
poltrona-numerada-sw
```

## O primeiro

As plantas da horta ficam numa prateleira com andares e posições:

```swift Prateleira.swift
struct Prateleira {
    let andares: Int
    let posicoes: Int
    private var vasos: [String?]

    init(andares: Int, posicoes: Int) {
        self.andares = andares
        self.posicoes = posicoes
        vasos = Array(repeating: nil, count: andares * posicoes)
    }

    subscript(andar: Int, posicao: Int) -> String? {
        get { vasos[andar * posicoes + posicao] }
        set { vasos[andar * posicoes + posicao] = newValue }
    }
}
```

```swift main.swift
var sala = Prateleira(andares: 3, posicoes: 4)

sala[1, 2] = "Alecrim"
print(sala[1, 2] ?? "vazio", sala[0, 0] ?? "vazio")
```

```text
Alecrim vazio
```

Escreve-se como uma [propriedade calculada](/conceitos/propriedades-e-observadores-em-swift), só que com parâmetros. Por dentro, há uma lista reta de doze lugares. Quem usa não precisa saber: vê andar e posição.

Sem o `set`, ele fica só de leitura.

## Um acesso que não derruba

Pedir a posição 10 de uma lista com 2 itens [fecha o aplicativo](/conceitos/ler-as-mensagens-do-compilador-em-swift). Muitos projetos acrescentam esta versão, que devolve um optional:

```swift main.swift
extension Collection {
    subscript(seguro posicao: Index) -> Element? {
        indices.contains(posicao) ? self[posicao] : nil
    }
}

let horta = ["Salsa", "Alecrim"]
print(horta[seguro: 0] ?? "nada")
print(horta[seguro: 10] ?? "nada")
```

```text
Salsa
nada
```

Em subscripts, o rótulo **não aparece** na chamada, a não ser que você o escreva duas vezes ou dê dois nomes, como `seguro posicao`. Aqui o rótulo faz falta: ele mostra a quem lê que este colchete é o cuidadoso.

## Vários no mesmo tipo

```swift main.swift
struct Horta {
    private var plantas: [String: Int] = ["Salsa": 15, "Alecrim": 40]

    subscript(nome: String) -> Int? { plantas[nome] }

    subscript(altura faixa: ClosedRange<Int>) -> [String] {
        plantas.filter { faixa.contains($0.value) }.map(\.key).sorted()
    }
}

let horta = Horta()
print(horta["Salsa"] ?? 0)
print(horta[altura: 10...50])
```

```text
15
["Alecrim", "Salsa"]
```

O compilador escolhe pelo tipo e pelo rótulo do que está entre os colchetes.

## Subscript, método ou propriedade

| Você está fazendo | Use |
| --- | --- |
| Achar **um** pedaço por posição ou chave | Subscript |
| Uma busca com regra ou com custo | Método: `horta.plantas(entre: 10, e: 50)` |
| Algo que pode falhar com motivo | Método com `throws` |
| Um dado sem parâmetro | Propriedade |

Por essa tabela, o segundo exemplo da `Horta` ficaria melhor como **método**. Ele percorre tudo e devolve vários. Está ali para mostrar que é possível, e não como modelo.

> [!sim] Só quando for óbvio
>
> Quem lê `prateleira[1, 2]` entende. Quem lê `planta[3]` pergunta “três o quê?”. Se o colchete precisa de explicação, escreva um método com nome.

> [!nao] Não use o seguro em toda parte
>
> Se a posição **deveria** existir e não existe, há um defeito. Devolver `nil` em silêncio o esconde. Use para posição que vem de fora, como a de uma notificação antiga que aponta para uma planta apagada.

> [!atencao] Subscript com key path no parâmetro
>
> Um tipo marcado com `@dynamicMemberLookup` recebe os nomes depois do ponto como um subscript. É assim que, no SwiftUI, `$planta.nome` chega ao campo certo. Você quase nunca escreve um, e agora sabe de onde vem a mágica. A peça que ele usa é o [key path](/conceitos/key-paths-em-swift).
