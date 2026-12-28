> [!definicao]
>
> O **estado** é tudo que a tela precisa saber para se desenhar **agora**: carregando, com a lista, vazia, com erro. Um **evento** é algo que aconteceu: a pessoa tocou, a resposta chegou. No **fluxo em um sentido**, o evento entra, uma função calcula o próximo estado, e a tela se desenha a partir dele.

> [!analogia] O semáforo de pedestres com botão
>
> Você aperta o botão, e o boneco **não** fica verde na hora. O aperto é um **pedido**. Quem decide é a caixa do semáforo, que sabe em que fase está: se já está verde, ignora; se está vermelho, agenda a troca. O pedestre não mexe na lâmpada. E a caixa tem poucas fases, com uma garantia: verde para os carros **e** para os pedestres é uma fase que **não existe**.

```animacao
botao-do-semaforo-sw
```

## O problema dos booleanos

Uma tela de busca costuma crescer assim:

```swift Antes.swift
struct EstadoSolto {
    var carregando = false
    var temErro = false
    var vazia = false
    var plantas: [String] = []
}
```

Cada `Bool` tem dois valores. Três deles, mais “tem plantas ou não”, dão 16 combinações. Quantas fazem sentido?

```swift main.swift
var total = 0
var possiveis: [String] = []
for carregando in [false, true] {
    for temErro in [false, true] {
        for vazia in [false, true] {
            for temPlantas in [false, true] {
                total += 1
                switch (carregando, temErro, vazia, temPlantas) {
                case (true, false, false, false): possiveis.append("carregando")
                case (true, false, false, true): possiveis.append("atualizando a lista")
                case (false, true, false, false): possiveis.append("erro")
                case (false, false, true, false): possiveis.append("vazia")
                case (false, false, false, true): possiveis.append("lista")
                case (false, false, false, false): possiveis.append("ainda não começou")
                default: break
                }
            }
        }
    }
}
print(total, "combinações,", possiveis.count, "fazem sentido:", possiveis.joined(separator: ", "))
```

```text
16 combinações, 6 fazem sentido: ainda não começou, lista, vazia, erro, carregando, atualizando a lista
```

As outras **dez** são defeitos à espera: girando e com erro ao mesmo tempo, “nenhuma planta” em cima da lista. Basta alguém esquecer de desligar um deles.

## Um enum, e o impossível some

```swift Busca.swift
enum EstadoDaBusca: Equatable {
    case inicio
    case carregando(pedido: Int, anteriores: [String])
    case lista([String])
    case vazia(termo: String)
    case falhou(termo: String)
}
```

Cada caso leva **só** o que precisa. Não há como ter erro e lista: são casos diferentes. Mostrar os resultados anteriores enquanto o novo não chega é uma escolha explícita, em `anteriores`.

## Eventos e a função que decide

Os eventos são o que acontece, contado no passado ou no presente, sem dizer o que fazer:

```swift Reduzir.swift
enum EventoDaBusca {
    case digitou(String)
    case chegou([String], pedido: Int, termo: String)
    case caiu(pedido: Int, termo: String)
    case tentouDeNovo
}

struct Buscar: Equatable { let termo: String; let pedido: Int }     // trabalho a fazer

struct MaquinaDaBusca {
    private(set) var estado = EstadoDaBusca.inicio
    private var ultimoPedido = 0

    mutating func receber(_ evento: EventoDaBusca) -> Buscar? {
        switch (evento, estado) {
        case (.digitou(let termo), _):
            guard termo.count >= 2 else {
                ultimoPedido += 1              // o que estiver no caminho perdeu a validade
                estado = .inicio
                return nil
            }
            return comecar(termo)

        case (.tentouDeNovo, .falhou(let termo)):
            return comecar(termo)

        case (.chegou(let plantas, let pedido, let termo), .carregando(let esperado, _)) where pedido == esperado:
            estado = plantas.isEmpty ? .vazia(termo: termo) : .lista(plantas)
            return nil

        case (.caiu(let pedido, let termo), .carregando(let esperado, _)) where pedido == esperado:
            estado = .falhou(termo: termo)
            return nil

        case (.tentouDeNovo, _), (.chegou, _), (.caiu, _):
            return nil                         // fora de hora: ignora
        }
    }

    private mutating func comecar(_ termo: String) -> Buscar {
        ultimoPedido += 1
        let visiveis = switch estado {
        case .lista(let plantas), .carregando(_, let plantas): plantas
        default: [String]()
        }
        estado = .carregando(pedido: ultimoPedido, anteriores: visiveis)
        return Buscar(termo: termo, pedido: ultimoPedido)
    }
}
```

A função faz duas coisas e nada mais: muda o estado e **devolve** o trabalho a fazer. Ela não chama a rede. Por isso, a história inteira se testa sem esperar nada.

O `switch` olha o **par** evento e estado. “Tentar de novo” só vale depois de uma falha. Se um toque atrasado chegar com a lista já na tela, cai na última linha e é ignorado.

## A resposta que chega atrasada

A pessoa digita “to”, e depois “tomate”. A busca por “to” é mais lenta e chega **depois**. Sem cuidado, ela cobre o resultado certo:

```swift main.swift
var maquina = MaquinaDaBusca()

let historia: [(String, EventoDaBusca)] = [
    ("digitou to", .digitou("to")),
    ("digitou tomate", .digitou("tomate")),
    ("chegou o pedido 2", .chegou(["Tomate cereja"], pedido: 2, termo: "tomate")),
    ("chegou o pedido 1, atrasado", .chegou(["Tomilho", "Tomate cereja"], pedido: 1, termo: "to")),
    ("digitou cacau", .digitou("cacau")),
    ("a rede caiu", .caiu(pedido: 3, termo: "cacau")),
    ("tentou de novo", .tentouDeNovo),
    ("chegou o pedido 4", .chegou([], pedido: 4, termo: "cacau"))
]
for (nota, evento) in historia {
    let trabalho = maquina.receber(evento)
    print(nota)
    print("   estado:", maquina.estado)
    if let trabalho { print("   buscar “\(trabalho.termo)”, pedido \(trabalho.pedido)") }
}
```

```text
digitou to
   estado: carregando(pedido: 1, anteriores: [])
   buscar “to”, pedido 1
digitou tomate
   estado: carregando(pedido: 2, anteriores: [])
   buscar “tomate”, pedido 2
chegou o pedido 2
   estado: lista(["Tomate cereja"])
chegou o pedido 1, atrasado
   estado: lista(["Tomate cereja"])
digitou cacau
   estado: carregando(pedido: 3, anteriores: ["Tomate cereja"])
   buscar “cacau”, pedido 3
a rede caiu
   estado: falhou(termo: "cacau")
tentou de novo
   estado: carregando(pedido: 4, anteriores: [])
   buscar “cacau”, pedido 4
chegou o pedido 4
   estado: vazia(termo: "cacau")
```

O pedido 1 chegou por último e **não** mudou nada. Cada busca ganhou um número, e só a resposta do número esperado entra.

## Ligar na tela

O view model fica pequeno. Ele tem a máquina, recebe eventos e executa o trabalho que ela pediu:

```swift BuscaViewModel.swift
import Observation

@MainActor
@Observable
final class BuscaViewModel {
    private var maquina = MaquinaDaBusca()
    var estado: EstadoDaBusca { maquina.estado }

    @ObservationIgnored private var tarefa: Task<Void, Never>?
    @ObservationIgnored private let procurar: @Sendable (String) async throws -> [String]

    init(procurar: @escaping @Sendable (String) async throws -> [String]) { self.procurar = procurar }

    func enviar(_ evento: EventoDaBusca) {
        guard let trabalho = maquina.receber(evento) else { return }
        tarefa?.cancel()
        tarefa = Task { [procurar] in
            do {
                let plantas = try await procurar(trabalho.termo)
                enviar(.chegou(plantas, pedido: trabalho.pedido, termo: trabalho.termo))
            } catch {
                enviar(.caiu(pedido: trabalho.pedido, termo: trabalho.termo))
            }
        }
    }
}
```

O pedido velho é [cancelado](/conceitos/task-e-cancelamento-em-swift) para poupar rede. O cancelamento costuma chegar como **erro**, e o número do pedido o descarta: sem ele, a tela piscaria “falhou” a cada letra.

A tela vira um `switch`, e o compilador cobra todos os casos:

```swift TelaDeBusca.swift
import SwiftUI

struct TelaDeBusca: View {
    @State private var modelo: BuscaViewModel
    @State private var termo = ""

    init(modelo: BuscaViewModel) { _modelo = State(initialValue: modelo) }

    var body: some View {
        Group {
            switch modelo.estado {
            case .inicio:
                ContentUnavailableView("Digite duas letras", systemImage: "magnifyingglass")
            case .carregando(_, let anteriores) where anteriores.isEmpty:
                ProgressView()
            case .carregando(_, let anteriores):
                lista(anteriores).opacity(0.5)
            case .lista(let plantas):
                lista(plantas)
            case .vazia(let termo):
                ContentUnavailableView.search(text: termo)
            case .falhou:
                ContentUnavailableView {
                    Label("Não deu para buscar", systemImage: "wifi.slash")
                } actions: {
                    Button("Tentar de novo") { modelo.enviar(.tentouDeNovo) }
                }
            }
        }
        .searchable(text: $termo)
        .onChange(of: termo) { _, novo in modelo.enviar(.digitou(novo)) }
    }

    private func lista(_ plantas: [String]) -> some View {
        List(plantas, id: \.self) { Text($0) }
    }
}
```

## Quando usar cada nível

| A tela | Basta |
| --- | --- |
| Um interruptor, um campo | `@State` |
| Carrega e mostra | Um `enum` com três ou quatro casos |
| Pedidos que se atropelam, tentar de novo | `enum`, eventos e a função |
| Muitas telas assim, equipe grande | Uma biblioteca, como a [TCA](/conceitos/the-composable-architecture-em-swift) |

> [!sim] Conte a história no teste
>
> O melhor teste dessa função é uma sequência de eventos com o estado esperado depois de cada um. Quando chegar uma reclamação, escreva a sequência que a pessoa fez, e o defeito aparece.

> [!nao] Aviso que aparece uma vez não é estado eterno
>
> Um “guardado!” que some sozinho não deve ficar no `enum` principal, ou reaparece ao voltar para a tela. Guarde num opcional separado e apague quando a pessoa fechar.

> [!atencao] Nome de evento conta o fato
>
> `digitou`, `chegou`, `tocouEmGuardar`. Evento chamado `mostrarErro` ou `setLoading` é uma **ordem** disfarçada, e a decisão voltou para a tela.
