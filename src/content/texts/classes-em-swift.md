> [!definicao]
>
> Uma **classe** também junta propriedades e métodos, como a [struct](/conceitos/structs-em-swift). A diferença é o que acontece ao **passar adiante**. A variável guarda uma **referência**, o endereço do objeto. Quem recebe, recebe o endereço, e o objeto continua **um só**.

> [!analogia] Os controles da mesma TV
>
> Na sala há uma TV e três controles remotos. Cada pessoa tem o seu. Se alguém muda o canal, **todos veem o canal novo**, porque a TV é uma só. Dar um controle a um amigo não cria outra TV. A classe é a TV. As variáveis são os controles.

```animacao
controles-da-mesma-tv-sw
```

## Um objeto, dois nomes

```swift main.swift
class Regador {
    var ml = 1000

    func usar(_ quantidade: Int) {
        ml -= quantidade
    }
}

let daSala = Regador()
let daVaranda = daSala

daVaranda.usar(300)
print(daSala.ml, daVaranda.ml)
```

```text
700 700
```

Há **um** regador. Usar por um nome aparece no outro. Com uma struct, `daSala` ainda teria 1000.

Dois detalhes:

- `usar` muda o objeto e não leva `mutating`. Em classes, essa marca não existe.
- As duas variáveis são `let`, e o objeto mudou. O `let` impede trocar **de TV**, e não mudar o canal.

## Escrever uma classe

O construtor com todos os campos **não** vem de graça:

```swift main.swift
class Regador {
    var ml: Int
    let cor: String
}
```

```text
main.swift:1:7: error: class 'Regador' has no initializers
1 | class Regador {
  |       `- error: class 'Regador' has no initializers
2 |     var ml: Int
  |         `- note: stored property 'ml' without initial value prevents synthesized initializers
3 |     let cor: String
  |         `- note: stored property 'cor' without initial value prevents synthesized initializers
4 | }
5 |
```

Escreva o [`init`](/conceitos/construtores-e-inicializacao-em-swift), ou dê um valor a cada campo, como no primeiro exemplo.

## O mesmo ou igual?

```swift main.swift
final class Regador: Equatable {
    let cor: String
    init(cor: String) { self.cor = cor }

    static func == (a: Regador, b: Regador) -> Bool { a.cor == b.cor }
}

let meu = Regador(cor: "azul")
let emprestado = meu
let seu = Regador(cor: "azul")

print(meu == seu, meu === seu)
print(meu === emprestado)
```

```text
true false
true
```

- `==` pergunta se o **conteúdo** é igual. Você decide o que isso quer dizer.
- `===` pergunta se é **o mesmo objeto**. Vem pronto, e só existe para classes.

Dois livros iguais na livraria: `==` diz sim, `===` diz não.

## O fim do objeto

Quando a última variável que apontava para o objeto some, o Swift o apaga da memória e chama o **`deinit`**:

```swift main.swift
final class Sensor {
    let nome: String
    init(nome: String) { self.nome = nome; print("ligou", nome) }
    deinit { print("desligou", nome) }
}

func medir() {
    let sensor = Sensor(nome: "da varanda")
    print("medindo com", sensor.nome)
}

medir()
print("fim")
```

```text
ligou da varanda
medindo com da varanda
desligou da varanda
fim
```

Você nunca chama o `deinit`. Ele serve para soltar o que o objeto segurava, como uma conexão. Quem conta os usos é a [contagem automática de referências](/conceitos/contagem-automatica-de-referencias-arc-em-swift). Se o `deinit` nunca aparece, algo ainda [prende o objeto](/conceitos/weak-unowned-e-ciclos-de-referencia-em-swift).

## Onde ela aparece

| Lugar | Por que é classe |
| --- | --- |
| Estado dividido entre telas, com [`@Observable`](/conceitos/observable-e-environment-em-swift) | Todas precisam ver o mesmo |
| Conexão, arquivo aberto, cache | Existe um só, com começo e fim |
| Telas do UIKit | Herdam de `UIViewController` |
| Dados do SwiftData | A biblioteca acompanha cada objeto |

> [!sim] Escreva final
>
> `final class` diz que ninguém vai herdar dela. É o caso de quase todas. O código fica mais simples de entender, e o compilador pode [chamar os métodos direto](/conceitos/despacho-estatico-e-dinamico-em-swift).

> [!nao] Não use classe só para poder mudar
>
> “A struct não me deixou alterar” costuma se resolver com `var` ou [`mutating`](/conceitos/metodos-que-modificam-em-swift). Virar classe por isso traz um problema maior: qualquer parte do aplicativo passa a poder mudar o objeto sem avisar.

> [!atencao] Classe e tarefas ao mesmo tempo
>
> Se duas tarefas mexem no mesmo objeto, o resultado depende de quem chega primeiro. No modo Swift 6, o compilador recusa boa parte desses casos. A saída é um [actor](/conceitos/actors-em-swift) ou prender a classe à tela com [`@MainActor`](/conceitos/mainactor-em-swift).
