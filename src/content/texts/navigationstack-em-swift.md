> [!definicao]
>
> **`NavigationStack`** é uma view que guarda **telas empilhadas**. A de baixo, a raiz, nunca sai. Tocar em um item põe outra **por cima**. O botão de voltar, ou deslizar o dedo da borda, tira a de cima. Existe desde o iOS 16.

> [!analogia] As migalhas de João e Maria
>
> A cada passo na floresta, João deixa cair **uma migalha**. Para voltar, basta seguir a trilha ao contrário, da última até a primeira. A trilha **é** o caminho: quem a lê sabe por onde eles passaram. E, se alguém recolher todas as migalhas de uma vez, eles estão de novo na porta de casa.

```animacao
migalhas-na-floresta-sw
```

## Uma lista que abre detalhes

```swift TelaDaHorta.swift
import SwiftUI

struct TelaDaHorta: View {
    let plantas: [Planta]

    var body: some View {
        NavigationStack {
            List(plantas) { planta in
                NavigationLink(planta.nome, value: planta)
            }
            .navigationTitle("Minha Horta")
            .navigationDestination(for: Planta.self) { planta in
                DetalheDaPlanta(planta: planta)
            }
        }
    }
}
```

São duas metades que não se conhecem:

- **`NavigationLink(…, value:)`** diz **o quê**: “abra esta planta”.
- **`navigationDestination(for:)`** diz **como**: “quando for uma `Planta`, mostre com esta tela”.

O que liga as duas é o **tipo** do valor. Ele precisa seguir o protocolo `Hashable`, porque a pilha guarda e compara os valores.

## O caminho é uma lista

Até aqui, a pilha guardou as migalhas sozinha. Você pode ficar com elas:

```swift ComCaminho.swift
struct TelaDaHorta: View {
    let plantas: [Planta]
    @State private var caminho: [Planta] = []

    var body: some View {
        NavigationStack(path: $caminho) {
            List(plantas) { NavigationLink($0.nome, value: $0) }
                .navigationDestination(for: Planta.self) { planta in
                    DetalheDaPlanta(planta: planta)
                    Button("Voltar ao começo") { caminho = [] }
                }
        }
    }
}
```

A ligação vale nos dois sentidos. Quando a pessoa toca em um item, a pilha **acrescenta** à lista. Quando volta, **retira**. E, quando o seu código muda a lista, a tela muda junto. As operações são as de um [array](/conceitos/array-set-e-dictionary-em-swift) comum:

```swift main.swift
var caminho: [String] = []
func mostrar(_ feito: String, _ caminho: [String]) {
    print(feito, "->", (["Horta"] + caminho).joined(separator: " > "))
}

caminho.append("Salsa")
mostrar("abrir a salsa", caminho)

caminho.append("Fotos")
mostrar("abrir as fotos", caminho)

caminho.removeLast()
mostrar("voltar uma", caminho)

caminho = ["Tomate", "Regas"]
mostrar("ir direto", caminho)

caminho.removeAll()
mostrar("voltar tudo", caminho)
```

```text
abrir a salsa -> Horta > Salsa
abrir as fotos -> Horta > Salsa > Fotos
voltar uma -> Horta > Salsa
ir direto -> Horta > Tomate > Regas
voltar tudo -> Horta
```

Repare em “ir direto”: com **uma** atribuição, a pessoa cai na tela de regas do tomate, e o botão de voltar leva ao tomate, como se ela tivesse andado até lá. É assim que uma [notificação](/conceitos/notificacoes-em-swift) ou um [link](/conceitos/links-universais-em-swift) abre a tela certa.

## Abrir sem um toque na lista

Para abrir uma tela depois de uma ação, há duas formas:

| Situação | Use |
| --- | --- |
| Você tem o caminho | `caminho.append(planta)` |
| Uma tela solta, ligada a um valor opcional | `navigationDestination(item: $novaPlanta)`, do iOS 17 |

Dentro da tela aberta, para voltar uma, use a ação `dismiss` do ambiente: `@Environment(\.dismiss) private var fechar`, e depois `fechar()`.

## O título e a barra

`.navigationTitle` vai **na tela**, e não na pilha. Cada tela traz o seu, e a pilha o mostra. `.navigationBarTitleDisplayMode(.inline)` deixa o título pequeno, no meio da barra. Os botões ficam em [`.toolbar`](/conceitos/barras-de-ferramentas-e-menus-em-swift).

## NavigationView, o antigo

Tutoriais antigos usam `NavigationView` e `NavigationLink(destination:)`. O primeiro está **obsoleto**. A troca costuma ser esta:

| Antes | Agora |
| --- | --- |
| `NavigationView { }` | `NavigationStack { }`, ou [`NavigationSplitView`](/conceitos/navigationsplitview-no-ipad-em-swift) para colunas |
| `NavigationLink(isActive:)` | Mudar o caminho |
| `NavigationLink("Salsa") { Detalhe() }` | Ainda existe, para telas fixas. Sem um valor, não há o que ler nem mudar no caminho |

> [!sim] Guarde o id, e não o objeto
>
> Se o caminho tem a `Planta` inteira, a tela aberta mostra a cópia do momento do toque. Com `Planta.ID`, ela busca a planta **atual** no modelo. O caminho fica leve, e dá para [guardá-lo](/conceitos/guardar-e-restaurar-a-navegacao-em-swift).

> [!nao] Não ponha uma pilha dentro da outra
>
> Duas `NavigationStack` aninhadas dão duas barras e dois botões de voltar. A pilha fica **uma vez**, em volta da raiz. As telas abertas não têm a sua.

> [!atencao] O destino não pode morar dentro da List
>
> A Apple avisa: `navigationDestination` não vai **dentro** de `List`, `LazyVStack` ou outro recipiente preguiçoso. Eles só criam o que está à vista, e a pilha pode não achar o destino. Ponha o modificador na `List`, por fora, como no primeiro exemplo.
