> [!definicao]
>
> **`@State`** guarda um valor que **pertence à tela**. Quando ele muda, o SwiftUI pede a [descrição](/conceitos/o-que-e-o-swiftui) de novo. **`@Binding`** é uma **ligação** com o valor guardado em outro lugar: quem a recebe pode ler e **escrever**.

> [!analogia] A casa e a cópia da chave
>
> A casa é **uma só** e tem um endereço. Ao vizinho que vai regar as plantas, você entrega uma **cópia da chave**. Ele entra na mesma casa e muda o que está lá dentro. Se você entregasse uma **foto da casa**, ele poderia rabiscar a foto à vontade, e nenhuma planta seria regada.

```animacao
copia-da-chave-sw
```

## O estado da tela

```swift LinhaDaRega.swift
import SwiftUI

struct LinhaDaRega: View {
    @State private var regada = false

    var body: some View {
        Button(regada ? "Regada" : "Regar") {
            regada.toggle()
        }
    }
}
```

Uma [struct](/conceitos/structs-em-swift) não deixaria o `body` alterar um campo comum. O `@State` guarda o valor **fora** dela, em um lugar cuidado pelo SwiftUI. Por isso o valor sobrevive quando a struct é criada de novo.

Escreva sempre `private`. O estado é assunto interno daquela view.

## Dividir com outra view

O cartão tem o valor. A chavinha, em outra view, precisa mudá-lo:

```swift CartaoDaPlanta.swift
struct CartaoDaPlanta: View {
    @State private var precisaDeSol = true

    var body: some View {
        VStack {
            Text(precisaDeSol ? "Deixe na sacada" : "Deixe na sala")
            ChaveDoSol(ligada: $precisaDeSol)
        }
    }
}

struct ChaveDoSol: View {
    @Binding var ligada: Bool

    var body: some View {
        Toggle("Sol pleno", isOn: $ligada)
    }
}
```

O **cifrão** é a diferença entre a foto e a chave:

| Você escreve | O que vai |
| --- | --- |
| `precisaDeSol` | O **valor** de agora, `true` ou `false` |
| `$precisaDeSol` | A **ligação**, que lê e escreve |

Se a view de dentro só mostra o valor, passe o valor, com um `let` comum. A ligação é para quem **muda**.

## O que é uma ligação

Por dentro, a ideia é um par de funções: uma lê, a outra escreve. Dá para fazer uma em Swift comum e ver:

```swift main.swift
struct Ligacao<Valor> {
    let ler: () -> Valor
    let escrever: (Valor) -> Void
}

final class Casa { var regas = 0 }
let casa = Casa()

let chave = Ligacao(ler: { casa.regas }, escrever: { casa.regas = $0 })
var foto = casa.regas

foto += 1
print("mexi na foto:  casa =", casa.regas)

chave.escrever(chave.ler() + 1)
print("usei a chave:  casa =", casa.regas, "| chave lê", chave.ler())
```

```text
mexi na foto:  casa = 0
usei a chave:  casa = 1 | chave lê 1
```

O `Binding` do SwiftUI pode ser criado do mesmo jeito, com `Binding(get:set:)`. Serve para quando o valor guardado e o valor da tela têm formas diferentes. No dia a dia, o cifrão basta.

## Guarde pouco

O defeito mais comum é guardar **duas vezes a mesma informação**. O total é calculado a partir da lista. Se ele também for um `@State`, alguém vai esquecer de atualizá-lo:

```swift main.swift
struct TelaComTotalGuardado {
    var regas = [3, 2]
    var total = 5
    mutating func regar(_ i: Int) { regas[i] += 1 }
}

struct TelaComTotalCalculado {
    var regas = [3, 2]
    var total: Int { regas.reduce(0, +) }
    mutating func regar(_ i: Int) { regas[i] += 1 }
}

var a = TelaComTotalGuardado(), b = TelaComTotalCalculado()
a.regar(0); b.regar(0)
print("guardado: ", a.regas, "total", a.total)
print("calculado:", b.regas, "total", b.total)
```

```text
guardado:  [4, 2] total 5
calculado: [4, 2] total 6
```

Pergunte de cada valor: **dá para calcular a partir de outro?** Se der, é uma [propriedade calculada](/conceitos/propriedades-e-observadores-em-swift), e não um estado.

## Onde colocar o estado

Suba o valor até a view **mais baixa que contém todos** os que precisam dele. Se só um botão usa, fica no botão. Se o botão e o título usam, fica em quem contém os dois.

Quando o valor atravessa cinco telas, passar a chave de mão em mão cansa. Aí entra o [Environment](/conceitos/observable-e-environment-em-swift).

> [!sim] Use constant no preview
>
> Uma view com `@Binding` pede uma ligação para ser mostrada. No [preview](/conceitos/previews-em-swift), `ChaveDoSol(ligada: .constant(true))` resolve. O valor fica fixo: a chavinha aparece, e tocar nela não muda nada.

> [!nao] Não copie o parâmetro para um State
>
> `init(nome: String) { _texto = State(initialValue: nome) }` usa o `nome` só na **primeira vez**. Se quem está fora mandar outro nome depois, a tela continua com o antigo. Receba um `let`, para mostrar, ou um `@Binding`, para mudar.

> [!atencao] O State mudou por dentro no Xcode 27
>
> Até o Xcode 26, `@State` era um [property wrapper](/conceitos/property-wrappers-em-swift). No 27, é uma [macro](/conceitos/macros-em-swift). O uso é igual. A vantagem aparece com [classes](/conceitos/classes-em-swift): o objeto inicial é criado só na primeira vez, e antes era criado, e jogado fora, a cada nova struct.
