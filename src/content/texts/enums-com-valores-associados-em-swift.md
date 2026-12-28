> [!definicao]
>
> Um **enum** (de enumeração) é um tipo com uma **lista fechada de possibilidades**. O valor é sempre **uma** delas. Cada possibilidade, um **caso**, pode trazer **dados próprios**, os **valores associados**.

> [!analogia] O formulário que muda
>
> Num formulário bem feito, você marca “vou de carro” e aparece um campo: **placa**. Marca “vou de ônibus”, e aparece outro: **linha**. Ninguém pede a placa a quem vai de ônibus. Cada resposta abre **só os campos dela**. O enum com valores associados é esse formulário.

```animacao
formulario-que-muda-sw
```

## A lista simples

```swift main.swift
enum Luz: CaseIterable {
    case sol, meiaSombra, sombra
}

let daVaranda = Luz.meiaSombra
let daSala: Luz = .sombra

print(daVaranda, daSala == .sombra)
print(Luz.allCases.count)
```

```text
meiaSombra true
3
```

Compare com guardar um texto, `"meia sombra"`. O texto aceita `"meia-sombra"`, `"Meia sombra"` e `"banana"`. O enum só aceita três valores, e o Xcode completa os nomes. `CaseIterable` cria a lista `allCases`, ótima para montar um seletor na tela.

## Cada caso com a sua bagagem

O diário do Minha Horta registra coisas diferentes. A rega tem quantidade. A foto tem arquivo. A poda não tem nada:

```swift Evento.swift
enum Evento {
    case rega(ml: Int)
    case foto(arquivo: String, legenda: String?)
    case poda
}
```

```swift main.swift
let diario: [Evento] = [
    .rega(ml: 200),
    .foto(arquivo: "a.jpg", legenda: "Brotou!"),
    .poda,
]

for evento in diario {
    switch evento {
    case .rega(let ml):
        print("Água: \(ml) ml")
    case .foto(let arquivo, let legenda):
        print("Foto \(arquivo): \(legenda ?? "sem legenda")")
    case .poda:
        print("Poda")
    }
}
```

```text
Água: 200 ml
Foto a.jpg: Brotou!
Poda
```

Uma lista só, com itens de formatos diferentes, e nenhum campo sobrando. Para pegar os dados, é preciso **abrir o caso**, com `switch` ou `if case`. Não existe `evento.ml`, porque nem todo evento tem ml. As formas de abrir estão em [casamento de padrões](/conceitos/casamento-de-padroes-em-swift).

## Enums também sabem fazer

```swift main.swift
extension Evento {
    var icone: String {
        switch self {
        case .rega: "drop"
        case .foto: "camera"
        case .poda: "scissors"
        }
    }
}

print(Evento.poda.icone, Evento.rega(ml: 50).icone)
```

```text
scissors drop
```

A tela só pergunta `evento.icone`. No dia em que nascer o caso `.adubo`, o compilador aponta este `switch` e todos os outros.

## O estado da tela

É o uso que mais muda a vida. Uma tela que busca dados está **carregando**, **pronta** ou **com erro**:

```swift main.swift
enum Estado {
    case carregando
    case pronto([String])
    case falhou(motivo: String)
}

func desenhar(_ estado: Estado) -> String {
    switch estado {
    case .carregando: "(rodinha girando)"
    case .pronto(let plantas) where plantas.isEmpty: "Nenhuma planta ainda"
    case .pronto(let plantas): plantas.joined(separator: ", ")
    case .falhou(let motivo): "Algo deu errado: \(motivo)"
    }
}

print(desenhar(.carregando))
print(desenhar(.pronto([])))
print(desenhar(.pronto(["Salsa", "Alecrim"])))
print(desenhar(.falhou(motivo: "sem internet")))
```

```text
(rodinha girando)
Nenhuma planta ainda
Salsa, Alecrim
Algo deu errado: sem internet
```

Com três variáveis soltas, `carregando`, `plantas` e `erro`, a tela poderia mostrar a rodinha **e** o erro ao mesmo tempo. Aqui, isso não existe para ser escrito.

## rawValue: um código por caso

```swift main.swift
enum Porte: String {
    case pequeno = "P", medio = "M", grande = "G"
}

print(Porte.medio.rawValue)
print(Porte(rawValue: "G") as Any, Porte(rawValue: "X") as Any)
```

```text
M
Optional(main.Porte.grande) nil
```

| | Valor associado | `rawValue` |
| --- | --- | --- |
| Muda de uma instância para outra? | Sim: 200 ml, 350 ml | Não: `.medio` é sempre `"M"` |
| Serve para | Carregar dados | Converter de e para arquivo ou servidor |
| Ler | Abrir o caso | `porte.rawValue` |

> [!sim] Use quando a frase tem “ou”
>
> A planta está viva **ou** foi doada **ou** morreu. O pagamento é por cartão **ou** por pix. Se tem “e”, é struct: nome **e** altura.

> [!nao] Não use para uma lista que cresce
>
> As plantas que a pessoa cadastra não são casos de um enum. Enum é para o que **você**, ao programar, já conhece por inteiro.

> [!atencao] Um caso dentro dele mesmo
>
> Um caso pode guardar uma **lista** do próprio enum, como uma pasta com itens: `case pasta([Item])`. Já guardar um deles direto, `case ramo(Galho, Galho)`, dá o erro `recursive enum 'Galho' is not marked 'indirect'`, porque o tamanho do tipo não teria fim. A palavra `indirect`, antes de `enum`, faz o Swift guardar o valor de dentro em outro lugar da memória.
