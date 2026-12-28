> [!definicao]
>
> **`NavigationSplitView`** divide a tela em **colunas**: a lista à esquerda, o detalhe à direita. Tocar na lista **troca o detalhe**, sem abrir outra tela. Quando falta espaço, as colunas se juntam em uma [pilha](/conceitos/navigationstack-em-swift). Existe desde o iOS 16.

> [!analogia] O mapa de turismo que se dobra
>
> Sobre a mesa do café, o mapa fica **aberto**: o índice de ruas de um lado, o desenho do bairro do outro. Você olha um e outro ao mesmo tempo. Na rua, com uma mão só, você o **dobra** e vê uma parte por vez: primeiro o índice, depois vira e vê o bairro. O mapa é o mesmo. O que mudou foi o espaço.

```animacao
mapa-que-se-dobra-sw
```

## Duas colunas

```swift HortaNoIPad.swift
import SwiftUI

struct HortaNoIPad: View {
    let plantas: [Planta]
    @State private var escolhida: Planta.ID?

    var body: some View {
        NavigationSplitView {
            List(plantas, selection: $escolhida) { planta in
                Text(planta.nome)
            }
            .navigationTitle("Minha Horta")
        } detail: {
            if let planta = plantas.first(where: { $0.id == escolhida }) {
                DetalheDaPlanta(planta: planta)
            } else {
                ContentUnavailableView("Escolha uma planta", systemImage: "leaf")
            }
        }
    }
}
```

A ligação entre as colunas é **`selection`**. A `List` escreve ali o `id` da linha tocada, e o detalhe lê. Repare que não há `NavigationLink` nem caminho.

A linha escolhida **continua marcada**. É assim que a pessoa sabe de quem é o detalhe.

## A mesma tela no iPhone

No iPhone, e em uma janela estreita do iPad, as colunas **se dobram** em uma pilha: primeiro a lista, e o detalhe por cima, com botão de voltar. Você não escreve nada para isso.

| Espaço | O que aparece |
| --- | --- |
| Janela larga | Lista e detalhe juntos |
| Janela estreita, ou iPhone | Uma coluna por vez, como na `NavigationStack` |

No iPad, a pessoa **muda o tamanho da janela** quando quiser. A sua tela passa de um jeito para o outro com o aplicativo aberto. Teste arrastando a borda da janela, e não só girando o aparelho.

## A seleção que ficou sem dono

A planta escolhida pode ser apagada, inclusive por outro aparelho. A seleção continua com o número antigo. A regra do que fazer depois cabe em uma função:

```swift main.swift
struct Planta { let id: Int; let nome: String }

func novaSelecao(_ atual: Int?, antes: [Planta], depois: [Planta]) -> Int? {
    guard let atual, let lugar = antes.firstIndex(where: { $0.id == atual }) else { return nil }
    if depois.contains(where: { $0.id == atual }) { return atual }
    guard !depois.isEmpty else { return nil }
    return depois[min(lugar, depois.count - 1)].id
}

let horta = [Planta(id: 7, nome: "Salsa"), Planta(id: 8, nome: "Alecrim"), Planta(id: 9, nome: "Tomate")]

func sem(_ id: Int) -> [Planta] { horta.filter { $0.id != id } }

print("apaguei outra:     ", novaSelecao(8, antes: horta, depois: sem(7)) ?? 0)
print("apaguei a do meio: ", novaSelecao(8, antes: horta, depois: sem(8)) ?? 0)
print("apaguei a última:  ", novaSelecao(9, antes: horta, depois: sem(9)) ?? 0)
print("acabou a lista:    ", novaSelecao(8, antes: horta, depois: []).map(String.init) ?? "nada escolhido")
```

```text
apaguei outra:      8
apaguei a do meio:  9
apaguei a última:   8
acabou a lista:     nada escolhido
```

Com a do meio apagada, a seleção passa para a vizinha, como faz um aplicativo de e-mail. Em uma janela estreita, prefira `nil`, que volta à lista.

## Três colunas

```swift TresColunas.swift
NavigationSplitView {
    List(canteiros, selection: $canteiro) { Text($0.nome) }
} content: {
    List(plantas(em: canteiro), selection: $planta) { Text($0.nome) }
        .navigationSplitViewColumnWidth(min: 220, ideal: 280)
} detail: {
    NavigationStack {
        Detalhe(id: planta)
    }
}
.navigationSplitViewStyle(.balanced)
```

- A primeira escolha muda a segunda coluna, e a segunda muda a terceira.
- Uma **`NavigationStack` dentro do detalhe** deixa ir mais fundo ali, como em “fotos desta planta”, sem perder as outras colunas.
- O estilo `.balanced` encolhe o detalhe para as colunas caberem. O `.prominentDetail` tenta manter o tamanho dele.

Para esconder ou mostrar colunas pelo código, há o parâmetro `columnVisibility`. Ele não faz efeito quando tudo está dobrado em uma pilha. Aí quem manda é `preferredCompactColumn`, do iOS 17, que diz **qual** coluna fica por cima.

## Colunas ou abas?

| O aplicativo tem | Use |
| --- | --- |
| Seções diferentes: horta, loja, calendário | [`TabView`](/conceitos/tabview-em-swift), que no iPad pode virar coluna |
| Uma lista e o detalhe de cada item | `NavigationSplitView` |
| Os dois | Um `NavigationSplitView` dentro de uma das abas |

> [!sim] Escreva sempre o caso vazio
>
> Ao abrir no iPad, o detalhe aparece **antes** de qualquer escolha. Um texto com ícone diz o que fazer. No iPhone, esse vazio quase não se vê, e por isso muita gente só o descobre na avaliação da loja.

> [!nao] Não pergunte “é um iPad?”
>
> Uma janela estreita no iPad tem o espaço de um iPhone. Se precisar decidir algo, leia `@Environment(\.horizontalSizeClass)`, que fala do **espaço**, e não do aparelho.

> [!atencao] O estado do detalhe pode ficar
>
> Ao trocar de planta, o detalhe é a **mesma view** com outros dados. Um texto digitado pela metade pode continuar lá, agora na planta errada. `.id(planta.id)` no detalhe começa de novo, como explica [Identidade das views](/conceitos/identidade-das-views-em-swift).
