> [!definicao]
>
> **Identidade** é a resposta à pergunta “esta é a **mesma** view de antes?”. Se for, o SwiftUI mantém o estado e anima a mudança. Se não for, ele joga a antiga fora e começa outra. A identidade vem do **lugar no código** ou de um **`id`** que você dá.

> [!analogia] A pulseira da maternidade
>
> No berçário, ninguém reconhece o bebê pelo **berço** em que está. Berço muda: um vai para o banho, outro vai para o quarto. Cada um tem uma **pulseira** com o seu número, e a mamadeira certa segue a pulseira. Se as enfermeiras se guiassem pela posição, bastaria mover um berço para todas as mamadeiras irem para o bebê errado.

```animacao
pulseira-da-maternidade-sw
```

## Posição ou pulseira

O modelo abaixo guarda uma anotação por linha, como faz o [`@State`](/conceitos/state-e-binding-em-swift). Primeiro a chave é a posição, depois é o número da planta. Aí a primeira planta sai da lista:

```swift main.swift
struct Planta { let id: Int; let nome: String }

var plantas = [Planta(id: 7, nome: "Salsa"),
               Planta(id: 8, nome: "Alecrim"),
               Planta(id: 9, nome: "Tomate")]

let porPosicao = [1: "regar à noite"]
let porId = [8: "regar à noite"]

func mostrar(_ titulo: String, _ plantas: [Planta]) {
    print(titulo)
    for (i, p) in plantas.enumerated() {
        print("  \(p.nome): posição diz [\(porPosicao[i] ?? "-")], id diz [\(porId[p.id] ?? "-")]")
    }
}

mostrar("antes", plantas)
plantas.removeFirst()
mostrar("depois de tirar a salsa", plantas)
```

```text
antes
  Salsa: posição diz [-], id diz [-]
  Alecrim: posição diz [regar à noite], id diz [regar à noite]
  Tomate: posição diz [-], id diz [-]
depois de tirar a salsa
  Alecrim: posição diz [-], id diz [regar à noite]
  Tomate: posição diz [regar à noite], id diz [-]
```

Pela posição, a anotação do alecrim **pulou para o tomate**. Em uma tela, é o texto meio digitado, a chave ligada ou a foto carregada que aparece na linha errada.

## Em listas

```swift ListaDePlantas.swift
import SwiftUI

struct Planta: Identifiable {
    let id: UUID
    var nome: String
}

struct ListaDePlantas: View {
    let plantas: [Planta]

    var body: some View {
        List {
            ForEach(plantas) { planta in
                LinhaDaPlanta(planta: planta)
            }
        }
    }
}
```

[`Identifiable`](/conceitos/protocolos-em-swift) pede um `id`. Ele deve ser **único** na lista e **o mesmo** enquanto a planta existir. O número do banco de dados serve bem.

| O `id` é | O que acontece |
| --- | --- |
| Do próprio dado, fixo | Certo |
| A posição, `plantas.indices` | O estado fica no lugar, e o dado anda |
| O próprio texto, `\.self` | Duas “Salsa” viram a mesma; renomear cria outra |
| `UUID()` calculado a cada leitura | Toda passada cria linhas novas, e o estado some |

O último é traiçoeiro. `var id: UUID { UUID() }` compila e dá um número novo **a cada vez** que alguém pergunta:

```swift main.swift
import Foundation

struct Errada: Identifiable { var id: UUID { UUID() } }
struct Certa: Identifiable { let id = UUID() }

let a = Errada(), b = Certa()
print("errada é ela mesma?", a.id == a.id)
print("certa é ela mesma? ", b.id == b.id)
```

```text
errada é ela mesma? false
certa é ela mesma?  true
```

## Fora de listas, vale o lugar

Sem `id`, quem identifica é a **posição no código**. Um `if` com dois lados são dois lugares:

```swift DoisLados.swift
struct Aviso: View {
    let urgente: Bool

    var body: some View {
        if urgente {
            CampoDeNota().background(.red)
        } else {
            CampoDeNota()
        }
    }
}
```

Quando `urgente` muda, sai um `CampoDeNota` e entra **outro**, com o texto em branco. Se a ideia era só trocar a cor, mantenha uma view e mude o valor:

```swift UmLugar.swift
struct Aviso: View {
    let urgente: Bool

    var body: some View {
        CampoDeNota()
            .background(urgente ? .red : .clear)
    }
}
```

Agora é a mesma view, com o mesmo estado, e a cor pode ser [animada](/conceitos/animacoes-e-transicoes-em-swift).

## Recomeçar de propósito

O modificador `.id(valor)` põe a pulseira à mão. Quando o valor muda, para o SwiftUI é **outra** view:

```swift Recomecar.swift
FormularioDaPlanta(planta: escolhida)
    .id(escolhida.id)
```

Ao escolher outra planta, o formulário começa limpo. É um uso legítimo. O preço é refazer tudo ali dentro, então aplique no menor pedaço possível.

> [!sim] Dê o id na criação do dado
>
> Uma planta nova ganha `UUID()` **quando nasce**, guardado em um `let`. Se ela vem do servidor, use o número do servidor. A tela nunca deve inventar a identidade.

> [!nao] Não use AnyView para resolver erro de tipo
>
> `AnyView` esconde do SwiftUI **o tipo** da view, uma das pistas que ele usa para reconhecê-la. O [`some View`](/conceitos/some-e-any-em-swift), com `@ViewBuilder` quando há mais de um caminho, resolve sem esconder.

> [!atencao] O id que muda sem querer
>
> `.id(Date())` ou `.id(UUID())` cria uma view nova a cada passada. A tela pisca, o teclado fecha enquanto se digita, e as imagens baixam de novo. Se um campo perde o foco sozinho, procure por isso primeiro.
