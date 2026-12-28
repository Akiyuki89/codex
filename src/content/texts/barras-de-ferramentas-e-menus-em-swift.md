> [!definicao]
>
> **`.toolbar`** põe botões nas **barras** da tela: em cima, embaixo ou sobre o teclado. **`Menu`** é um botão que abre uma lista de ações. **`contextMenu`** é o menu que aparece ao **segurar o dedo** sobre alguma coisa.

> [!analogia] O cinto do eletricista
>
> No cinto vão o alicate, a chave e a fita: o que ele pega **toda hora**. O resto fica na **maleta**, no chão. Se fosse tudo para o cinto, ele não andaria. Se fosse tudo para a maleta, desceria da escada a cada parafuso. E alguns itens só aparecem quando ele **põe a mão** na peça certa.

```animacao
cinto-do-eletricista-sw
```

## A barra da tela

```swift TelaDaPlanta.swift
struct TelaDaPlanta: View {
    let planta: Planta
    @State private var editando = false

    var body: some View {
        DetalheDaPlanta(planta: planta)
            .navigationTitle(planta.nome)
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button("Editar", systemImage: "pencil") { editando = true }
                }
                ToolbarItemGroup(placement: .bottomBar) {
                    Button("Regar", systemImage: "drop.fill") { planta.regar() }
                    Spacer()
                    ShareLink(item: planta.resumo)
                }
            }
    }
}
```

A barra de cima só existe dentro de uma [`NavigationStack`](/conceitos/navigationstack-em-swift). Sem ela, o botão some, e não há aviso. É a primeira coisa a conferir.

`ShareLink` (iOS 16) é o botão de compartilhar pronto.

## Diga o papel, e não o canto

| `placement` | Para |
| --- | --- |
| `.primaryAction` | A ação principal da tela |
| `.confirmationAction` | **Salvar**, em uma [folha](/conceitos/sheets-e-alertas-em-swift) |
| `.cancellationAction` | **Cancelar** |
| `.principal` | Um título próprio, no centro |
| `.bottomBar` | A barra de baixo |
| `.keyboard` | Em cima do teclado |
| `.topBarLeading`, `.topBarTrailing` | Um canto, quando você precisa mesmo |

Com o papel, o sistema põe o botão no lugar que a pessoa **já conhece** em cada aparelho. No Mac, o lugar é outro, e o seu código não muda. Os antigos `navigationBarLeading` e `navigationBarTrailing` estão obsoletos.

## Menu

```swift MenuDaPlanta.swift
Menu("Mais", systemImage: "ellipsis") {
    Button("Duplicar", systemImage: "plus.square.on.square") { duplicar() }
    Picker("Ordenar por", selection: $ordem) {
        Text("Nome").tag(Ordem.nome)
        Text("Sede").tag(Ordem.sede)
    }
    Divider()
    Button("Apagar", systemImage: "trash", role: .destructive) { confirmando = true }
}
```

Dentro de um `Menu` cabem botões, chaves, escolhas e **outros menus**. O `Picker` ali vira uma lista com um tique na opção atual. A ação perigosa vai por último, separada, e com `role: .destructive`.

## Segurar o dedo

```swift Contexto.swift
LinhaDaPlanta(planta: planta)
    .contextMenu {
        Button("Regar", systemImage: "drop.fill") { planta.regar() }
        Button("Adiar um dia", systemImage: "clock") { planta.adiar() }
    } preview: {
        FotoGrande(planta: planta)
    }
```

É um **atalho**. Nada na tela diz que ele existe. Toda ação dali precisa existir também em um lugar visível.

## Quando falta espaço

No iOS 27, a barra ficou mais esperta. Os itens que não cabem vão para um menu de sobra, e você decide a ordem:

```swift Prioridades.swift
.toolbar {
    ToolbarItem(placement: .topBarTrailing) {
        Button("Regar", systemImage: "drop.fill") { regar() }
    }
    .visibilityPriority(.high)

    ToolbarItem(placement: .topBarTrailing) {
        Button("Fotografar", systemImage: "camera") { fotografar() }
    }
    .visibilityPriority(.low)

    ToolbarOverflowMenu {
        Button("Arquivar", systemImage: "archivebox") { arquivar() }
    }
}
```

`Arquivar` já nasce no menu de sobra. Quem tem `.low` vai para lá antes de quem tem `.high`. Num projeto que ainda aceita o iOS 26, isso fica atrás de um `if #available`.

Do iOS 26 em diante, os botões vizinhos da barra dividem a mesma cápsula de [vidro](/conceitos/liquid-glass-e-o-visual-do-sistema-em-swift). Para separar dois grupos, ponha um `ToolbarSpacer(.fixed)` entre eles.

> [!sim] Dê texto a todo botão
>
> `Button("Editar", systemImage: "pencil")` mostra só o ícone na barra, e o texto continua servindo ao leitor de tela e aos menus. Uma `Image` sozinha dentro de um `Button` pode ser lida pelo nome da imagem, que não diz nada a quem ouve.

> [!nao] Não esconda a ação principal
>
> Se quase todo mundo abre a tela para **regar**, regar não pode estar atrás dos três pontinhos. Olhe o uso, e troque de lugar o que estiver errado.

> [!atencao] Onde o .toolbar é escrito
>
> Ele vai **no conteúdo** da pilha, e não na `NavigationStack`. Cada tela traz a sua barra, e a troca é feita ao navegar. Escrito por fora, ele não acompanha a tela.
