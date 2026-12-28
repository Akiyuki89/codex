> [!definicao]
>
> São os **controles de escolha** do SwiftUI. **`Toggle`** liga e desliga. **`Picker`** escolhe **uma** opção de uma lista. **`Stepper`** soma e subtrai. **`Slider`** desliza por uma faixa. **`DatePicker`** escolhe data e hora. Cada um lê e escreve em um valor seu.

> [!analogia] O painel do fogão
>
> A luz do forno só tem **dois jeitos**: acesa ou apagada. O seletor tem **posições marcadas**: assar, dourar, grelhar, e nunca duas ao mesmo tempo. O botão da chama **desliza** do mínimo ao máximo. E o relógio aceita uma hora, com botões de mais e de menos. Ninguém põe um botão giratório para acender a luz.

```animacao
painel-do-fogao-sw
```

## Uma ficha com todos

```swift FichaDeCuidados.swift
enum Luz: String, CaseIterable, Identifiable {
    case sombra, meiaSombra, sol
    var id: Self { self }
    var titulo: LocalizedStringKey {
        switch self {
        case .sombra: "Sombra"
        case .meiaSombra: "Meia-sombra"
        case .sol: "Sol pleno"
        }
    }
}

struct FichaDeCuidados: View {
    @State private var lembrar = true
    @State private var luz = Luz.sol
    @State private var dias = 3
    @State private var umidade = 40.0
    @State private var plantio = Date.now

    var body: some View {
        Form {
            Toggle("Lembrar da rega", isOn: $lembrar)
            Picker("Luz", selection: $luz) {
                ForEach(Luz.allCases) { opcao in
                    Text(opcao.titulo).tag(opcao)
                }
            }
            Stepper("Regar a cada \(dias) dias", value: $dias, in: 1...30)
                .disabled(!lembrar)
            Slider(value: $umidade, in: 0...100, step: 5) {
                Text("Umidade mínima")
            }
            DatePicker("Plantada em", selection: $plantio,
                       in: ...Date.now, displayedComponents: .date)
        }
    }
}
```

O [`$`](/conceitos/state-e-binding-em-swift) entrega o caminho de ida e volta. O controle lê o valor para se desenhar e escreve quando a pessoa mexe.

Um [enum](/conceitos/enums-com-valores-associados-em-swift) casa bem com o `Picker`: as opções são fixas, e o compilador não deixa inventar uma quarta.

## O Picker que não marca nada

A lista abre, você toca, e nada fica escolhido. O motivo quase sempre é o **tipo**:

```swift Canteiros.swift
@State private var escolhido: Canteiro.ID?

Picker("Canteiro", selection: $escolhido) {
    Text("Nenhum").tag(nil as Canteiro.ID?)
    ForEach(canteiros) { canteiro in
        Text(canteiro.nome).tag(canteiro.id)
    }
}
```

A `tag` é a etiqueta que o `Picker` compara com o valor escolhido. Aqui os dois são `ID`. Se você escrevesse `.tag(canteiro.nome)`, o código **compilaria**, e nenhuma linha jamais seria igual ao valor. Dá para ver a armadilha sem tela nenhuma:

```swift main.swift
let escolhido: AnyHashable = 7

for etiqueta in [7, "7", "Horta da frente"] as [AnyHashable] {
    print(etiqueta, type(of: etiqueta.base), etiqueta == escolhido)
}
```

```text
7 Int true
7 String false
Horta da frente String false
```

O texto `"7"` e o número `7` são etiquetas diferentes.

Em tutoriais, você vai ler que um valor opcional exige `.tag(canteiro.id as Canteiro.ID?)`. Hoje a `tag` já escreve as duas versões, com e sem optional. Só o caso “Nenhum” precisa dizer o tipo.

## A cara do Picker

O mesmo código muda de aparência com `.pickerStyle`:

| Estilo | Aparência | Bom para |
| --- | --- | --- |
| `.menu` | Um menu que se abre | De 3 a 10 opções |
| `.segmented` | Botões lado a lado | De 2 a 4, com nomes curtos |
| `.inline` | Todas à vista, na lista | Quando comparar ajuda |
| `.navigationLink` | Outra tela, iOS 16 | Muitas opções |
| `.wheel` | A roda que gira | Horas e números |

## Datas com limites

O parâmetro `in:` aceita um [intervalo](/conceitos/repeticoes-e-intervalos-em-swift): `...Date.now` só deixa o passado, e `Date.now...` só o futuro. Assim, ninguém planta amanhã.

`displayedComponents` escolhe data, hora ou as duas. O `DatePicker` entrega sempre um `Date` **completo**, com hora, mesmo quando só mostra o dia. Para guardar só o dia, tire a hora com o calendário da pessoa:

```swift main.swift
import Foundation

var calendario = Calendar(identifier: .gregorian)
calendario.timeZone = TimeZone(identifier: "America/Sao_Paulo")!

let manha = calendario.date(from: DateComponents(year: 2026, month: 9, day: 22, hour: 7))!
let noite = calendario.date(from: DateComponents(year: 2026, month: 9, day: 22, hour: 22))!

print("iguais?", manha == noite)
print("mesmo dia?", calendario.isDate(manha, inSameDayAs: noite))
print(calendario.startOfDay(for: manha) == calendario.startOfDay(for: noite))
```

```text
iguais? false
mesmo dia? true
true
```

Para marcar vários dias soltos, há o `MultiDatePicker`, do iOS 16.

> [!sim] Escolha pelo tipo da pergunta
>
> Sim ou não: `Toggle`. Uma de poucas: `Picker`. Número pequeno e exato: `Stepper`. Número aproximado: `Slider`. Número grande e exato: [campo de texto](/conceitos/campos-de-texto-e-teclado-em-swift).

> [!nao] Não use Toggle para uma ação
>
> “Enviar relatório” não é uma chave. O `Toggle` descreve um **estado que fica**. Para algo que acontece uma vez, é `Button`.

> [!atencao] O Slider fala o tempo todo
>
> Ele escreve no estado a **cada movimento** do dedo. Se cada mudança grava no banco, são dezenas de gravações por segundo. Use o parâmetro `onEditingChanged`, que avisa quando a pessoa **solta**, e grave só aí.
