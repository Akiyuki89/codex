> [!definicao]
>
> **`TabView`** mostra a **barra de abas**, embaixo no iPhone. Cada **aba** (`Tab`) leva a uma **seção** do aplicativo. As seções vivem lado a lado: trocar de aba não fecha a outra.

> [!analogia] O caderno de dez matérias
>
> O caderno tem **divisórias** com uma orelha para fora: Português, Matemática, História. Você pula de uma para outra sem folhear o resto. E, quando volta à Matemática, ela está **na página em que você parou**. Se cada folha tivesse a sua orelha, seriam duzentas, e nenhuma serviria para achar nada.

```animacao
caderno-de-materias-sw
```

## Três seções

```swift Principal.swift
import SwiftUI

enum Aba: Hashable { case horta, calendario, loja }

struct Principal: View {
    @State private var aba: Aba = .horta
    let atrasadas: Int

    var body: some View {
        TabView(selection: $aba) {
            Tab("Horta", systemImage: "leaf", value: .horta) {
                NavigationStack { TelaDaHorta() }
            }
            .badge(atrasadas)

            Tab("Calendário", systemImage: "calendar", value: .calendario) {
                NavigationStack { TelaDoCalendario() }
            }

            Tab("Loja", systemImage: "cart", value: .loja) {
                NavigationStack { TelaDaLoja() }
            }
        }
    }
}
```

- **`Tab`** existe desde o iOS 18. O jeito anterior, `.tabItem`, está obsoleto.
- **`selection`** liga a aba atual ao seu estado. Escrever `aba = .loja` troca de aba.
- **`.badge(3)`** põe a bolinha com o número. Zero a esconde.
- Cada aba tem a **sua** [`NavigationStack`](/conceitos/navigationstack-em-swift). A pilha fica **dentro** da aba, e nunca em volta do `TabView`.

## Cada aba lembra onde parou

A navegação de um aplicativo com abas é uma seleção mais um caminho **por aba**. Escrita assim, ela roda sem tela:

```swift main.swift
enum Aba: Hashable { case horta, calendario, loja }

struct Navegacao {
    var aba: Aba = .horta
    var caminhos: [Aba: [String]] = [:]

    mutating func abrir(_ tela: String) { caminhos[aba, default: []].append(tela) }
    mutating func ir(para nova: Aba, abrindo telas: [String]) {
        aba = nova
        caminhos[nova] = telas
    }
    var ondeEstou: String { "\(aba): \(caminhos[aba] ?? [])" }
}

var app = Navegacao()
app.abrir("Salsa")
app.abrir("Fotos")
app.aba = .loja
print(app.ondeEstou)

app.aba = .horta
print(app.ondeEstou)

app.ir(para: .calendario, abrindo: ["Setembro"])
print(app.ondeEstou)
```

```text
loja: []
horta: ["Salsa", "Fotos"]
calendario: ["Setembro"]
```

Ao voltar para a horta, as fotos da salsa ainda estavam abertas. A última linha é o que um [link](/conceitos/links-universais-em-swift) faz: escolhe a aba **e** o caminho.

## Quantas abas?

A Apple não dá um número fixo para o iPhone. Ela pede **o necessário** e lembra que menos abas são mais fáceis de usar. Quando não cabem, a última vira **Mais**, e o que está lá dentro quase ninguém encontra.

| Faça uma aba | Não faça |
| --- | --- |
| Seções usadas todo dia | Ações, como “Regar” ou “Fotografar” |
| Lugares do mesmo nível | Uma tela dentro de outra |
| Nome de uma palavra | Uma aba que some quando está vazia |

A aba vazia continua lá e explica por que está vazia. Uma barra que muda de tamanho desorienta.

## O que a barra ganhou

```swift Novidades.swift
TabView {
    Tab("Horta", systemImage: "leaf") { TelaDaHorta() }
    Tab(role: .search) {
        NavigationStack { TelaDeBusca() }
    }
}
.tabBarMinimizeBehavior(.onScrollDown)
.tabViewBottomAccessory { ProximaRega() }
```

- **`role: .search`** (iOS 18) é a aba de [busca](/conceitos/busca-na-lista-em-swift), com o ícone e o lugar que as pessoas já conhecem.
- **`tabBarMinimizeBehavior`** (iOS 26) encolhe a barra ao rolar, e sobra espaço para o conteúdo.
- **`tabViewBottomAccessory`** (iOS 26) põe uma faixa acima da barra, como o tocador do aplicativo Música.

No iPad, `.tabViewStyle(.sidebarAdaptable)` deixa a barra virar uma **coluna lateral**, e `TabSection` agrupa as abas dela.

## Páginas que deslizam

O mesmo `TabView` faz outra coisa com `.tabViewStyle(.page)`: vira um conjunto de páginas passadas com o dedo, com bolinhas embaixo. Serve para boas-vindas e galerias. Aí não há barra nenhuma.

> [!sim] Guarde a aba escolhida
>
> `@SceneStorage("aba")` com um enum de texto traz a pessoa de volta à seção em que ela estava. Veja [guardar e restaurar a navegação](/conceitos/guardar-e-restaurar-a-navegacao-em-swift).

> [!nao] Não troque de aba sozinho
>
> Mudar a seleção sem a pessoa pedir parece defeito: ela estava na loja e, de repente, está na horta. Reserve para quando ela tocou em um link ou em uma notificação.

> [!atencao] Uma aba pode não ter nascido
>
> Não conte com `onAppear` da loja para carregar algo que a horta precisa. A pessoa talvez nunca abra a loja. O que é de todos mora em um [objeto compartilhado](/conceitos/observable-e-environment-em-swift), criado acima do `TabView`.
