> [!definicao]
>
> **MVVM** quer dizer *Model, View, ViewModel*. O **modelo** são as regras e os dados. A **view** é o desenho. O **view model** fica no meio: guarda o estado de **uma tela**, já pronto para mostrar, e transforma toques em pedidos às regras.

> [!analogia] O ventríloquo e o boneco
>
> O público olha para o **boneco**: é ele que mexe a boca, vira a cabeça e tem a roupa bonita. Mas quem decide a fala é o **ventríloquo**. Troque o boneco, e a piada continua boa. Ensaie sem boneco, e dá para saber se o texto funciona. E há uma regra de ouro no palco: o boneco nunca inventa uma fala por conta própria.

```animacao
ventriloquo-e-boneco-sw
```

## Quando a tela decide demais

A tela de anotar uma rega começou assim:

```swift AnotarRega.swift
import SwiftUI

struct AnotarRega: View {
    let planta: Planta
    @State private var texto = ""
    @State private var guardando = false
    @State private var erro: String?

    var body: some View {
        Form {
            TextField("Mililitros", text: $texto)
            if let erro { Text(erro).foregroundStyle(.red) }
            Button("Guardar") {
                guard let ml = Int(texto), ml > 0, ml <= 5000 else { erro = "Use um número de 1 a 5000."; return }
                guardando = true
                Task {
                    do { try await API.shared.guardar(planta: planta.id, ml: ml) } catch { erro = "Sem conexão." }
                    guardando = false
                }
            }
            .disabled(texto.isEmpty || guardando)
        }
    }
}
```

Há quatro decisões escondidas no desenho: qual número vale, qual frase mostrar, quando o botão liga e o que acontece se a rede cair. Nenhuma pode ser conferida sem abrir a tela.

## O view model

As mesmas decisões, num objeto. Repare no que ele importa: `Observation`, e nada de SwiftUI.

```swift AnotarRegaViewModel.swift
import Foundation
import Observation

@MainActor
@Observable
final class AnotarRegaViewModel {
    // O que a tela escreve
    var texto = "" { didSet { if texto != oldValue { erro = nil } } }

    // O que a tela só lê
    private(set) var guardando = false
    private(set) var erro: String?
    private(set) var pronto = false

    var podeGuardar: Bool { mililitros != nil && !guardando }

    private var mililitros: Int? {
        guard let numero = Int(texto.trimmingCharacters(in: .whitespaces)) else { return nil }
        return (1...5000).contains(numero) ? numero : nil
    }

    @ObservationIgnored private let anotar: @Sendable (Int) async throws -> Void

    init(anotar: @escaping @Sendable (Int) async throws -> Void) { self.anotar = anotar }

    func guardar() async {
        guard let mililitros, !guardando else { return }
        guardando = true
        defer { guardando = false }
        do {
            try await anotar(mililitros)
            pronto = true
        } catch {
            erro = "A rega não foi guardada. Tente de novo."
        }
    }
}
```

- **`private(set)`** separa os dois sentidos. A tela escreve só em `texto`. O resto ela lê.
- **`podeGuardar`** é calculado. Não há um `Bool` guardado que alguém esqueça de atualizar.
- **`defer`** desliga o `guardando` em qualquer saída, com ou sem erro.
- **`anotar`** é um pedido recebido de fora. No aplicativo, é o [caso de uso](/conceitos/entidades-e-casos-de-uso-em-swift). No teste, é o que quisermos.

## Ensaiar sem o boneco

Agora a tela inteira se confere num programa de terminal:

```swift main.swift
struct SemRede: Error {}

actor Caderno {
    private(set) var anotado: [Int] = []
    func escrever(_ ml: Int) async throws {
        try await Task.sleep(for: .milliseconds(50))
        anotado.append(ml)
    }
}

let caderno = Caderno()
let modelo = AnotarRegaViewModel(anotar: { try await caderno.escrever($0) })

for tentativa in ["", "abc", "0", "9000", " 350 "] {
    modelo.texto = tentativa
    print("“\(tentativa)” pode guardar?", modelo.podeGuardar)
}

async let primeiro: Void = modelo.guardar()     // dois toques seguidos
async let segundo: Void = modelo.guardar()
_ = await (primeiro, segundo)
print("anotado:", await caderno.anotado, "pronto:", modelo.pronto)

let semRede = AnotarRegaViewModel(anotar: { _ in throw SemRede() })
semRede.texto = "350"
await semRede.guardar()
print(semRede.erro ?? "sem erro", "| pode tentar de novo?", semRede.podeGuardar)
semRede.texto = "300"
print("depois de digitar:", semRede.erro ?? "sem erro")
```

```text
“” pode guardar? false
“abc” pode guardar? false
“0” pode guardar? false
“9000” pode guardar? false
“ 350 ” pode guardar? true
anotado: [350] pronto: true
A rega não foi guardada. Tente de novo. | pode tentar de novo? true
depois de digitar: sem erro
```

O toque duplo gravou **uma** rega só. Esse é um defeito que ninguém acha olhando a tela, porque depende de tocar duas vezes em menos de um segundo.

## A tela fica magra

```swift AnotarRega.swift
import SwiftUI

struct AnotarRega: View {
    @State private var modelo: AnotarRegaViewModel
    @Environment(\.dismiss) private var fechar
    @FocusState private var digitando: Bool

    init(modelo: AnotarRegaViewModel) { _modelo = State(initialValue: modelo) }

    var body: some View {
        Form {
            TextField("Mililitros", text: $modelo.texto)
                .keyboardType(.numberPad)
                .focused($digitando)
            if let erro = modelo.erro { Text(erro).foregroundStyle(.red) }
            Button("Guardar") { Task { await modelo.guardar() } }
                .disabled(!modelo.podeGuardar)
        }
        .onAppear { digitando = true }
        .onChange(of: modelo.pronto) { _, pronto in if pronto { fechar() } }
    }
}
```

Não sobrou `if` de regra. O que ficou é **de tela**: o foco do teclado, o fechar, a cor.

| Fica no view model | Fica na view |
| --- | --- |
| O texto digitado e se ele vale | Qual campo tem o foco |
| A lista já filtrada e em ordem | Posição da rolagem |
| “Guardando”, “deu erro” | Animação e transição |
| A frase do erro | Cor, fonte e espaço |

## Quem é o dono

O view model precisa **sobreviver** ao redesenho. O SwiftUI refaz a `struct` da view o tempo todo, e um objeto guardado numa propriedade comum e criado ali mesmo nasceria de novo a cada vez, com o texto apagado. O [`@State`](/conceitos/state-e-binding-em-swift) guarda o primeiro e o devolve enquanto a tela existir.

| Situação | Como guardar |
| --- | --- |
| A tela cria o seu | `@State private var modelo` |
| Recebe de quem está em cima | `let modelo`, sem `@State` |
| Recebe e precisa de `$modelo.texto` | [`@Bindable`](/conceitos/bindable-e-formularios-em-swift) `var modelo` |

Uma consequência do primeiro caso surpreende: se a tela de cima passar **outro** modelo depois, o `@State` ignora, porque já tem o seu. Para trocar de planta, dê outra identidade à view, com `.id(planta.id)`.

## Preciso de um para cada tela?

Não. O SwiftUI já observa e redesenha sozinho, e muita tela só mostra:

```swift CartaoDaPlanta.swift
struct CartaoDaPlanta: View {
    let nome: String
    let sede: String

    var body: some View {
        VStack(alignment: .leading) {
            Text(nome).font(.headline)
            Text(sede).foregroundStyle(.secondary)
        }
    }
}
```

Um view model aqui seria um corredor vazio. A pergunta que decide: **há uma decisão que vale testar?**

| A tela | View model? |
| --- | --- |
| Mostra o que recebeu | Não |
| Tem um interruptor que abre uma parte | Não, basta `@State` |
| Lê o banco com `@Query` e lista | Muitas vezes não |
| Valida, espera, trata erro, combina fontes | Sim |

Essa é uma escolha de projeto. A Apple não exige MVVM, e há bons aplicativos sem ele. O que não muda é a [regra fora da tela](/conceitos/por-que-separar-em-camadas-em-swift): com ou sem view model, ela mora no domínio.

> [!sim] Dê nome aos fatos
>
> Prefira `pronto` a `deveFecharATela`. O view model conta **o que aconteceu**, e a tela escolhe o que fazer. No iPad, talvez ela nem feche.

> [!nao] Cuidado com o view model gigante
>
> Se ele busca, valida, calcula, formata e agenda, o problema só mudou de arquivo. Regra vai para o domínio, sequência para o caso de uso. O view model fica com o **estado da tela**.

> [!atencao] Um modelo por tela, e não por pedacinho
>
> Dez linhas da lista com dez view models dão dez donos do mesmo dado. Deixe o da tela com a lista e passe a cada linha só o que ela mostra.
