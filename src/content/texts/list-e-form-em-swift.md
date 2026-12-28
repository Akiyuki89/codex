> [!definicao]
>
> **`List`** mostra uma coluna de linhas que rola, com separadores e gestos prontos. **`Form`** é parecido, feito para **controles**: campos, chaves e escolhas, com a aparência da tela de Ajustes.

> [!analogia] A recepção do hotel
>
> Atrás do balcão há um **quadro** com uma linha por quarto: número, hóspede, chave. O recepcionista corre o olho, tira uma plaquinha, põe outra. É a `List`. No balcão há uma **ficha** para preencher: nome, documento, café incluído. É o `Form`. O quadro **mostra muitos iguais**. A ficha **pergunta coisas diferentes** sobre um só.

```animacao
recepcao-do-hotel-sw
```

## Uma lista de verdade

```swift TelaDaHorta.swift
struct TelaDaHorta: View {
    @State private var plantas: [Planta] = []
    let servico: Servico

    var body: some View {
        List {
            Section("Com sede") {
                ForEach(plantas.filter(\.temSede)) { planta in
                    LinhaDaPlanta(planta: planta)
                        .swipeActions(edge: .leading) {
                            Button("Regar", systemImage: "drop.fill") { regar(planta) }
                                .tint(.blue)
                        }
                }
            }
            Section("Em dia") {
                ForEach(plantas.filter { !$0.temSede }) { LinhaDaPlanta(planta: $0) }
            }
        }
        .refreshable { plantas = await servico.buscarPlantas() }
    }
}
```

- **`ForEach`** repete a linha para cada item. Ele não é um laço comum: é uma view que cria outras.
- **`swipeActions`** (iOS 15) mostra botões ao arrastar a linha.
- **`refreshable`** (iOS 15) atualiza ao puxar a lista para baixo. A rodinha gira enquanto o `await` não termina.

## Cada linha tem uma identidade

O SwiftUI precisa saber **quem é quem** entre uma versão da lista e a próxima. Por isso, os itens seguem o protocolo `Identifiable`, com um `id`:

```swift main.swift
import Foundation

struct Planta: Identifiable {
    let id: UUID
    var nome: String
    var diasSemRega: Int
    var temSede: Bool { diasSemRega > 3 }
}

var plantas = [("Salsa", 1), ("Menta", 5), ("Alecrim", 9)].map {
    Planta(id: UUID(), nome: $0.0, diasSemRega: $0.1)
}
let menta = plantas[1].id
plantas[1].nome = "Hortelã"
print("ainda é a mesma?", plantas[1].id == menta)

let (sede, emDia) = (plantas.filter(\.temSede), plantas.filter { !$0.temSede })
print(sede.map(\.nome), emDia.map(\.nome))
```

```text
ainda é a mesma? true
["Hortelã", "Alecrim"] ["Salsa"]
```

O nome mudou, e o `id` ficou. É isso que se quer. Dois erros comuns: usar o **nome** como id, que muda ou se repete, e criar o `UUID` **a cada leitura** (`var id: UUID { UUID() }`), que faz todas as linhas parecerem novas o tempo todo.

## Apagar e reordenar

```swift Edicao.swift
List {
    ForEach(plantas) { planta in
        LinhaDaPlanta(planta: planta)
    }
    .onDelete { plantas.remove(atOffsets: $0) }
    .onMove { plantas.move(fromOffsets: $0, toOffset: $1) }
}
.toolbar { EditButton() }
```

O detalhe que confunde: `onDelete` e `onMove` são do **`ForEach`**, e não da `List`. E as posições (`$0`) são as da lista **mostrada**. Se você filtrou ou ordenou antes, a posição 2 da tela não é a 2 do seu array. Nesse caso, apague pelo `id`.

No iOS 27, `swipeActions` e o arrastar para reordenar, com `reorderable()` e `reorderContainer`, passaram a funcionar também fora da `List`, em pilhas e grades.

## O formulário

```swift Ajustes.swift
struct AjustesDaPlanta: View {
    @State private var nome = ""
    @State private var avisar = true
    @State private var intervalo = 3

    var body: some View {
        Form {
            Section("Planta") {
                TextField("Nome", text: $nome)
                Stepper("A cada \(intervalo) dias", value: $intervalo, in: 1...30)
            }
            Section {
                Toggle("Lembrar da rega", isOn: $avisar)
            } footer: {
                Text("O aviso chega às 8h.")
            }
            LabeledContent("Regas feitas", value: "12")
        }
    }
}
```

O mesmo `Toggle` que fora dali é só uma chave ganha, no `Form`, a linha inteira, com o nome à esquerda. `LabeledContent` mostra um par de nome e valor que não se edita.

## List, Form ou outra coisa?

| Você quer | Use |
| --- | --- |
| Muitos itens parecidos, com gestos | `List` |
| Perguntas e ajustes | `Form` |
| Cartões, grade, desenho livre | [`ScrollView` com pilha ou grade](/conceitos/grades-e-scrollview-em-swift) |

> [!sim] Cuide da lista vazia
>
> Uma tela branca parece defeito. `ContentUnavailableView("Nenhuma planta", systemImage: "leaf")`, do iOS 17, mostra ícone e texto no padrão do sistema. Ponha-a em um `.overlay` quando a lista estiver vazia.

> [!nao] Não ponha uma List dentro de uma ScrollView
>
> As duas querem rolar. A `List`, sem altura definida, encolhe até quase sumir. Se a tela é comprida, faça o cabeçalho virar uma `Section` da própria lista.

> [!atencao] Mudar a cara tem limite
>
> Para tirar o fundo cinza, use `.scrollContentBackground(.hidden)`. Para uma linha sem separador, `.listRowSeparator(.hidden)`. Se você já escreveu cinco ajustes para a `List` não parecer uma `List`, troque por uma `ScrollView`.
