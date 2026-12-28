> [!definicao]
>
> Uma falha de rede pode ser **passageira** ou **definitiva**. **Nova tentativa** (*retry*) é repetir o pedido depois de uma pausa, e só serve para a primeira. **Tempo limite** (*timeout*) é até quando esperar antes de considerar que falhou.

> [!analogia] Ligar para um número ocupado
>
> Deu ocupado. Você espera **um minuto** e liga de novo. Ocupado outra vez: espera **cinco**. Depois, **quinze**. Ligar a cada segundo só ajudaria a manter a linha ocupada. E, se a gravação diz **“este número não existe”**, você não insiste: confere o número.

```animacao
telefone-ocupado-sw
```

## Que tipo de falha é esta?

```swift Falha.swift
import Foundation

enum Falha: Error {
    case status(Int, esperar: Duration?)
}

func valeInsistir(_ erro: any Error) -> Bool {
    switch erro {
    case let erro as URLError:
        [.timedOut, .networkConnectionLost, .cannotConnectToHost, .dnsLookupFailed]
            .contains(erro.code)
    case Falha.status(let codigo, _):
        [408, 429, 500, 502, 503, 504].contains(codigo)
    default:
        false
    }
}
```

| O que veio | Insistir? | Por quê |
| --- | --- | --- |
| `timedOut`, `networkConnectionLost` | Sim | A rede oscila |
| 503, 502, 504 | Sim | O servidor está ocupado ou reiniciando |
| 429 | Sim, **depois do prazo** que ele pedir | Você pediu demais |
| 401 | Não | Falta [login](/conceitos/login-e-renovacao-de-token-em-swift) |
| 400, 404, 422 | Não | O pedido está errado, e vai continuar errado |
| `cancelled` | Nunca | A pessoa saiu da tela |

## A espera que cresce

```swift Insistir.swift
struct Insistencia: Sendable {
    var tentativas = 4
    var primeira: Duration = .milliseconds(500)
    var maxima: Duration = .seconds(20)

    func pausa(depoisDa tentativa: Int, sorteio: Double) -> Duration {
        let cheia = min(primeira * (1 << (tentativa - 1)), maxima)
        return cheia * (0.5 + sorteio / 2)
    }
}

func insistindo<Valor: Sendable>(
    _ regra: Insistencia = Insistencia(),
    dormir: @Sendable (Duration) async throws -> Void = { try await Task.sleep(for: $0) },
    _ trabalho: @Sendable () async throws -> Valor
) async throws -> Valor {
    for tentativa in 1... {
        do {
            return try await trabalho()
        } catch {
            guard tentativa < regra.tentativas, valeInsistir(error) else { throw error }
            var pausa = regra.pausa(depoisDa: tentativa, sorteio: .random(in: 0...1))
            if case Falha.status(_, let pedida?) = error { pausa = max(pausa, pedida) }
            try await dormir(pausa)
        }
    }
    fatalError("o laço só termina com return ou throw")
}
```

Vamos ver só as pausas, com o sorteio no máximo e no mínimo:

```swift main.swift
let regra = Insistencia()
for tentativa in 1...7 {
    let curta = regra.pausa(depoisDa: tentativa, sorteio: 0)
    let longa = regra.pausa(depoisDa: tentativa, sorteio: 1)
    print("depois da \(tentativa)ª:", curta, "a", longa)
}
```

```text
depois da 1ª: 0.25 seconds a 0.5 seconds
depois da 2ª: 0.5 seconds a 1.0 seconds
depois da 3ª: 1.0 seconds a 2.0 seconds
depois da 4ª: 2.0 seconds a 4.0 seconds
depois da 5ª: 4.0 seconds a 8.0 seconds
depois da 6ª: 8.0 seconds a 16.0 seconds
depois da 7ª: 10.0 seconds a 20.0 seconds
```

- **Dobrar** dá tempo ao servidor para se recuperar. O nome técnico é *exponential backoff*.
- **O teto** evita esperas de minutos.
- **O sorteio** (*jitter*) separa os aparelhos. Sem ele, dez mil iPhones que caíram juntos voltam juntos, no mesmo segundo, e derrubam o servidor de novo.

## Com um servidor que falha de verdade

O nosso servidor de ensaio responde 503 nas duas primeiras vezes:


```swift main.swift
@Sendable func buscar(_ caminho: String) async throws -> Int {
    let (dados, resposta) = try await URLSession.shared.data(from: servidor.appending(path: caminho))
    let http = resposta as! HTTPURLResponse
    print("  \(caminho):", http.statusCode)
    guard http.statusCode == 200 else {
        let segundos = http.value(forHTTPHeaderField: "Retry-After").flatMap(Int.init)
        throw Falha.status(http.statusCode, esperar: segundos.map { .seconds($0) })
    }
    return dados.count
}

let regra = Insistencia(primeira: .milliseconds(20))
print("bytes:", try await insistindo(regra) { try await buscar("instavel") })

do { _ = try await insistindo(regra) { try await buscar("plantas/99") } }
catch { print("desisti logo:", error) }
```

```text
  instavel: 503
  instavel: 503
  instavel: 200
bytes: 234
  plantas/99: 404
desisti logo: status(404, esperar: nil)
```

O 503 foi repetido até dar certo. O 404 parou na primeira: insistir não faria a planta aparecer.

## Dois relógios

```swift Sessao.swift
import Foundation

let ajustes = URLSessionConfiguration.default
ajustes.timeoutIntervalForRequest = 15
ajustes.timeoutIntervalForResource = 120
ajustes.waitsForConnectivity = true
let sessao = URLSession(configuration: ajustes)
```

| Ajuste | Conta | Padrão |
| --- | --- | --- |
| `timeoutIntervalForRequest` | O **silêncio**: volta a zero a cada pedaço que chega | 60 segundos |
| `timeoutIntervalForResource` | A transferência **inteira** | 7 dias |
| `waitsForConnectivity` | Espera a rede aparecer, em vez de falhar na hora | `false` |

Um vídeo de dez minutos chegando devagar não estoura o primeiro relógio, porque sempre há algo chegando. Só o segundo o interrompe. O `waitsForConnectivity` vale para **começar** a conexão. Se ela cair no meio, o erro vem.

## Repetir um envio é diferente

Você mandou “criar planta”. O servidor criou, mas a resposta se perdeu no caminho. Para o aplicativo, é uma falha. Se ele repetir, nascem **duas** plantas. A saída é uma **chave de idempotência**: um código único do pedido, igual em todas as tentativas.

```swift main.swift
func criar(_ nome: String, chave: String?) async throws -> String {
    var pedido = URLRequest(url: servidor.appending(path: "plantas"))
    pedido.httpMethod = "POST"
    pedido.httpBody = Data(#"{"nome": "\#(nome)"}"#.utf8)
    if let chave { pedido.setValue(chave, forHTTPHeaderField: "Idempotency-Key") }
    let (dados, _) = try await URLSession.shared.data(for: pedido)
    let planta = try JSONSerialization.jsonObject(with: dados) as? [String: Any]
    return "\(planta?["id"] ?? "?")"
}

print("sem chave:", try await criar("Salsa", chave: nil), try await criar("Salsa", chave: nil))

let chave = UUID().uuidString
print("com chave:", try await criar("Menta", chave: chave), try await criar("Menta", chave: chave))
```

```text
sem chave: 9 10
com chave: 11 11
```

Sem a chave, dois ids. Com ela, o servidor reconheceu o pedido repetido e devolveu a mesma planta. Isso precisa ser **combinado com quem faz a API**: o cabeçalho sozinho não tem poder nenhum.

> [!sim] Passe a espera como parâmetro
>
> Em `insistindo`, `dormir` pode ser trocado. O teste passa um bloco que só anota as pausas e termina em milésimos, em vez de esperar de verdade.

> [!nao] Não insista em camadas
>
> Se o cliente tenta 4 vezes, o repositório 4 e a tela 4, são **64** pedidos para uma falha. Escolha um lugar só.

> [!atencao] A pausa também é cancelada
>
> `Task.sleep` lança erro quando a tarefa é [cancelada](/conceitos/task-e-cancelamento-em-swift). Como o nosso laço deixa esse erro sair, fechar a tela encerra tudo. Um `try?` ali faria o aplicativo insistir para ninguém.
