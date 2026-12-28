> [!definicao]
>
> A **thread principal** é a linha de trabalho que atende os toques e prepara a tela. Tudo o que roda nela faz fila. Um trabalho de 300 milissegundos ali deixa o aplicativo **surdo** por esse tempo. Trabalho pesado vai para outra thread, e só o **resultado** volta.

> [!analogia] O garçom que foi fritar o peixe
>
> O garçom anotou o pedido, foi para a cozinha e resolveu fritar ele mesmo. O peixe ficou ótimo. Enquanto isso, seis mesas levantavam o braço para um salão **vazio**. O garçom leva o papel até o cozinheiro, volta ao salão e, quando toca a campainha, busca o prato. O peixe leva o mesmo tempo. A diferença é que há alguém no salão.

```animacao
garcom-na-cozinha-sw
```

## Ouvir a tela parar

A Minha Horta importa um arquivo de regas com 60 mil linhas. Este é o leitor, que já funciona:

```swift Leitor.swift
import Foundation

struct Rega: Sendable { let planta: String; let ml: Int; let dia: Int }

func lerRegas(_ texto: String) -> [Rega] {
    texto.split(separator: "\n").compactMap { linha in
        let campos = linha.split(separator: ";")
        guard campos.count == 3, let ml = Int(campos[1]), let dia = Int(campos[2]) else { return nil }
        return Rega(planta: campos[0].trimmingCharacters(in: .whitespaces), ml: ml, dia: dia)
    }
}

let arquivo = (0..<60_000).map { "Planta \($0 % 80); \(100 + $0 % 300);\($0 / 80)".replacing("; ", with: ";") }
    .joined(separator: "\n")
```

Para saber se a tela travou, pomos um **coração** na thread principal. Ele bate a cada 4 ms e anota o maior intervalo sem bater:

```swift Coracao.swift
@MainActor
final class Coracao {
    private var tarefa: Task<Void, Never>?
    private var maior = Duration.zero

    func ligar() {
        maior = .zero
        tarefa = Task {
            var antes = ContinuousClock.now
            while !Task.isCancelled {
                try? await Task.sleep(for: .milliseconds(4))
                let agora = ContinuousClock.now
                maior = max(maior, agora - antes)
                antes = agora
            }
        }
    }

    /// O maior silêncio, em ms.
    func desligar() async -> Int {
        try? await Task.sleep(for: .milliseconds(10))
        tarefa?.cancel()
        return Int(maior / .milliseconds(1))
    }
}
```

Agora três versões do mesmo botão:

```swift main.swift
@concurrent
func lerFora(_ texto: String) async -> [Rega] { lerRegas(texto) }

let coracao = Coracao()
var regas: [Rega] = []

coracao.ligar(); try await Task.sleep(for: .milliseconds(20))
regas = lerRegas(arquivo)
print("direto no botão:   ", regas.count, "regas, tela parada por", await coracao.desligar(), "ms")

coracao.ligar(); try await Task.sleep(for: .milliseconds(20))
await Task { regas = lerRegas(arquivo) }.value
print("dentro de Task { }:", regas.count, "regas, tela parada por", await coracao.desligar(), "ms")

coracao.ligar(); try await Task.sleep(for: .milliseconds(20))
regas = await lerFora(arquivo)
print("com @concurrent:   ", regas.count, "regas, tela parada por", await coracao.desligar(), "ms")
```

```text
direto no botão:    60000 regas, tela parada por 93 ms
dentro de Task { }: 60000 regas, tela parada por 107 ms
com @concurrent:    60000 regas, tela parada por 4 ms
```

Medido no Linux (x86_64), que não é um iPhone. A segunda linha é a que mais engana. A `Task` criada em código da tela **continua no MainActor**. Ela só adia o congelamento para depois do botão. O que tira o trabalho dali é o **`@concurrent`** na função.

O último número não é zero porque o coração já esperava 4 ms entre as batidas, e o sistema acrescenta um pouco.

## As duas ferramentas

| | Quando usar |
| --- | --- |
| `@concurrent func … async` | O normal. A função **diz** que trabalha fora |
| `Task.detached { }` | Precisa disparar algo que não pertence a ninguém, sem esperar |
| `actor` | Há **estado** para proteger, além do trabalho. Veja [actors](/conceitos/actors-em-swift) |

O `Task.detached` não herda nada: nem o ator, nem a prioridade, nem o cancelamento de quem o criou. Por isso ele é a segunda opção.

## Uma importação de verdade

Trinta segundos sem notícia parecem defeito, mesmo com a tela viva. Falta contar o **progresso** e aceitar um **cancelar**:

```swift Importacao.swift
import Observation

@concurrent
func importar(_ texto: String, lote: Int, progresso: @Sendable (Double) async -> Void) async throws -> [Rega] {
    let linhas = texto.split(separator: "\n")
    var prontas: [Rega] = []
    prontas.reserveCapacity(linhas.count)
    for inicio in stride(from: 0, to: linhas.count, by: lote) {
        try Task.checkCancellation()                      // aceita parar entre um lote e outro
        let fim = min(inicio + lote, linhas.count)
        prontas += lerRegas(linhas[inicio..<fim].joined(separator: "\n"))
        await progresso(Double(fim) / Double(linhas.count))
    }
    return prontas
}

@MainActor @Observable
final class ImportacaoViewModel {
    private(set) var progresso = 0.0
    private(set) var recado = ""
    @ObservationIgnored private var tarefa: Task<Void, Never>?

    func comecar(_ texto: String) {
        tarefa?.cancel()
        progresso = 0
        tarefa = Task {
            do {
                let regas = try await importar(texto, lote: 5_000) { [weak self] parte in
                    await self?.mostrar(parte)
                }
                recado = "\(regas.count) regas importadas"
            } catch is CancellationError {
                recado = "importação cancelada em \(Int(progresso * 100))%"
            } catch { recado = "o arquivo não pôde ser lido" }
        }
    }

    func cancelar() { tarefa?.cancel() }
    func terminar() async { await tarefa?.value }

    private func mostrar(_ parte: Double) {
        progresso = parte
    }
}
```

```swift main.swift
let modelo = ImportacaoViewModel()
modelo.comecar(arquivo)
await modelo.terminar()
print(modelo.recado, "|", modelo.progresso)

// Alguém que toca em Cancelar depois do terceiro aviso
@MainActor final class PessoaComPressa {
    var tarefa: Task<[Rega], any Error>?
    private(set) var avisos = 0
    func ver(_ parte: Double) { avisos += 1; if avisos == 3 { tarefa?.cancel() } }
}
let pessoa = PessoaComPressa()
pessoa.tarefa = Task { try await importar(arquivo, lote: 5_000) { await pessoa.ver($0) } }
do { _ = try await pessoa.tarefa!.value } catch { print("parou com", pessoa.avisos, "avisos:", error) }
```

```text
60000 regas importadas | 1.0
parou com 3 avisos: CancellationError()
```

- **O lote decide o ritmo.** Doze avisos bastam para a barra andar. Um aviso por linha seriam 60 mil idas à thread principal, e o remédio viraria a doença.
- **Cancelar é um pedido.** A função precisa perguntar, com `checkCancellation()`. Quem não pergunta trabalha até o fim, para ninguém.
- **Só viajam valores.** `String` e `[Rega]` são [`Sendable`](/conceitos/sendable-e-a-verificacao-do-swift-6). Objetos do banco e da tela ficam onde estão.

## O que costuma prender sem ninguém notar

| Na thread principal | Leve para fora |
| --- | --- |
| `Data(contentsOf:)` com arquivo ou endereço | Função `@concurrent`; para a internet, `URLSession` |
| `JSONDecoder` numa resposta grande | Decodifique na camada de rede |
| `UIImage(data:)` com foto da câmera | [Miniatura](/conceitos/imagens-no-tamanho-certo-em-swift) |
| `fetch` de milhares de fichas | Um [`ModelActor`](/conceitos/swiftdata) |
| `semaphore.wait()`, `DispatchQueue.main.sync` | Nada disso: use `await` |

> [!sim] Lista de verificação do botão
>
> Ele responde em menos de 100 ms? Se não, o que aparece **na hora** para mostrar que o toque valeu? Só depois pense em como acelerar.

> [!nao] Não leve tudo para fora
>
> Mudar de thread tem um preço, pequeno mas real, e o resultado chega **depois** do quadro atual. Formatar uma data ou somar dez números fica na thread principal, junto da tela.

> [!atencao] O sistema também mede isso
>
> Travamentos acima de 250 ms nos aparelhos das pessoas chegam ao [Xcode Organizer](/conceitos/metrickit-e-xcode-organizer), com a pilha do momento. Se `lerRegas` aparecer lá, você já sabe o que fazer.
