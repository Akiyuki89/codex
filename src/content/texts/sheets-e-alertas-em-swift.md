> [!definicao]
>
> Uma **sheet** (folha) é uma tela que **sobe por cima** da atual, para uma tarefa curta. Um **alerta** é uma caixa pequena no centro, que **interrompe** até a pessoa responder. Nenhuma das duas é um passo adiante: ao fechar, volta-se **ao mesmo lugar**.

> [!analogia] A mesinha do avião
>
> A mesinha se **abre na sua frente**, você come ou escreve um cartão, e ela **se fecha**. Você não saiu da poltrona. Ninguém janta com três mesinhas abertas, uma sobre a outra. Já o aviso de **apertar os cintos** acende e apita para todos: ele interrompe, e por isso só toca quando importa.

```animacao
mesinha-do-aviao-sw
```

## Uma folha

```swift NovaPlanta.swift
import SwiftUI

struct TelaDaHorta: View {
    @State private var criando = false

    var body: some View {
        ListaDePlantas()
            .toolbar {
                Button("Nova planta", systemImage: "plus") { criando = true }
            }
            .sheet(isPresented: $criando) {
                FormularioDaPlanta()
                    .presentationDetents([.medium, .large])
                    .presentationDragIndicator(.visible)
            }
    }
}
```

`criando` virou `true`, a folha sobe. A pessoa a puxa para baixo, e o SwiftUI põe `false` de volta. O estado e a tela **sempre concordam**.

**`presentationDetents`** (iOS 16) diz em que alturas a folha para: `.medium`, perto da metade, e `.large`, inteira. Há também `.height(200)` e `.fraction(0.3)`.

De dentro da folha, fecha-se com a ação do ambiente:

```swift Fechar.swift
struct FormularioDaPlanta: View {
    @Environment(\.dismiss) private var fechar

    var body: some View {
        Button("Cancelar") { fechar() }
    }
}
```

## Quando a folha mostra um item

Para editar **esta** planta, use a forma com `item`. A folha abre quando o valor existe e fecha quando vira `nil`:

```swift Editar.swift
@State private var editando: Planta?

ListaDePlantas(aoTocar: { editando = $0 })
    .sheet(item: $editando) { planta in
        EditarPlanta(planta: planta)
    }
```

Com três folhas possíveis, muita gente cria três `Bool`. Faça a conta do que isso permite:

```swift main.swift
import Foundation

var combinacoes = 0, validas = 0
for criando in [false, true] {
    for editando in [false, true] {
        for filtrando in [false, true] {
            combinacoes += 1
            if [criando, editando, filtrando].count(where: { $0 }) <= 1 { validas += 1 }
        }
    }
}
print("três Bool:", combinacoes, "estados,", validas, "fazem sentido")

enum Folha: Identifiable, Hashable {
    case nova, editar(Int), filtros
    var id: Self { self }
}
var folha: Folha? = .editar(7)
folha = .filtros
print("um enum opcional:", folha.map { "\($0)" } ?? "nenhuma")
```

```text
três Bool: 8 estados, 4 fazem sentido
um enum opcional: filtros
```

Com o enum opcional, duas folhas ao mesmo tempo **não existem**. Um só `.sheet(item: $folha)` com um `switch` dentro cuida de todas. A Apple também pede uma folha de cada vez.

## Alertas

```swift Alerta.swift
@State private var semRede = false

ListaDePlantas()
    .alert("Não foi possível enviar as fotos", isPresented: $semRede) {
        Button("Tentar de novo") { enviar() }
        Button("Agora não", role: .cancel) { }
    } message: {
        Text("Elas continuam guardadas no aparelho.")
    }
```

O título diz **o que aconteceu**. Os botões dizem **o que fazem**: “Tentar de novo”, e não “OK”. Se o alerta não tem nada a oferecer além de “OK”, um texto na própria tela costuma bastar.

Com o Xcode 27, também há a forma com valor opcional: `.alert("Falha no envio", item: $falha) { falha in … }`. Ela funciona desde o iOS 15.

## Perguntar antes de apagar

```swift Apagar.swift
Button("Apagar horta", role: .destructive) { perguntando = true }
    .confirmationDialog("Apagar a horta e as 48 fotos?",
                        isPresented: $perguntando,
                        titleVisibility: .visible) {
        Button("Apagar tudo", role: .destructive) { apagar() }
    }
```

O botão de cancelar vem de brinde. Mas quando perguntar? Quem confirma vinte vezes por dia **para de ler**. A orientação da Apple é não alertar em ações comuns que dão para desfazer. A regra cabe em uma função:

```swift main.swift
func precisaPerguntar(apaga: Bool, daParaDesfazer: Bool, comum: Bool) -> Bool {
    apaga && !daParaDesfazer && !comum
}

print("arquivar planta:", precisaPerguntar(apaga: false, daParaDesfazer: true, comum: true))
print("apagar uma nota: ", precisaPerguntar(apaga: true, daParaDesfazer: true, comum: true))
print("apagar a horta:  ", precisaPerguntar(apaga: true, daParaDesfazer: false, comum: false))
```

```text
arquivar planta: false
apagar uma nota:  false
apagar a horta:   true
```

## Qual delas

| Você quer | Use |
| --- | --- |
| Ir mais fundo no conteúdo | [`NavigationStack`](/conceitos/navigationstack-em-swift) |
| Uma tarefa curta, com começo e fim | `.sheet` |
| Ocupar tudo, como câmera ou vídeo | `.fullScreenCover` |
| Confirmar o que a pessoa pediu | `.confirmationDialog` |
| Contar algo urgente | `.alert` |

`fullScreenCover` **não fecha** com o dedo. Ponha um botão de fechar.

> [!sim] Dê uma pilha à folha
>
> A barra com **Cancelar** e **Salvar** só aparece se o conteúdo da folha estiver em uma `NavigationStack` própria. É uma pilha nova, e aqui isso é certo, porque a folha é um lugar à parte.

> [!nao] Não abra uma folha sobre outra
>
> A pessoa fecha a de cima e não sabe mais onde está. Feche a primeira e abra a segunda, ou navegue **dentro** da folha com uma pilha.

> [!atencao] Trocar uma folha pela outra
>
> Fechar uma e abrir outra na mesma linha, com dois `Bool`, pode não abrir nada, porque a primeira ainda está descendo. Com o enum e `item`, é uma troca de valor. Se precisar esperar o fim, há o `onDismiss`.
