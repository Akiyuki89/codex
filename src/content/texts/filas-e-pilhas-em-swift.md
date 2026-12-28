> [!definicao]
>
> **Pilha** (*stack*): só se mexe no **topo**, e o último a entrar é o primeiro a sair. **Fila** (*queue*): entra-se por um lado e sai-se pelo outro, na **ordem de chegada**.

> [!analogia] Cadeiras e catraca
>
> No salão de festas, as cadeiras de plástico ficam **empilhadas**. Você põe em cima e tira de cima. Ninguém puxa a de baixo. Na **catraca** do metrô é o contrário: quem chegou primeiro passa primeiro. Trocar as regras seria um desastre nos dois lugares. São duas formas de esperar a vez.

```animacao
cadeiras-e-catraca-sw
```

## Pilha: o desfazer

```swift main.swift
var feitas: [String] = []

feitas.append("regou a salsa")
feitas.append("mudou o vaso")
feitas.append("apagou o alecrim")

if let ultima = feitas.popLast() {
    print("Desfeito:", ultima)
}
print("Topo agora:", feitas.last ?? "nada")
```

```text
Desfeito: apagou o alecrim
Topo agora: mudou o vaso
```

Um `Array` faz isso muito bem. Pôr e tirar **no fim** não mexe em mais ninguém. `popLast()` devolve um optional, então pilha vazia não derruba nada. O `removeLast()` derruba.

A navegação entre telas também é uma pilha: abrir empilha, voltar desempilha. Veja [NavigationStack](/conceitos/navigationstack-em-swift).

## Fila: as fotos para enviar

```swift main.swift
var paraEnviar = ["a.jpg", "b.jpg", "c.jpg"]

let primeira = paraEnviar.removeFirst()
print("Enviando", primeira, "- faltam", paraEnviar)
```

```text
Enviando a.jpg - faltam ["b.jpg", "c.jpg"]
```

Funciona, e tem um custo escondido. Tirar o primeiro deixa um buraco, e o `Array` **empurra todos** uma posição para a frente. Com três fotos, nada. Com cem mil, cada retirada move cem mil itens.

Esta é a retirada de todos os itens, um por um, medida em modo release, num computador com Linux (valor do meio de cinco rodadas). A última coluna é a fila com marcador, logo abaixo:

| Itens | `removeFirst` | Fila com marcador |
| --- | --- | --- |
| 50 mil | 0,13 s | menos de 1 ms |
| 100 mil | 0,52 s | menos de 1 ms |
| 200 mil | 2,3 s | menos de 1 ms |

Dobrar o tamanho **quadruplicou** o tempo do `removeFirst`. É a assinatura de um custo que cresce ao quadrado.

## Uma fila que não empurra

A ideia: em vez de tirar o item, **ande com um marcador**. De vez em quando, jogue fora o que já passou.

```swift Fila.swift
struct Fila<Item> {
    private var itens: [Item] = []
    private var inicio = 0

    var tamanho: Int { itens.count - inicio }

    mutating func entrar(_ item: Item) {
        itens.append(item)
    }

    mutating func sair() -> Item? {
        guard inicio < itens.count else { return nil }
        let item = itens[inicio]
        inicio += 1

        if inicio > 64, inicio * 2 > itens.count {
            itens.removeFirst(inicio)
            inicio = 0
        }
        return item
    }
}
```

```swift main.swift
var fila = Fila<String>()
fila.entrar("a.jpg")
fila.entrar("b.jpg")

while let foto = fila.sair() {
    print("Enviando", foto, "- faltam", fila.tamanho)
}
```

```text
Enviando a.jpg - faltam 1
Enviando b.jpg - faltam 0
```

A arrumação acontece só quando **mais da metade** já passou. Assim, cada item é empurrado pouquíssimas vezes na vida. O `<Item>` faz a fila servir para qualquer tipo, assunto de [generics](/conceitos/generics-em-swift).

## Na prática: Deque

Não precisa escrever a sua. O pacote **swift-collections**, mantido pela Apple, tem o `Deque` (*double-ended queue*, fila de duas pontas):

```swift Envios.swift
import DequeModule

var envios: Deque = ["a.jpg", "b.jpg"]
envios.append("c.jpg")
envios.prepend("urgente.jpg")

while let foto = envios.popFirst() {
    print("Enviando", foto)
}
```

O mesmo pacote traz `OrderedSet`, `OrderedDictionary` e `Heap`, para quando a vez depende de **prioridade**. Como acrescentar um pacote ao projeto está em [Swift Package Manager](/conceitos/swift-package-manager).

| Situação | Use |
| --- | --- |
| Desfazer, voltar, histórico | `Array` como pilha |
| Fila de até algumas centenas | `Array` com `removeFirst`, sem culpa |
| Fila grande, ou muito movimento | `Deque` |
| Sempre o mais urgente primeiro | `Heap` |

> [!nao] Não use a fila para trabalho ao mesmo tempo
>
> Duas tarefas mexendo na mesma `Fila` precisam de proteção, porque ela é uma struct comum. Ponha-a dentro de um [actor](/conceitos/actors-em-swift) ou use uma [AsyncStream](/conceitos/asyncstream-em-swift).

> [!atencao] Ler de trás para a frente
>
> Se tudo já está na lista e nada mais chega, não é preciso fila nenhuma: `for foto in lista` já segue a ordem de chegada. E inverter com `reversed()` uma vez, para depois usar `popLast()`, transforma a lista em uma fila barata.
