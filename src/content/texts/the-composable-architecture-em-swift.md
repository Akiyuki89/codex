> [!definicao]
>
> A **Composable Architecture**, ou **TCA**, é uma biblioteca de código aberto da Point-Free para construir aplicativos em Swift. Ela transforma o [fluxo em um sentido](/conceitos/estado-e-eventos-da-tela-em-swift) numa regra que vale para tudo: **estado**, **ações**, um **redutor** que muda o estado e uma **loja** que faz a roda girar.

> [!analogia] O livro-caixa do clube
>
> No clube, ninguém mexe no dinheiro da gaveta e pronto. Cada fato vira uma **linha** no livro: “entrou mensalidade”, “pagou a luz”. Só a **tesoureira** calcula o novo saldo, sempre do mesmo jeito. Quando a linha pede algo de fora, como cobrar um sócio, ela **despacha o recado**, e a resposta volta como outra linha. No fim do mês, o fiscal lê linha por linha e confere **cada** saldo. Falta uma? Ele não assina.

```animacao
livro-caixa-do-clube-sw
```

## As quatro peças

| Peça | O que é | No clube |
| --- | --- | --- |
| **Estado** (`State`) | Uma `struct` com tudo que a tela mostra | O saldo |
| **Ação** (`Action`) | Um `enum` com tudo que pode acontecer | A linha do livro |
| **Redutor** (`Reducer`) | Muda o estado e devolve o trabalho a fazer | A tesoureira |
| **Loja** (`Store`) | Recebe ações, roda o redutor e o trabalho | O livro em si |

## Uma miniatura que funciona

Antes da biblioteca, vamos montar a ideia em poucas linhas, com os nomes em português. Isto **não** é o código da TCA: é um modelo para entender o motor.

```swift MiniLoja.swift
import Observation

/// Trabalho para depois. Pode devolver ações.
struct Efeito<Acao: Sendable>: Sendable {
    let rodar: (@Sendable (_ enviar: @Sendable (Acao) async -> Void) async -> Void)?
    static var nenhum: Self { Efeito(rodar: nil) }
}

protocol Redutor: Sendable {
    associatedtype Estado: Sendable
    associatedtype Acao: Sendable
    func reduzir(_ estado: inout Estado, _ acao: Acao) -> Efeito<Acao>
}

@MainActor
@Observable
final class Loja<R: Redutor> {
    private(set) var estado: R.Estado
    @ObservationIgnored private let redutor: R

    init(_ estado: R.Estado, _ redutor: R) {
        self.estado = estado
        self.redutor = redutor
    }

    func enviar(_ acao: R.Acao) async {
        let efeito = redutor.reduzir(&estado, acao)
        await efeito.rodar? { [weak self] resposta in await self?.enviar(resposta) }
    }
}
```

A loja faz sempre o mesmo ciclo: ação entra, estado muda, trabalho roda, e a resposta entra **como outra ação**. Ninguém de fora escreve no `estado`.

Agora um recurso de verdade, a rega com contagem regressiva para desfazer:

```swift RegaRedutor.swift
struct RegaRedutor: Redutor {
    struct Estado: Equatable, Sendable {
        var regadas: Set<Int> = []
        var desfazer: Int?          // a planta que ainda dá para desfazer
        var aviso: String?
    }
    enum Acao: Equatable, Sendable {
        case tocouRegar(Int)
        case tocouDesfazer
        case prazoAcabou(Int)
        case guardou
        case falhou(Int)
    }

    let esperar: @Sendable () async -> Void
    let guardar: @Sendable (Int) async -> Bool

    func reduzir(_ estado: inout Estado, _ acao: Acao) -> Efeito<Acao> {
        switch acao {
        case .tocouRegar(let id):
            estado.regadas.insert(id)
            estado.desfazer = id
            estado.aviso = nil
            return Efeito { [esperar] enviar in
                await esperar()
                await enviar(.prazoAcabou(id))
            }

        case .tocouDesfazer:
            if let id = estado.desfazer { estado.regadas.remove(id) }
            estado.desfazer = nil
            return .nenhum

        case .prazoAcabou(let id):
            guard estado.regadas.contains(id) else { return .nenhum }     // a pessoa desfez
            if estado.desfazer == id { estado.desfazer = nil }
            return Efeito { [guardar] enviar in
                await enviar(await guardar(id) ? .guardou : .falhou(id))
            }

        case .guardou:
            return .nenhum

        case .falhou(let id):
            estado.regadas.remove(id)
            estado.aviso = "A rega não foi guardada."
            return .nenhum
        }
    }
}
```

```swift main.swift
let loja = Loja(RegaRedutor.Estado(), RegaRedutor(esperar: { }, guardar: { $0 != 9 }))
await loja.enviar(.tocouRegar(7))
print(loja.estado)
await loja.enviar(.tocouRegar(9))        // esta falha no servidor
print(loja.estado)
```

```text
Estado(regadas: Set([7]), desfazer: nil, aviso: nil)
Estado(regadas: Set([7]), desfazer: nil, aviso: Optional("A rega não foi guardada."))
```

A planta 7 ficou. A 9 entrou, falhou e **saiu**, com o aviso. Toda essa história está no redutor, num lugar só.

## O teste que confere cada linha

O que mais atrai na TCA é o `TestStore`. Ele não olha só o final: cobra **cada mudança** e **cada ação** que chegou. A miniatura dele:

```swift LojaDeTeste.swift
@MainActor
final class LojaDeTeste<R: Redutor> where R.Estado: Equatable, R.Acao: Equatable {
    private var estado: R.Estado
    private let redutor: R
    private var chegaram: [R.Acao] = []
    private(set) var queixas: [String] = []

    init(_ estado: R.Estado, _ redutor: R) { self.estado = estado; self.redutor = redutor }

    func enviar(_ acao: R.Acao, _ espero: (inout R.Estado) -> Void = { _ in }) async {
        var previsto = estado
        espero(&previsto)
        let efeito = redutor.reduzir(&estado, acao)
        if estado != previsto { queixas.append("\(acao): esperava \(previsto), veio \(estado)") }
        await efeito.rodar? { [weak self] nova in await self?.anotar(nova) }
    }

    func receber(_ acao: R.Acao, _ espero: (inout R.Estado) -> Void = { _ in }) async {
        guard chegaram.first == acao else { queixas.append("não chegou \(acao)"); return }
        chegaram.removeFirst()
        await enviar(acao, espero)
    }

    func terminar() -> [String] { queixas + chegaram.map { "sobrou sem conferir: \($0)" } }
    private func anotar(_ acao: R.Acao) { chegaram.append(acao) }
}
```

```swift main.swift
let redutor = RegaRedutor(esperar: { }, guardar: { _ in true })

let completo = LojaDeTeste(RegaRedutor.Estado(), redutor)
await completo.enviar(.tocouRegar(7)) { $0.regadas = [7]; $0.desfazer = 7 }
await completo.receber(.prazoAcabou(7)) { $0.desfazer = nil }
await completo.receber(.guardou)
print("completo:", completo.terminar())

let distraido = LojaDeTeste(RegaRedutor.Estado(), redutor)
await distraido.enviar(.tocouRegar(7)) { $0.regadas = [7] }
for queixa in distraido.terminar() { print("distraído:", queixa) }
```

```text
completo: []
distraído: tocouRegar(7): esperava Estado(regadas: Set([7]), desfazer: nil, aviso: nil), veio Estado(regadas: Set([7]), desfazer: Optional(7), aviso: nil)
distraído: sobrou sem conferir: prazoAcabou(7)
```

O segundo teste esqueceu duas coisas: o `desfazer` que mudou junto e a ação que chegou depois. Um teste comum passaria. Este **reclama das duas**.

## O mesmo recurso, com a biblioteca

Na TCA de verdade, as [macros](/conceitos/macros-em-swift) `@Reducer` e `@ObservableState` escrevem a cola. O desenho é o mesmo:

```swift RegaFeature.swift
import ComposableArchitecture

@Reducer
struct RegaFeature {
    @ObservableState
    struct State: Equatable {
        var regadas: Set<Int> = []
        var desfazer: Int?
        var aviso: String?
    }

    enum Action {
        case tocouRegar(Int)
        case tocouDesfazer
        case prazoAcabou(Int)
        case resposta(Int, Bool)
    }

    enum CancelID: Hashable { case prazo(Int) }

    @Dependency(\.continuousClock) var relogio
    let guardar: @Sendable (Int) async -> Bool

    var body: some Reducer<State, Action> {
        Reduce { state, action in
            switch action {
            case .tocouRegar(let id):
                state.regadas.insert(id)
                state.desfazer = id
                state.aviso = nil
                return .run { [relogio] send in
                    try await relogio.sleep(for: .seconds(5))
                    await send(.prazoAcabou(id))
                }
                .cancellable(id: CancelID.prazo(id), cancelInFlight: true)

            case .tocouDesfazer:
                guard let id = state.desfazer else { return .none }
                state.regadas.remove(id)
                state.desfazer = nil
                return .cancel(id: CancelID.prazo(id))

            case .prazoAcabou(let id):
                if state.desfazer == id { state.desfazer = nil }
                return .run { [guardar] send in await send(.resposta(id, guardar(id))) }

            case .resposta(let id, let deuCerto):
                if !deuCerto {
                    state.regadas.remove(id)
                    state.aviso = "A rega não foi guardada."
                }
                return .none
            }
        }
    }
}
```

Duas ferramentas não existiam na miniatura. **`.cancellable(id:)`** dá um nome ao trabalho, para que `.cancel(id:)` o interrompa. Na miniatura, regar, desfazer e regar de novo deixaria **dois** prazos correndo. Aqui, o segundo cancela o primeiro. E **`@Dependency`** entrega o relógio, trocável no teste.

A tela lê a loja e manda ações:

```swift TelaDeRegas.swift
import ComposableArchitecture
import SwiftUI

struct TelaDeRegas: View {
    let store: StoreOf<RegaFeature>

    var body: some View {
        List([7, 9, 12], id: \.self) { id in
            Button("Vaso \(id)", systemImage: store.regadas.contains(id) ? "checkmark" : "drop") {
                store.send(.tocouRegar(id))
            }
        }
        .safeAreaInset(edge: .bottom) {
            if store.desfazer != nil {
                Button("Desfazer") { store.send(.tocouDesfazer) }
            }
        }
    }
}
```

E o teste, com um relógio que só anda quando mandamos:

```swift RegaFeatureTests.swift
import ComposableArchitecture
import Testing

@MainActor
struct RegaFeatureTests {
    @Test func regaEGuarda() async {
        let relogio = TestClock()
        let store = TestStore(initialState: RegaFeature.State()) {
            RegaFeature(guardar: { _ in true })
        } withDependencies: {
            $0.continuousClock = relogio
        }

        await store.send(.tocouRegar(7)) {
            $0.regadas = [7]
            $0.desfazer = 7
        }
        await relogio.advance(by: .seconds(5))
        await store.receive(\.prazoAcabou) { $0.desfazer = nil }
        await store.receive(\.resposta)
    }
}
```

## Juntar recursos

O nome “composable” vem daqui: um redutor grande encaixa pequenos. `Scope` diz qual pedaço do estado e quais ações pertencem ao filho:

```swift HortaFeature.swift
import ComposableArchitecture

@Reducer
struct HortaFeature {
    @ObservableState
    struct State: Equatable {
        var regas = RegaFeature.State()
        var ajustes = AjustesFeature.State()
    }
    enum Action {
        case regas(RegaFeature.Action)
        case ajustes(AjustesFeature.Action)
    }
    var body: some ReducerOf<Self> {
        Scope(state: \.regas, action: \.regas) { RegaFeature(guardar: { _ in true }) }
        Scope(state: \.ajustes, action: \.ajustes) { AjustesFeature() }
    }
}
```

O pai enxerga as ações do filho e pode reagir a elas, sem que o filho saiba que tem pai.

## Vale a pena?

| A favor | Contra |
| --- | --- |
| Todo recurso tem a mesma forma: quem entra na equipe acha tudo | Curva de aprendizado de semanas |
| Testes que cobram cada passo | Muito código para uma tela simples |
| Efeitos com nome, canceláveis | Atravessa o aplicativo: sair é caro |
| Mantida e documentada há anos | Versões grandes pedem migração |

Em dezembro de 2026, a versão é a **1.27.1**. Ela pede iOS 16 e as ferramentas do Swift 6.4, e já traz avisos opcionais que preparam para a 2.0. Se vai começar agora, leia o guia de migração do projeto antes, para não nascer com o jeito que está saindo.

Uma regra honesta: se o [enum com eventos](/conceitos/estado-e-eventos-da-tela-em-swift) resolve as suas telas, fique com ele. A biblioteca compensa quando há muitas telas com efeitos que se cruzam **e** uma equipe disposta a seguir a mesma forma.

> [!sim] Faça um recurso só, primeiro
>
> A `Store` cabe dentro de um aplicativo comum. Escolha a tela com mais idas e vindas, faça nela, escreva os testes e então decida com a equipe.

> [!nao] Ação não é método
>
> `store.send(.definirRegadas([7]))` é um `set` fantasiado. A ação conta o que a pessoa fez, `tocouRegar`, e o redutor decide o que isso significa.

> [!atencao] Regra continua no domínio
>
> O redutor coordena a tela. “Está com sede?” segue sendo uma função da `Planta`, que o widget também usa. Se a regra só existe dentro de um `Reduce`, ela ficou presa na biblioteca.
