> [!definicao]
>
> Uma página para **consultar** enquanto se monta uma tela. Tudo aqui funciona a partir do iOS 17; o que é mais novo traz a versão na coluna **Desde**, e pede `if #available` se o seu aplicativo aceita aparelhos anteriores. A linguagem está no [cheat sheet de Swift](/conceitos/cheat-sheet-de-swift).

> [!analogia] O mostruário da loja de tintas
>
> Na loja de tintas há um **leque de cartões**: cada cor, o nome, o código e em que parede ela serve. Ninguém aprende a pintar com ele. Mas quem está com o rolo na mão não quer uma aula: quer achar o verde, ler o código e **voltar para a parede** antes que a tinta seque.

```animacao
mostruario-de-tintas-sw
```

## Uma tela inteira

```swift HortaView.swift
import SwiftUI

struct Planta: Identifiable, Hashable {
    let id: UUID
    var nome: String
    var dias: Int
}

@MainActor @Observable
final class HortaModel {
    var plantas: [Planta] = []
    var erro: String?
    private let buscar: () async throws -> [Planta]

    init(buscar: @escaping () async throws -> [Planta]) { self.buscar = buscar }

    func carregar() async {
        do { plantas = try await buscar(); erro = nil }
        catch is CancellationError { }
        catch { erro = "Não deu para carregar a horta." }
    }
    func regar(_ planta: Planta) {
        guard let i = plantas.firstIndex(where: { $0.id == planta.id }) else { return }
        plantas[i].dias = 0
    }
}

struct HortaView: View {
    @State private var model: HortaModel
    @State private var busca = ""

    init(model: HortaModel) { _model = State(initialValue: model) }

    private var visiveis: [Planta] {
        busca.isEmpty ? model.plantas : model.plantas.filter { $0.nome.localizedStandardContains(busca) }
    }

    var body: some View {
        NavigationStack {
            List(visiveis) { planta in
                NavigationLink(value: planta) {
                    LabeledContent(planta.nome, value: "\(planta.dias) dias")
                }
                .swipeActions {
                    Button("Regar", systemImage: "drop") { model.regar(planta) }
                }
            }
            .overlay {
                if let erro = model.erro {
                    ContentUnavailableView(erro, systemImage: "wifi.slash")
                }
            }
            .navigationTitle("Minha Horta")
            .navigationDestination(for: Planta.self) { Text($0.nome) }
            .searchable(text: $busca)
            .refreshable { await model.carregar() }
            .task { await model.carregar() }
        }
    }
}

#Preview {
    HortaView(model: HortaModel { [Planta(id: UUID(), nome: "Alecrim", dias: 7)] })
}
```

## Arrumar na tela

| Quero | Escreva |
| --- | --- |
| Um embaixo do outro | `VStack(alignment: .leading, spacing: 12) { }` |
| Lado a lado | `HStack { }` |
| Um sobre o outro | `ZStack(alignment: .bottomTrailing) { }` |
| Empurrar para a ponta | `Spacer()` |
| Uma linha fina | `Divider()` |
| Colunas alinhadas, tabela pequena | `Grid { GridRow { } }` |
| O primeiro que couber | `ViewThatFits { }` |
| Tamanho em relação à tela ou à rolagem | `.containerRelativeFrame(.horizontal) { largura, _ in largura * 0.8 }` |
| Saber o tamanho disponível | `.onGeometryChange(for: CGFloat.self) { $0.size.width } action: { largura = $0 }` |
| Arrumação própria | `struct Roda: Layout { }` |

Mais: [VStack, HStack e ZStack](/conceitos/vstack-hstack-e-zstack-em-swift), [grades e ScrollView](/conceitos/grades-e-scrollview-em-swift), [layout próprio](/conceitos/layout-proprio-em-swift).

## Peças comuns

| Quero | Escreva |
| --- | --- |
| Texto | `Text("Regar hoje")` |
| Texto com destaque | `Text("Regar **hoje**")` |
| Número, dinheiro | `Text(preco, format: .currency(code: "BRL"))` |
| Tempo que anda sozinho | `Text(regadaEm, style: .relative)` |
| Ícone do sistema | `Image(systemName: "leaf")` |
| Ícone e texto | `Label("Regar", systemImage: "drop")` |
| Foto do projeto | `Image(.alecrim).resizable().scaledToFit()` |
| Foto da internet | `AsyncImage(url: foto) { $0.resizable() } placeholder: { ProgressView() }` |
| Botão | `Button("Regar", systemImage: "drop") { regar() }` |
| Botão que apaga | `Button("Apagar", role: .destructive) { apagar() }` |
| Nome à esquerda, valor à direita | `LabeledContent("Sol", value: "6 h")` |
| Carregando | `ProgressView("Buscando…")` |
| Quanto falta | `ProgressView(value: 0.4)` |
| Nada para mostrar | `ContentUnavailableView("Sem plantas", systemImage: "leaf")` |
| A busca não achou | `ContentUnavailableView.search(text: busca)` |
| Abre e fecha | `DisclosureGroup("Cuidados") { }` |
| Link para um site | `Link("Ajuda", destination: ajuda)` |
| Compartilhar | `ShareLink(item: link)` |

Mais: [Text, Image e Button](/conceitos/text-image-e-button-em-swift), [SF Symbols](/conceitos/sf-symbols-em-swift), [imagens remotas](/conceitos/imagens-remotas-em-swift).

## Listas e rolagem

| Quero | Escreva | Desde |
| --- | --- | --- |
| Lista do sistema | `List(plantas) { planta in Text(planta.nome) }` |  |
| Com partes | `List { Section("Sol") { ForEach(sol) { Text($0.nome) } } }` |  |
| Arrastar para revelar | `.swipeActions(edge: .trailing) { }` |  |
| Apagar com o gesto | `ForEach(plantas) { Text($0.nome) }.onDelete(perform: apagar)` |  |
| Puxar para atualizar | `.refreshable { await carregar() }` |  |
| Aparência | `.listStyle(.insetGrouped)` |  |
| Rolagem livre, linhas criadas aos poucos | `ScrollView { LazyVStack { } }` |  |
| Grade de fotos | `LazyVGrid(columns: [GridItem(.adaptive(minimum: 100))]) { }` |  |
| Encaixar um cartão por vez | `.scrollTargetBehavior(.viewAligned)` |  |
| Ir até uma linha, saber onde está | `.scrollPosition($posicao)` | iOS 18 |
| Fazer algo conforme a rolagem | `.onScrollGeometryChange(for: Bool.self) { $0.contentOffset.y > 80 } action: { _, novo in passou = novo }` | iOS 18 |
| Efeito ao entrar e sair | `.scrollTransition { peca, fase in peca.opacity(fase.isIdentity ? 1 : 0.4) }` |  |

Mais: [List e Form](/conceitos/list-e-form-em-swift), [efeitos de rolagem](/conceitos/efeitos-de-rolagem-em-swift), [listas longas](/conceitos/listas-longas-e-lazyvstack-em-swift).

## Aparência

| Quero | Escreva | Desde |
| --- | --- | --- |
| Espaço em volta | `.padding(.horizontal, 16)` |  |
| Ocupar toda a largura | `.frame(maxWidth: .infinity, alignment: .leading)` |  |
| Tamanho de letra que acompanha a pessoa | `.font(.headline)` |  |
| Cor do texto | `.foregroundStyle(.secondary)` |  |
| Fundo com forma | `.background(.thinMaterial, in: .rect(cornerRadius: 16))` |  |
| Cortar | `.clipShape(.capsule)` |  |
| Borda | `.overlay { RoundedRectangle(cornerRadius: 16).stroke(.green) }` |  |
| Sombra | `.shadow(radius: 4)` |  |
| Meio transparente | `.opacity(0.5)` |  |
| Limitar as linhas do texto | `.lineLimit(2)` |  |
| Cor de destaque da tela | `.tint(.green)` |  |
| Estilo do botão | `.buttonStyle(.borderedProminent)` |  |
| Botão de vidro | `.buttonStyle(.glass)` | iOS 26 |
| Vidro numa peça sua | `.glassEffect(.regular, in: .capsule)` | iOS 26 |
| Fundo até a borda da tela | `.ignoresSafeArea()` |  |
| Fixar algo embaixo, sem cobrir a lista | `.safeAreaInset(edge: .bottom) { }` |  |
| Apagado e sem toque | `.disabled(nome.isEmpty)` |  |

A ordem conta, de cima para baixo:

```swift Ordem.swift
import SwiftUI

struct Cartao: View {
    var body: some View {
        Text("Alecrim")
            .padding(16)                                    // 1. espaço por dentro
            .frame(maxWidth: .infinity, alignment: .leading) // 2. tamanho
            .background(.green.opacity(0.2))                // 3. fundo do tamanho já pronto
            .clipShape(.rect(cornerRadius: 16))             // 4. corta o fundo
            .padding(.horizontal)                           // 5. espaço por fora
    }
}
```

O `background` antes do `padding` pinta só atrás das letras. Mais: [modificadores](/conceitos/modificadores-em-swift), [modificadores próprios](/conceitos/modificadores-proprios-em-swift), [Liquid Glass](/conceitos/liquid-glass-e-o-visual-do-sistema-em-swift).

## Estado: de quem é o valor?

| Situação | Use |
| --- | --- |
| É desta tela, e some com ela | `@State private var aberto = false` |
| É de quem abriu a tela, e ela só lê | `let nome: String` |
| É de quem abriu a tela, e ela também muda | `@Binding var nome: String` |
| É um objeto com lógica, e a tela é a dona | `@State private var model = HortaModel()`, com `@Observable` na classe |
| O objeto veio de fora, e um campo precisa do `$` | `@Bindable var model: HortaModel` |
| Vem de lá de cima, para muitas telas | `@Environment(HortaModel.self) private var model` |
| É do sistema: cor, letra, fechar | `@Environment(\.dismiss) private var dismiss` |
| Uma preferência pequena, guardada no aparelho | `@AppStorage("lembrete") private var lembrete = true` |
| Voltar ao mesmo lugar depois de sair | `@SceneStorage("aba") private var aba = "horta"` |
| Qual campo está com o teclado | `@FocusState private var campo: Campo?` |
| Os dados do banco | `@Query private var plantas: [Planta]` |

**O caminho do estado**

```fluxo
Modelo com @Observable: guarda os dados e as regras
Tela dona: @State, e entrega para baixo
Telas filhas: recebem valores com let, ou com @Binding se mudam
Toque: chama uma função do modelo
Mudança: só quem leu aquele valor é refeito
```

Mais: [State e Binding](/conceitos/state-e-binding-em-swift), [Observable e Environment](/conceitos/observable-e-environment-em-swift), [Bindable](/conceitos/bindable-e-formularios-em-swift), [SwiftData](/conceitos/swiftdata), [UserDefaults](/conceitos/userdefaults-em-swift).

## Quando algo acontece

| Quero | Escreva |
| --- | --- |
| Carregar ao aparecer, e cancelar ao sair | `.task { await carregar() }` |
| Carregar de novo se o valor mudar | `.task(id: busca) { await procurar(busca) }` |
| Reagir a uma mudança | `.onChange(of: busca) { antes, agora in filtrar(agora) }` |
| Ao aparecer, sem esperar nada | `.onAppear { contar() }` |
| Ao sumir | `.onDisappear { guardar() }` |
| O aplicativo foi para o fundo | `@Environment(\.scenePhase) private var fase` |
| Um link abriu o aplicativo | `.onOpenURL { abrir($0) }` |

Mais: [task, onAppear e onChange](/conceitos/task-onappear-e-onchange-em-swift), [ciclo de vida](/conceitos/ciclo-de-vida-de-uma-view-em-swift).

## Formulários

| Quero | Escreva |
| --- | --- |
| A tela de campos | `Form { Section("Planta") { } }` |
| Texto | `TextField("Nome", text: $nome)` |
| Texto que cresce | `TextField("Notas", text: $notas, axis: .vertical)` |
| Número | `TextField("Litros", value: $litros, format: .number)` |
| Senha | `SecureField("Senha", text: $senha)` |
| Liga e desliga | `Toggle("Lembrar", isOn: $lembrar)` |
| Escolher um | `Picker("Vaso", selection: $vaso) { ForEach(vasos, id: \.self) { Text($0) } }` |
| Data | `DatePicker("Plantio", selection: $plantio, displayedComponents: .date)` |
| Contar de um em um | `Stepper("Dias: \(dias)", value: $dias, in: 1...30)` |
| Arrastar um valor | `Slider(value: $sol, in: 0...12)` |
| Teclado certo | `.keyboardType(.decimalPad)` |
| Preencher sozinho | `.textContentType(.emailAddress)` |
| Botão do teclado, e o que ele faz | `.submitLabel(.next).onSubmit { campo = .notas }` |
| Pôr o teclado num campo | `.focused($campo, equals: .nome)` |

Mais: [campos de texto e teclado](/conceitos/campos-de-texto-e-teclado-em-swift), [escolhas e datas](/conceitos/escolhas-datas-e-botoes-de-ligar-em-swift).

## Navegar

| Quero | Escreva | Desde |
| --- | --- | --- |
| Uma tela atrás da outra | `NavigationStack(path: $caminho) { }` |  |
| O link | `NavigationLink("Alecrim", value: planta)` |  |
| O destino de cada tipo | `.navigationDestination(for: Planta.self) { Detalhe(planta: $0) }` |  |
| Ir por código | `caminho.append(planta)` |  |
| Voltar ao começo | `caminho = NavigationPath()` |  |
| Título | `.navigationTitle("Minha Horta")` |  |
| Duas colunas no iPad | `NavigationSplitView { } detail: { }` |  |
| Abas | `TabView { Tab("Horta", systemImage: "leaf") { HortaView() } }` | iOS 18 |
| Folha por cima | `.sheet(item: $editando) { Editar(planta: $0) }` |  |
| Folha de meia altura | `.presentationDetents([.medium, .large])` |  |
| Tela cheia | `.fullScreenCover(isPresented: $mostrar) { }` |  |
| Pergunta com botões | `.confirmationDialog("Apagar?", isPresented: $apagando) { }` |  |
| Aviso | `.alert("Sem rede", isPresented: $falhou) { Button("Entendi") { } }` |  |
| Balão | `.popover(isPresented: $dica) { }` |  |
| Fechar daqui de dentro | `dismiss()` |  |

Mais: [NavigationStack](/conceitos/navigationstack-em-swift), [navegação com tipos](/conceitos/navegacao-com-tipos-em-swift), [folhas e alertas](/conceitos/sheets-e-alertas-em-swift), [TabView](/conceitos/tabview-em-swift), [duas colunas](/conceitos/navigationsplitview-no-ipad-em-swift).

## Barras, menus e busca

| Quero | Escreva | Desde |
| --- | --- | --- |
| Botão na barra | `.toolbar { ToolbarItem(placement: .primaryAction) { Button("Nova", systemImage: "plus") { } } }` |  |
| Separar grupos na barra | `ToolbarSpacer(.fixed)` | iOS 26 |
| Menu | `Menu("Mais", systemImage: "ellipsis") { }` |  |
| Menu ao segurar | `.contextMenu { }` |  |
| Campo de busca | `.searchable(text: $busca, prompt: "Nome da planta")` |  |
| Filtros da busca | `.searchScopes($filtro) { }` |  |

Mais: [barras e menus](/conceitos/barras-de-ferramentas-e-menus-em-swift), [busca](/conceitos/busca-na-lista-em-swift).

## Movimento e toque

| Quero | Escreva | Desde |
| --- | --- | --- |
| Animar uma mudança | `withAnimation(.snappy) { aberto.toggle() }` |  |
| Animar quando o valor mudar | `.animation(.smooth, value: dias)` |  |
| Como entra e sai | `.transition(.move(edge: .bottom).combined(with: .opacity))` |  |
| Número que rola | `.contentTransition(.numericText())` |  |
| Uma peça vira outra | `.matchedGeometryEffect(id: planta.id, in: espaco)` |  |
| Tela que nasce da foto | `.navigationTransition(.zoom(sourceID: planta.id, in: espaco))` | iOS 18 |
| Ícone que pula | `.symbolEffect(.bounce, value: regas)` |  |
| Em etapas | `.phaseAnimator([false, true]) { peca, alto in peca.scaleEffect(alto ? 1.1 : 1) }` |  |
| Toque | `.onTapGesture { regar() }` |  |
| Arrastar | `.gesture(DragGesture().onChanged { desvio = $0.translation })` |  |
| Vibração curta | `.sensoryFeedback(.success, trigger: regas)` |  |

Mais: [animações](/conceitos/animacoes-e-transicoes-em-swift), [em fases](/conceitos/animacoes-em-fases-e-por-quadros-chave-em-swift), [matchedGeometryEffect](/conceitos/matchedgeometryeffect-em-swift), [gestos](/conceitos/gestos-em-swift), [resposta tátil](/conceitos/resposta-tatil-em-swift).

## Desenhar e misturar

| Quero | Escreva |
| --- | --- |
| Forma pronta | `Circle().fill(.green)` |
| Desenho livre | `Canvas { contexto, tamanho in }` |
| Redesenhar com o tempo | `TimelineView(.animation) { momento in }` |
| Gráfico | `Chart(regas) { BarMark(x: .value("Dia", $0.dia), y: .value("Litros", $0.litros)) }` |
| Usar uma view do UIKit | `struct Mapa: UIViewRepresentable { }` |
| Pôr SwiftUI numa tela do UIKit | `UIHostingController(rootView: HortaView())` |

Mais: [Canvas](/conceitos/canvas-e-desenhos-proprios-em-swift), [Swift Charts](/conceitos/graficos-com-swift-charts), [shaders](/conceitos/shaders-com-metal-em-swift), [UIKit e SwiftUI juntos](/conceitos/uikit-e-swiftui-juntos).

## Para todo mundo usar

| Quero | Escreva |
| --- | --- |
| Dizer o que o ícone faz | `.accessibilityLabel("Regar o alecrim")` |
| Dizer o valor | `.accessibilityValue("7 dias sem água")` |
| Imagem de enfeite | `.accessibilityHidden(true)` |
| Ler o cartão de uma vez | `.accessibilityElement(children: .combine)` |
| Título de parte | `.accessibilityAddTraits(.isHeader)` |
| Medida que cresce com a letra | `@ScaledMetric private var icone = 24.0` |
| Menos movimento | `@Environment(\.accessibilityReduceMotion) private var menosMovimento` |
| Tema escuro? | `@Environment(\.colorScheme) private var tema` |

Área de toque de 44 por 44 pontos. Letra pelos estilos do sistema, e nunca com número fixo. Mais: [VoiceOver](/conceitos/acessibilidade-e-voiceover-em-swift), [letra e contraste](/conceitos/dynamic-type-e-contraste-em-swift), [reduzir movimento](/conceitos/reduzir-movimento-em-swift), [tradução](/conceitos/traducao-com-string-catalogs-em-swift).

## Está lento?

```ramos
A rolagem engasga
> É a montagem Debug | Meça em [Release, no aparelho](/conceitos/medir-em-aparelho-antigo-e-em-modo-release-em-swift), antes de mexer
> Refaz tudo a cada toque | Passe só o valor que a linha usa, e veja [quem redesenha](/conceitos/views-redesenhadas-a-toa-em-swift)
> São muitas linhas | `List` ou `LazyVStack`, com [identidade estável](/conceitos/identidade-das-views-em-swift)
> São fotos grandes | Reduza para o [tamanho do quadro](/conceitos/imagens-no-tamanho-certo-em-swift)
> Há conta pesada no `body` | Leve para [fora da thread principal](/conceitos/trabalho-pesado-fora-da-thread-principal-em-swift)
```

Para saber qual deles é, abra o [instrumento do SwiftUI](/conceitos/instrumento-do-swiftui).

## O que ficou para trás

| No lugar de | Escreva |
| --- | --- |
| `NavigationView` | `NavigationStack` ou `NavigationSplitView` |
| `ObservableObject`, `@Published`, `@StateObject` | `@Observable` e `@State` |
| `.foregroundColor(.red)` | `.foregroundStyle(.red)` |
| `.cornerRadius(12)` | `.clipShape(.rect(cornerRadius: 12))` |
| `.tabItem { }` | `Tab("Horta", systemImage: "leaf") { }`, do iOS 18 em diante |
| `.onChange(of: x) { novo in }` | `.onChange(of: x) { antes, novo in }` |
| `.animation(.default)` | `.animation(.default, value: x)` |
| `PreviewProvider` | `#Preview { }` |

> [!sim] Comece pela peça do sistema
>
> `List`, `Form` e `Button` já trazem VoiceOver, letra grande, tema escuro e o visual novo. A peça feita à mão precisa ganhar tudo isso, uma coisa por vez.

> [!sim] Quebre a tela em partes
>
> Passou de uma dobra da janela? Tire um pedaço para outra `struct`. Lê-se melhor e, muitas vezes, [redesenha menos](/conceitos/views-redesenhadas-a-toa-em-swift).

> [!nao] Não ponha `.id(UUID())` para “forçar a atualizar”
>
> A cada passada, a tela morre e nasce outra: some a rolagem, o texto digitado e a animação. O defeito está em outro lugar, em geral num valor que não é estado.

> [!atencao] O `body` roda quando o sistema quer
>
> Muitas vezes por segundo, ou nenhuma. Nada de pedido de rede, gravação ou contador ali dentro: isso vai no `.task`, no `.onChange` ou na ação do botão.
