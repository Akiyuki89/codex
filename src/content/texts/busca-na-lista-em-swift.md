> [!definicao]
>
> **`.searchable`** acrescenta um **campo de busca** à tela. Ele cuida do desenho, do teclado e do botão de limpar, e escreve o que foi digitado em um texto **seu**. Achar os itens continua sendo tarefa do seu código.

> [!analogia] A bibliotecária que ouve o título
>
> Você começa: “queria aquele livro, o *cora*…”. Ela já olha para a estante certa. “…*ção*”, você completa, e ela estreita a procura. Não reclama se você errou o acento. E não sai correndo ao depósito a cada sílaba: **espera você terminar** a palavra. Se não tem, ela diz “*Coração* não temos”, e não fica muda.

```animacao
bibliotecaria-sw
```

## O campo e o filtro

```swift ListaComBusca.swift
import SwiftUI

struct ListaComBusca: View {
    let plantas: [Planta]
    @State private var texto = ""

    private var achadas: [Planta] {
        texto.isEmpty ? plantas : plantas.filter { combina($0.nome, com: texto) }
    }

    var body: some View {
        NavigationStack {
            List(achadas) { Text($0.nome) }
                .navigationTitle("Plantas")
                .searchable(text: $texto, prompt: "Nome da planta")
                .overlay {
                    if achadas.isEmpty {
                        ContentUnavailableView.search(text: texto)
                    }
                }
        }
    }
}
```

- O modificador precisa estar **dentro de uma navegação**, `NavigationStack` ou `NavigationSplitView`. É na barra dela que o campo aparece.
- `achadas` é uma [propriedade calculada](/conceitos/propriedades-e-observadores-em-swift). A cada letra, o `texto` muda, e a lista se refaz.
- **`ContentUnavailableView.search(text:)`** (iOS 17) mostra a tela de “sem resultados”, já traduzida.

## Achar sem exigir acento

Quem digita no celular escreve “manjericao”. O `contains` comum não perdoa:

```swift Combina.swift
import Foundation

func combina(_ nome: String, com busca: String) -> Bool {
    busca.split(separator: " ").allSatisfy { palavra in
        nome.localizedStandardContains(palavra)
    }
}
```

```swift main.swift
let plantas = ["Manjericão roxo", "Manjericão italiano", "Alecrim", "Açafrão"]

print("contains comum:", plantas.filter { $0.contains("manjericao") })
for busca in ["manjericao", "roxo manj", "ACAF", "rosa"] {
    print("“\(busca)” ->", plantas.filter { combina($0, com: busca) })
}
```

```text
contains comum: []
“manjericao” -> ["Manjericão roxo", "Manjericão italiano"]
“roxo manj” -> ["Manjericão roxo"]
“ACAF” -> ["Açafrão"]
“rosa” -> []
```

`localizedStandardContains` compara como as pessoas esperam: sem ligar para maiúsculas nem acentos. Dividir em palavras deixa a ordem livre, e “roxo manj” também acha.

## Buscar no servidor

Filtrar uma lista que já está na memória é instantâneo. Pedir ao servidor a cada letra, não. A pessoa digita “alecrim” em um segundo, e seriam sete pedidos. Use a espera com `.task(id:)`:

```swift BuscaNaLoja.swift
struct BuscaNaLoja: View {
    @State private var texto = ""
    @State private var mudas: [Muda] = []
    let loja: Loja

    var body: some View {
        List(mudas) { Text($0.nome) }
            .searchable(text: $texto)
            .task(id: texto) {
                guard texto.count >= 2 else { mudas = []; return }
                do {
                    try await Task.sleep(for: .milliseconds(300))
                    mudas = try await loja.buscar(texto)
                } catch is CancellationError {
                    // chegou outra letra
                } catch {
                    // mostrar a falha
                }
            }
    }
}
```

Cada letra [cancela a tarefa anterior](/conceitos/task-onappear-e-onchange-em-swift) e começa outra. Só a última sobrevive aos 300 milésimos.

O cancelamento também evita a **resposta atrasada**. Sem ele, a resposta de “al”, mais lenta, pode chegar depois da de “alecrim” e pôr a lista errada na tela.

## Ajudar quem busca

```swift Ajudas.swift
ListaDePlantas(busca: texto, onde: onde)
    .searchable(text: $texto)
    .searchSuggestions {
        ForEach(recentes, id: \.self) { termo in
            Label(termo, systemImage: "clock").searchCompletion(termo)
        }
    }
    .searchScopes($onde) {
        Text("Minha horta").tag(Onde.horta)
        Text("Loja").tag(Onde.loja)
    }
```

- **`searchSuggestions`** (iOS 16) mostra sugestões. O `searchCompletion` diz qual texto entra no campo ao tocar. Sem ele, o toque não faz nada.
- **`searchScopes`** (iOS 16) divide a busca em poucas áreas, com botões abaixo do campo.
- **Tokens** são filtros que viram uma etiqueta dentro do campo, como “sol pleno”, por outra forma do `searchable`.

## Onde o campo aparece

O sistema escolhe o lugar conforme o aparelho. No iPad, com colunas, aplique o `searchable` **à coluna** que ele filtra. Se a busca é central no aplicativo, uma [aba com o papel de busca](/conceitos/tabview-em-swift) é o lugar que as pessoas conhecem. Desde o iOS 26, `.searchToolbarBehavior(.minimize)` deixa o campo encolhido em um botão.

> [!sim] Guarde as buscas recentes com cuidado
>
> Elas ajudam, e também contam o que a pessoa procurou. Dê um jeito de apagar o histórico.

> [!nao] Não filtre dentro da linha
>
> `if nome.contains(texto) { Linha() }` dentro do `ForEach` ainda cria uma entrada para cada item da lista inteira. Filtre a coleção **antes** de entregá-la à `List`.

> [!atencao] Espaço no fim é comum
>
> O teclado acrescenta um espaço depois de completar uma palavra. “Salsa ” não acha “Salsa” se você comparar o texto cru. Dividir por espaços, como na função acima, já resolve.
