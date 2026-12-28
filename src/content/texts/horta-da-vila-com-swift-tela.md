> [!definicao]
>
> Chegou uma rega de longe, e a lista tem trezentos vasos. O jeito comum é ler tudo de novo, montar trezentas frases e entregar uma lista nova. O SwiftUI compara as trezentas para descobrir que **uma** mudou. Aqui, a notícia já vem com **endereço**: o vaso 8 mudou. Só a linha dele é refeita.

> [!analogia] O painel de partidas
>
> No saguão do aeroporto, um painel antigo mostra sessenta voos em plaquinhas que giram. O voo 212 muda de portão, e só a plaquinha **dele** faz *clac*. As outras ficam paradas. Se o painel inteiro girasse a cada mudança, seria barulho o dia todo, e ninguém acharia o próprio voo.

```animacao
painel-de-partidas-sw
```

## Os modelos

```swift Sources/Tela/PainelModel.swift
import Aplicacao
import Dominio
import Observation

/// Uma linha da tela. Quando muda, só ela é redesenhada.
@MainActor @Observable
public final class LinhaModel: Identifiable {
    public let id: String
    public private(set) var nome = ""
    public private(set) var recado = ""
    public private(set) var urgencia = 0
    init(id: String) { self.id = id }

    /// Escrever um valor igual ao que já está não avisa ninguém: o `@Observable` compara antes.
    func mostrar(_ vaso: Vaso, hoje: Int, nomes: [Autor: String]) {
        nome = vaso.nome?.valor ?? ""
        switch vaso.situacao(hoje: hoje) {
        case .encharcado(let quem):
            let lista = quem.map { nomes[$0] ?? "alguém" }.sorted().joined(separator: " e ")
            (recado, urgencia) = ("Já regado hoje por \(lista)", 0)
        case .emDia(let faltam):
            (recado, urgencia) = (faltam == 1 ? "Regar amanhã" : "Regar em \(faltam) dias", 0)
        case .comSede(0):
            (recado, urgencia) = ("Regar hoje", 1)
        case .comSede(let atraso):
            (recado, urgencia) = ("Atrasado há \(atraso) \(atraso == 1 ? "dia" : "dias")", atraso + 1)
        }
    }
}

@MainActor @Observable
public final class PainelModel {
    public private(set) var linhas: [LinhaModel] = []
    public private(set) var aviso: String?
    @ObservationIgnored private var porID: [String: LinhaModel] = [:]
    @ObservationIgnored private let caderno: Caderno
    @ObservationIgnored private let passar: @Sendable () async throws -> Void
    @ObservationIgnored private let hoje: @Sendable () -> Int
    @ObservationIgnored private let nomes: @Sendable () -> [Autor: String]

    public init(caderno: Caderno, nomes: @escaping @Sendable () -> [Autor: String], hoje: @escaping @Sendable () -> Int,
                passar: @escaping @Sendable () async throws -> Void) {
        (self.caderno, self.nomes, self.hoje, self.passar) = (caderno, nomes, hoje, passar)
    }

    /// Vive enquanto a tela viver. Depois da primeira leitura, só chegam os vasos que mudaram.
    public func acompanhar() async {
        let mudancas = await caderno.mudancas()
        await conferirTudo()
        for await vasos in mudancas { atualizar(vasos, await caderno.horta) }
    }

    /// Ao voltar para a frente: o dia pode ter virado. Quem não mudou não é redesenhado.
    public func conferirTudo() async {
        let horta = await caderno.horta
        atualizar(Set(horta.vasos.keys), horta)
    }

    public func fazer(_ pedido: Pedido) async {
        do {
            try await caderno.anotar(pedido)
            aviso = nil
        } catch let recusa as Recusa {
            aviso = switch recusa {
            case .vasoNaoExiste: "Este vaso não está mais na horta."
            case .nadaParaRiscar: "Só dá para desfazer a sua última rega."
            case .nomeInvalido, .ritmoInvalido, .textoInvalido: "Confira o que você escreveu."
            }
        } catch {
            aviso = "Não deu para gravar. Tente de novo."
        }
        await sincronizar()
    }

    /// Falta de internet não é erro para a pessoa: a página está guardada e vai depois.
    public func sincronizar() async { try? await passar() }

    private func atualizar(_ ids: Set<String>, _ horta: Horta) {
        let hoje = hoje(), nomes = nomes()
        for id in ids {
            guard let vaso = horta.vaso(id) else { porID[id] = nil; continue }
            let linha = porID[id] ?? LinhaModel(id: id)
            linha.mostrar(vaso, hoje: hoje, nomes: nomes)
            porID[id] = linha
        }
        let ordem = porID.values.sorted { ($1.urgencia, $0.nome, $0.id) < ($0.urgencia, $1.nome, $1.id) }
        if ordem.map(\.id) != linhas.map(\.id) { linhas = ordem }
    }
}
```

O que olhar:

- **`LinhaModel` é uma classe `@Observable`.** A view anota quais campos leu. Mudou o `recado` do vaso 8? Só quem leu **aquele** recado é refeito. A explicação completa está em [views redesenhadas à toa](/conceitos/views-redesenhadas-a-toa-em-swift).
- **O mesmo objeto é reaproveitado.** `porID` guarda a linha de cada vaso. Criar um objeto novo obrigaria a trocar a lista inteira para mudar uma frase.
- **`linhas` só é trocada quando a ordem muda.** Mudar um nome no meio da lista não encosta nela, a não ser que ele troque de lugar.
- **`conferirTudo`** existe por causa da meia-noite. O aplicativo ficou aberto na mesa, e “Regar amanhã” virou mentira sem que ninguém tocasse em nada.

Não há `import SwiftUI` aqui. `Observation` faz parte do Swift e existe no Linux, então os modelos são testados junto com o resto.

### O que a pessoa lê

A **recusa** vira uma frase com o que dá para fazer. Já a falta de internet é **engolida** de propósito, em `sincronizar`. Para quem está no quintal, a rega está feita e guardada. Um alerta vermelho a cada toque só ensinaria a pessoa a ignorar alertas.

As frases do diário ficam em uma extensão da página:

```swift Sources/Tela/Frases.swift
import Dominio

extension Anotacao {
    /// A linha do diário, em português.
    public func frase(_ nomes: [Autor: String]) -> String {
        let quem = nomes[autor] ?? "Alguém"
        return switch acao {
        case .plantou(_, let nome, let cada): "\(quem) plantou \(nome), para regar \(ritmo(cada))"
        case .regou: "\(quem) regou"
        case .riscouRega: "\(quem) desfez a última rega"
        case .renomeou(_, let nome): "\(quem) mudou o nome para \(nome)"
        case .mudouRitmo(_, let cada): "\(quem) mudou para regar \(ritmo(cada))"
        case .anotou(_, let texto): "\(quem): \(texto)"
        case .arrancou: "\(quem) arrancou"
        }
    }
}

private func ritmo(_ dias: Int) -> String { dias == 1 ? "todo dia" : "a cada \(dias) dias" }
```

São frases em português direto no código. Para outro idioma, o caminho é o [String Catalog](/conceitos/traducao-com-string-catalogs-em-swift).

## A prova

O teste usa a mesma ferramenta que o SwiftUI usa por dentro, `withObservationTracking`. Ela avisa quando algo que foi lido muda. Montamos trezentas linhas, mudamos um vaso e contamos os avisos:

```swift Tests/HortaTests/TelaTests.swift
@Test("uma rega de longe mexe em uma linha, e não na lista") func umaLinha() async throws {
    let (painel, caderno) = try await painel(plantas: 300)
    let redesenhadas = Mutex(0), lista = Mutex(0)
    for linha in painel.linhas {
        withObservationTracking { _ = (linha.nome, linha.recado) } onChange: { redesenhadas.withLock { $0 += 1 } }
    }
    withObservationTracking { _ = painel.linhas } onChange: { lista.withLock { $0 += 1 } }

    let alvo = painel.linhas[7]
    try await caderno.anotar(.mudarRitmo(alvo.id, cada: 9))
    try await esperar { alvo.recado == "Regar em 9 dias" }
    #expect(redesenhadas.withLock { $0 } == 1)
    #expect(lista.withLock { $0 } == 0)
}
```

Uma linha avisou, e a lista, nenhuma vez. Outro teste confere que voltar ao aplicativo **sem novidade** não avisa ninguém, embora `conferirTudo` escreva em todas as linhas. O `@Observable` compara antes de avisar, e um valor igual fica quieto. Conferimos isso com o Swift 6.4.4.

O que o teste conta são **avisos**, e não quadros na tela. Quantos milissegundos cada linha leva só se vê no [Instruments](/conceitos/instrumento-do-swiftui), com um iPhone.

## As telas

Daqui em diante, é SwiftUI. Estes arquivos **não rodaram**: a sintaxe foi conferida pelo compilador, e os nomes, na documentação da Apple.

```swift App/PainelView.swift
import Dominio
import SwiftUI
import Tela

struct PainelView: View {
    let casa: Portaria.Casa
    @State private var plantando = false

    var body: some View {
        NavigationStack {
            List(casa.painel.linhas) { linha in
                NavigationLink(value: linha.id) { LinhaView(linha: linha) { fazer(.regar(linha.id)) } }
                    .swipeActions {
                        Button("Desfazer rega", systemImage: "arrow.uturn.backward") { fazer(.riscarRega(linha.id)) }
                    }
            }
            .overlay {
                if casa.painel.linhas.isEmpty {
                    ContentUnavailableView("Nenhum vaso ainda", systemImage: "leaf", description: Text("Plante o primeiro."))
                }
            }
            .refreshable { await casa.painel.sincronizar() }
            .safeAreaInset(edge: .bottom) {
                if let aviso = casa.painel.aviso { Text(aviso).padding() }
            }
            .navigationTitle("Horta da vila")
            .navigationDestination(for: String.self) { VasoView(id: $0, casa: casa) }
            .toolbar {
                ToolbarItem(placement: .primaryAction) { Button("Plantar", systemImage: "plus") { plantando = true } }
                ToolbarItem(placement: .topBarLeading) {
                    if casa.souZeladora { NavigationLink("Vizinhos") { VizinhosView(casa: casa) } }
                }
            }
            .sheet(isPresented: $plantando) { PlantarView { fazer($0) } }
        }
        .task { await casa.painel.acompanhar() }               // termina sozinha quando a tela sai
    }

    private func fazer(_ pedido: Pedido) { Task { await casa.painel.fazer(pedido) } }
}

/// Lê só o modelo da própria linha. É isto que segura o redesenho.
struct LinhaView: View {
    let linha: LinhaModel
    let regar: () -> Void

    var body: some View {
        HStack {
            VStack(alignment: .leading) {
                Text(linha.nome).font(.headline)
                Text(linha.recado).font(.subheadline).foregroundStyle(linha.urgencia > 0 ? .primary : .secondary)
            }
            Spacer()
            Button("Regar \(linha.nome)", systemImage: "drop.fill", action: regar)
                .labelStyle(.iconOnly)
                .buttonStyle(.borderless)                      // sem isto, a linha inteira viraria o botão
        }
    }
}

struct PlantarView: View {
    let plantar: (Pedido) -> Void
    @Environment(\.dismiss) private var fechar
    @State private var nome = ""
    @State private var cada = 3

    var body: some View {
        NavigationStack {
            Form {
                TextField("Nome da planta", text: $nome)
                Stepper("Regar a cada \(cada) dias", value: $cada, in: 1...60)
            }
            .navigationTitle("Vaso novo")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancelar") { fechar() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Plantar") { plantar(.plantar(nome: nome, cada: cada)); fechar() }.disabled(nome.isEmpty)
                }
            }
        }
    }
}

/// O diário do vaso: quem fez o quê.
struct VasoView: View {
    let id: String
    let casa: Portaria.Casa
    @Environment(\.dismiss) private var fechar
    @State private var paginas: [Anotacao] = []
    @State private var recado = ""
    @State private var arrancando = false

    var body: some View {
        List {
            Section {
                TextField("Escrever no diário", text: $recado, axis: .vertical)
                Button("Guardar") { fazer(.escrever(id, texto: recado)); recado = "" }.disabled(recado.isEmpty)
            }
            Section("Diário") {
                ForEach(paginas) { Text($0.frase(casa.vila.nomes)) }
            }
            Button("Arrancar o vaso", role: .destructive) { arrancando = true }
        }
        .navigationTitle(casa.painel.linhas.first { $0.id == id }?.nome ?? "")
        .confirmationDialog("Arrancar para a vila inteira?", isPresented: $arrancando, titleVisibility: .visible) {
            Button("Arrancar", role: .destructive) { fazer(.arrancar(id)); fechar() }
        }
        .task {
            let mudancas = await casa.vila.caderno.mudancas()
            await ler()
            for await vasos in mudancas where vasos.contains(id) { await ler() }
        }
    }

    private func ler() async { paginas = (try? await casa.vila.caderno.diario(do: id)) ?? [] }
    private func fazer(_ pedido: Pedido) { Task { await casa.painel.fazer(pedido) } }
}
```

O que olhar:

- **`LinhaView` recebe o modelo**, e não os textos. Se a `PainelView` lesse `linha.recado` para passar adiante, ela é que ficaria presa àquele campo, e o corpo da lista inteira rodaria de novo.
- **O botão tem nome completo.** “Regar Hortelã” não aparece, por causa do `labelStyle(.iconOnly)`, e é o que o [VoiceOver](/conceitos/acessibilidade-e-voiceover-em-swift) lê. Trezentos botões chamados só “Regar” não ajudariam ninguém.
- **`.task` termina com a tela.** O `for await` do diário é cancelado, e o caderno esquece aquele ouvinte.
- **Arrancar pede confirmação**, porque vale para a vila toda. Regar não pede, porque dá para desfazer com um gesto.

Quem ainda não tem vila vê a entrada. E a zeladora vê a tela dos vizinhos:

```swift App/EntradaView.swift
import Dominio
import Infra
import SwiftUI

/// Antes de ter uma vila: fundar uma, ou mostrar o crachá e ler o convite.
struct EntradaView: View {
    let portaria: Portaria
    @State private var nome = ""
    @State private var eu: Identidade?
    @State private var falhou = false

    var body: some View {
        Form {
            TextField("Seu nome", text: $nome)
            Section("Ninguém tem ainda?") {
                Button("Fundar a vila") {
                    tentar { try await portaria.fundar(nome: nome, endereco: endereco) }
                }
                .disabled(nome.isEmpty)
            }
            Section("Um vizinho já tem?") {
                if let eu {
                    QRView(valor: eu.cracha)
                    Text("Peça para a zeladora ler este código. Depois, leia o dela.")
                    LeitorView { (convite: Convite) in tentar { try await portaria.entrar(convite) } }.frame(height: 260)
                } else {
                    Button("Mostrar o meu crachá") { tentar { eu = try portaria.apresentar(nome: nome) } }
                        .disabled(nome.isEmpty)
                }
            }
        }
        .alert("Não deu certo. Tente de novo.", isPresented: $falhou) {}
    }

    private var endereco: URL {
        URL(string: Bundle.main.object(forInfoDictionaryKey: "EnderecoDaCaixa") as? String ?? "")!
    }
    private func tentar(_ f: @escaping @MainActor () async throws -> Void) {
        Task { do { try await f() } catch { falhou = true } }
    }
}

/// Só a zeladora vê: quem entra, quem sai e o convite.
struct VizinhosView: View {
    let casa: Portaria.Casa
    @State private var nomes: [Autor: String] = [:]
    @State private var falhou = false

    var body: some View {
        List {
            Section("Convite") {
                QRView(valor: casa.convite)
                LeitorView { (cracha: Cracha) in mudar { try await casa.vila.receberVizinho(cracha) } }.frame(height: 260)
            }
            Section("Vizinhos") {
                ForEach(nomes.keys.sorted(), id: \.self) { autor in
                    Text(nomes[autor] ?? "").swipeActions {
                        if autor != casa.eu.cracha.autor {
                            Button("Despedir", role: .destructive) { mudar { try await casa.vila.despedir(autor) } }
                        }
                    }
                }
            }
            if nomes.isEmpty {                                 // faltou internet na hora de fundar
                Button("Terminar de fundar a vila") { mudar { try await casa.vila.fundar() } }
            }
        }
        .navigationTitle("Vizinhos")
        .onAppear { nomes = casa.vila.nomes }
        .alert("Sem internet, a vila não muda. Tente de novo.", isPresented: $falhou) {}
    }

    private func mudar(_ f: @escaping @MainActor () async throws -> Void) {
        Task {
            do { try await f() } catch { falhou = true }
            nomes = casa.vila.nomes
        }
    }
}
```

Os dois mostram um código e leem o do outro. Repare que nenhuma tela fala em chave, versão ou quadro novo. A pessoa **convida** e **despede**, e o cofre faz o resto.

**Entrar na vila, com dois iPhones lado a lado**

```fluxo
A Bia digita o nome e mostra o crachá
A Zélia lê o crachá | o quadro novo é publicado
A Bia lê o convite no iPhone da Zélia
O carteiro da Bia busca a horta desde o começo
```

> [!nao] Um modelo com `[Vaso]` publicado
>
> `var vasos: [Vaso]` em um só modelo é o começo de quase todo mundo. Qualquer rega troca o array, e toda view que lê o array é refeita. Com trinta vasos, ninguém nota. O remendo costuma ser espalhar `Equatable` pelas views, e a causa continua lá.

> [!atencao] Vale para listas grandes
>
> Um objeto por linha é mais código e mais um dicionário para manter em dia. Em uma lista de vinte itens, que muda quando a pessoa toca, um array comum é mais claro. E falta coisa na tela: foto do vaso, busca, iPad em [duas colunas](/conceitos/navigationsplitview-no-ipad-em-swift). Deixamos de fora para caber no artigo.
