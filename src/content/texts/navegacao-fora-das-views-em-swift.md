> [!definicao]
>
> Tirar a **navegação** das views é pôr a pergunta “para onde vamos agora?” num objeto próprio, que chamamos de **navegador** (em outros lugares, *router* ou *coordinator*). As telas avisam o que a pessoa fez. O navegador muda uma lista de destinos, e o SwiftUI desenha o que a lista diz.

> [!analogia] A guia da excursão com a bandeirinha
>
> No museu, os turistas olham os quadros. Nenhum deles tem o mapa. Quando alguém diz “terminei”, é a **guia**, com a bandeirinha, que resolve: próxima sala, café ou ônibus. Choveu? A guia muda o roteiro, e os turistas nem precisam saber. Se cada turista decidisse sozinho a próxima sala, bastaria fechar uma ala para o grupo **se perder**.

```animacao
guia-com-bandeirinha-sw
```

## Onde a navegação prende

```swift NovaPlanta.swift
import SwiftUI

struct NovaPlanta: View {
    @State private var modelo = NovaPlantaViewModel()

    var body: some View {
        NavigationLink("Continuar") {
            EscolherFoto(planta: modelo.rascunho) // esta tela conhece a próxima
        }
    }
}
```

Parece natural. O custo aparece depois: `NovaPlanta` conhece `EscolherFoto`, que conhece `CriarLembrete`. Para trocar a ordem, abrem-se três telas. Para usar `EscolherFoto` em outro lugar, ela vem com o lembrete a reboque. E nenhum teste responde “depois de salvar, vai para onde?”.

## Destinos são valores

O primeiro passo é escrever os destinos como dados. É a mesma ideia de [Navegação com tipos](/conceitos/navegacao-com-tipos-em-swift):

```swift Rota.swift
import Foundation

enum Rota: Hashable, Sendable {
    case planta(Int)
    case historico(planta: Int)
    case ajustes
}

enum Folha: Hashable, Identifiable, Sendable {      // o que abre por cima
    case novaRega(planta: Int)
    case entrar
    var id: Self { self }
}
```

## O navegador

Ele guarda o caminho, a folha aberta e responde a **fatos**:

```swift Navegador.swift
import Observation

@MainActor
@Observable
final class Navegador {
    var caminho: [Rota] = []
    var folha: Folha?
    private(set) var logado: Bool
    @ObservationIgnored private var guardada: Rota?

    init(logado: Bool) { self.logado = logado }

    // Fatos que as telas contam
    func tocouNaPlanta(_ id: Int) { caminho.append(.planta(id)) }
    func pediuNovaRega(_ id: Int) { folha = .novaRega(planta: id) }

    func guardouRega(_ id: Int) {
        folha = nil
        if caminho.last != .historico(planta: id) { caminho.append(.historico(planta: id)) }
    }

    func apagouPlanta(_ id: Int) {
        // some com tudo que era dela, onde quer que esteja na pilha
        if let i = caminho.firstIndex(where: { $0 == .planta(id) || $0 == .historico(planta: id) }) {
            caminho.removeSubrange(i...)
        }
    }

    // Links, notificações e atalhos: a mesma porta
    @discardableResult
    func abrir(_ endereco: URL) -> Bool {
        guard endereco.host() == "minhahorta.example" else { return false }
        let partes = endereco.pathComponents.filter { $0 != "/" }
        let rota: Rota
        switch (partes.first, partes.dropFirst().first.flatMap { Int($0) }, partes.count) {
        case ("plantas", let id?, 2): rota = .planta(id)
        case ("plantas", let id?, 3) where partes[2] == "historico": rota = .historico(planta: id)
        case ("ajustes", nil, 1): rota = .ajustes
        default: return false
        }
        ir(para: rota)
        return true
    }

    func entrou() {
        logado = true
        folha = nil
        if let rota = guardada { guardada = nil; ir(para: rota) }
    }

    private func ir(para rota: Rota) {
        guard logado || rota == .ajustes else {
            guardada = rota
            folha = .entrar
            return
        }
        folha = nil
        caminho = switch rota {
        case .historico(let id): [.planta(id), .historico(planta: id)]   // com o voltar certo
        default: [rota]
        }
    }
}
```

Duas regras que costumam se perder pelas telas agora têm endereço:

- **O voltar faz sentido.** Um link direto para o histórico põe a planta por baixo. Quem toca em voltar cai nela, e não na tela inicial.
- **O destino espera o login.** Sem conta, o link abre a entrada e guarda para onde a pessoa ia.

## O roteiro inteiro, sem tela

```swift main.swift
let navegador = Navegador(logado: false)
@MainActor func mostrar(_ nota: String) {
    print(nota, "->", navegador.caminho, "| folha:", navegador.folha.map { "\($0)" } ?? "nenhuma")
}

navegador.abrir(URL(string: "https://minhahorta.example/plantas/7/historico")!)
mostrar("link, sem conta")
navegador.entrou()
mostrar("entrou")
navegador.caminho.removeLast()
mostrar("voltou")
navegador.pediuNovaRega(7)
mostrar("pediu nova rega")
navegador.guardouRega(7)
mostrar("guardou a rega")
navegador.apagouPlanta(7)
mostrar("apagou a planta")
print("link de outro site:", navegador.abrir(URL(string: "https://outro.example/plantas/7")!))
print("link torto:", navegador.abrir(URL(string: "https://minhahorta.example/plantas/sete")!))
```

```text
link, sem conta -> [] | folha: entrar
entrou -> [main.Rota.planta(7), main.Rota.historico(planta: 7)] | folha: nenhuma
voltou -> [main.Rota.planta(7)] | folha: nenhuma
pediu nova rega -> [main.Rota.planta(7)] | folha: novaRega(planta: 7)
guardou a rega -> [main.Rota.planta(7), main.Rota.historico(planta: 7)] | folha: nenhuma
apagou a planta -> [] | folha: nenhuma
link de outro site: false
link torto: false
```

Repare na linha “apagou a planta”: a planta **e** o histórico dela saíram da pilha. Sem isso, a pessoa voltaria para a tela de algo que não existe mais.

## Ligar no SwiftUI

Só uma vista conhece todas as telas, a que monta a pilha:

```swift RaizDaHorta.swift
import SwiftUI

struct RaizDaHorta: View {
    @State private var navegador = Navegador(logado: false)

    var body: some View {
        NavigationStack(path: $navegador.caminho) {
            ListaDePlantas(aoTocar: navegador.tocouNaPlanta)
                .navigationDestination(for: Rota.self) { rota in
                    switch rota {
                    case .planta(let id):
                        DetalheDaPlanta(id: id,
                                        aoPedirRega: { navegador.pediuNovaRega(id) },
                                        aoApagar: { navegador.apagouPlanta(id) })
                    case .historico(let id): Historico(planta: id)
                    case .ajustes: Ajustes()
                    }
                }
        }
        .sheet(item: $navegador.folha) { folha in
            switch folha {
            case .novaRega(let id): AnotarRega(planta: id, aoGuardar: { navegador.guardouRega(id) })
            case .entrar: TelaDeEntrada(aoEntrar: navegador.entrou)
            }
        }
        .onOpenURL { navegador.abrir($0) }
    }
}
```

`ListaDePlantas` recebe uma [closure](/conceitos/closures-em-swift) chamada `aoTocar`. Ela não importa a `Rota`, nem o navegador, nem a tela de detalhe. Pode ser usada no iPad, num preview ou numa busca, com outro destino.

E o `$navegador.caminho` funciona nos dois sentidos: quando a pessoa **arrasta** para voltar, o SwiftUI tira o último item da lista. Por isso o `caminho` não é `private(set)`.

## Fluxos com vários passos

Cadastrar uma planta tem três passos, e um deles é opcional. A ordem é uma decisão, e cabe numa função:

```swift main.swift
struct Rascunho { var nome = ""; var temCamera = true; var querLembrete = false }

enum Passo { case nome, foto, lembrete, pronto }

func proximo(depoisDe passo: Passo, _ rascunho: Rascunho) -> Passo {
    switch passo {
    case .nome: rascunho.temCamera ? .foto : proximo(depoisDe: .foto, rascunho)
    case .foto: rascunho.querLembrete ? .lembrete : .pronto
    case .lembrete, .pronto: .pronto
    }
}

func roteiro(_ rascunho: Rascunho) -> String {
    var passos = [Passo.nome]
    while passos.last != .pronto { passos.append(proximo(depoisDe: passos.last!, rascunho)) }
    return passos.map { "\($0)" }.joined(separator: " > ")
}
print(roteiro(Rascunho(temCamera: true, querLembrete: true)))
print(roteiro(Rascunho(temCamera: false, querLembrete: false)))
```

```text
nome > foto > lembrete > pronto
nome > pronto
```

Pôr a foto antes do nome, ou pular o lembrete no iPad, muda **esta** função. As telas continuam iguais.

## Quando isso é demais

| O aplicativo | Navegação |
| --- | --- |
| Três telas, sem link | `NavigationLink(value:)` direto |
| Links, notificações, login no meio | Um navegador |
| Abas independentes | Um navegador **por aba**, e um pequeno por cima que troca de aba |
| Vários [pacotes de funcionalidade](/conceitos/pacotes-por-funcionalidade-em-swift) | Cada pacote conta fatos, e o aplicativo decide os destinos |

> [!sim] O fato no passado
>
> `guardouRega`, `apagouPlanta`, `entrou`. Se o método se chama `irParaHistorico`, a tela já decidiu, e o navegador virou só um atalho.

> [!nao] O navegador não carrega dados
>
> Ele guarda `planta(7)`, o número, e não a `Planta` inteira. O número continua valendo se a planta mudar, cabe num link e pode ser [guardado para a próxima abertura](/conceitos/guardar-e-restaurar-a-navegacao-em-swift).

> [!atencao] Confira o destino antes de mostrar
>
> Um link pode apontar para uma planta apagada há um mês. O navegador aceita, e a tela de detalhe precisa de um estado “não encontramos esta planta”, com um caminho de volta.
