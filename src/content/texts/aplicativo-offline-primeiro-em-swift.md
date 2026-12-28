> [!definicao]
>
> Em um aplicativo **offline primeiro**, o banco do aparelho é a fonte da tela. Tudo o que a pessoa faz é gravado **ali**, na hora. Uma **fila de envios** (*outbox*) guarda o que ainda precisa chegar ao servidor, e a internet cuida disso quando der.

> [!analogia] A caderneta de fiado da mercearia
>
> O freguês leva o pão e o seu Zé anota na **caderneta**, em uma linha: quem, o quê, quanto. Não liga para o banco a cada pão. No fim do dia, com calma, ele acerta as linhas, **uma por uma, na ordem**, e risca as que foram pagas. Se a linha do telefone caiu, a mercearia não fecha: a caderneta continua aberta, e o acerto fica para amanhã.

```animacao
caderneta-do-fiado-sw
```

## Por que virar ao contrário

A Minha Horta é usada no quintal, onde o sinal é ruim. No desenho comum, tocar em **Regar** faz um pedido e mostra uma rodinha. Sem sinal, a rodinha gira, a pessoa desiste, e a rega se perde.

| | Rede primeiro | Aparelho primeiro |
| --- | --- | --- |
| Toque em Regar | Espera o servidor | Aparece na hora |
| Sem sinal | Mensagem de erro | Funciona igual |
| Abrir o aplicativo | Tela vazia, carregando | Os dados de ontem, já atualizando |
| Preço | Pouco código | Fila, ordem e [conflitos](/conceitos/sincronizacao-e-conflitos-em-swift) |

O preço é real. Um aplicativo que só mostra notícias pode ficar com um [cache](/conceitos/cache-http-e-de-imagens-em-swift).

## A caderneta

```swift Banco.swift
import Foundation

struct Envio: Codable, Sendable, Identifiable {
    let id: UUID
    let acao: String
    let planta: Int
    let ml: Int
    var tentativas = 0
}

struct Dados: Codable, Sendable {
    var totalDeRegas: [Int: Int] = [:]
    var fila: [Envio] = []
}

actor Banco {
    private var dados: Dados
    private let arquivo: URL

    init(arquivo: URL) {
        self.arquivo = arquivo
        let bytes = try? Data(contentsOf: arquivo)
        dados = bytes.flatMap { try? JSONDecoder().decode(Dados.self, from: $0) } ?? Dados()
    }

    func gravar<Valor: Sendable>(_ mudanca: @Sendable (inout Dados) -> Valor) throws -> Valor {
        var novos = dados
        let resultado = mudanca(&novos)
        try JSONEncoder().encode(novos).write(to: arquivo, options: .atomic)
        dados = novos
        return resultado
    }

    func ler<Valor: Sendable>(_ leitura: @Sendable (Dados) -> Valor) -> Valor { leitura(dados) }
}
```

É um banco de um arquivo só, para o exemplo caber na página. No aplicativo, seria [SwiftData](/conceitos/swiftdata) ou [GRDB](/conceitos/sqlite-com-grdb-em-swift). O que importa está em `gravar`: a mudança e o recado entram **na mesma gravação**.

```swift Regar.swift
struct RegarPlanta: Sendable {
    let banco: Banco

    func callAsFunction(planta: Int, ml: Int) async throws {
        try await banco.gravar { dados in
            dados.totalDeRegas[planta, default: 0] += 1
            dados.fila.append(Envio(id: UUID(), acao: "regar", planta: planta, ml: ml))
        }
    }
}
```

Se fossem duas gravações, o aplicativo poderia fechar entre elas. Sobraria uma rega que ninguém envia, ou um envio de uma rega que não existe.

## O acerto

```swift Carteiro.swift
enum FalhaNoEnvio: Error { case semRede, recusado }

actor Carteiro {
    private let banco: Banco
    private let enviar: @Sendable (Envio) async throws -> Void
    private var trabalhando = false

    init(banco: Banco, enviar: @escaping @Sendable (Envio) async throws -> Void) {
        self.banco = banco
        self.enviar = enviar
    }

    func acertar() async throws {
        guard !trabalhando else { return }
        trabalhando = true
        defer { trabalhando = false }

        while let proximo = await banco.ler({ $0.fila.first }) {
            do {
                try await enviar(proximo)
                try await banco.gravar { $0.fila.removeAll { $0.id == proximo.id } }
            } catch FalhaNoEnvio.recusado {
                print("  recusado de vez: desfaço a rega e aviso na tela")
                try await banco.gravar { dados in
                    dados.fila.removeAll { $0.id == proximo.id }
                    dados.totalDeRegas[proximo.planta, default: 1] -= 1
                }
            } catch {
                try await banco.gravar { $0.fila[0].tentativas += 1 }
                throw error
            }
        }
    }
}
```

- **Um de cada vez, na ordem.** “Criar a planta” precisa chegar antes de “regar a planta”.
- **Só sai da fila depois de confirmado.** Se o aplicativo cair no meio, o recado continua lá.
- **Falha de rede para tudo.** Se o primeiro não passou, o segundo também não passaria.
- **Recusa definitiva não trava a fila.** Um recado que o servidor nunca vai aceitar bloquearia todos os outros para sempre. Ele sai, e a mudança é **desfeita** no aparelho, com um aviso.

## Um dia no quintal

```swift main.swift
actor Servidor {
    var noAr = false
    private var vistos: Set<UUID> = []
    private(set) var regas = 0
    private var perderResposta = true

    func ligar() { noAr = true }
    func receber(_ envio: Envio) throws {
        guard noAr else { throw FalhaNoEnvio.semRede }
        guard envio.ml > 0 else { throw FalhaNoEnvio.recusado }
        if vistos.insert(envio.id).inserted { regas += 1 }
        if perderResposta { perderResposta = false; throw FalhaNoEnvio.semRede }
    }
}

let arquivo = FileManager.default.temporaryDirectory.appending(path: "codex-fila.json")
try? FileManager.default.removeItem(at: arquivo)

let servidor = Servidor()
let banco = Banco(arquivo: arquivo)
let regar = RegarPlanta(banco: banco)
try await regar(planta: 7, ml: 200)
try await regar(planta: 7, ml: 0)
try await regar(planta: 8, ml: 100)
print("na tela, sem sinal:", await banco.ler { $0.totalDeRegas.values.reduce(0, +) }, "regas")

let reaberto = Banco(arquivo: arquivo)
print("fechei e reabri. Na fila:", await reaberto.ler { $0.fila.count })

let carteiro = Carteiro(banco: reaberto) { try await servidor.receber($0) }
do { try await carteiro.acertar() } catch { print("1ª tentativa:", error) }

await servidor.ligar()
do { try await carteiro.acertar() } catch { print("2ª tentativa: chegou, mas a resposta se perdeu") }
try await carteiro.acertar()

print("na fila:", await reaberto.ler { $0.fila.count })
print("na tela:", await reaberto.ler { $0.totalDeRegas.values.reduce(0, +) }, "regas | no servidor:", await servidor.regas)
```

```text
na tela, sem sinal: 3 regas
fechei e reabri. Na fila: 3
1ª tentativa: semRede
2ª tentativa: chegou, mas a resposta se perdeu
  recusado de vez: desfaço a rega e aviso na tela
na fila: 0
na tela: 2 regas | no servidor: 2
```

Acompanhe a segunda tentativa. O servidor **gravou** a rega, e a resposta se perdeu. O carteiro mandou de novo, com o **mesmo `id`**, e o servidor reconheceu. Por isso são 2 regas, e não 3. Essa é a [chave de idempotência](/conceitos/erros-novas-tentativas-e-tempo-limite-em-swift), e aqui ela é obrigatória.

## Quando chamar o carteiro

| Momento | Como |
| --- | --- |
| Logo depois de gravar | Uma `Task` que chama `acertar()` |
| O aplicativo voltou para a frente | `scenePhase` |
| A rede voltou | `NWPathMonitor` |
| De madrugada | [Tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-em-swift) |

```swift Rede.swift
import Network

func vigiarRede(_ carteiro: Carteiro) async {
    for await caminho in NWPathMonitor() where caminho.status == .satisfied {
        try? await carteiro.acertar()
    }
}
```

O monitor diz que **há um caminho**, e não que o servidor responde. O Wi-Fi do hotel, que pede login, parece uma rede boa. Use-o para saber **quando tentar**, e nunca para impedir a pessoa de tentar.

> [!sim] Conte à pessoa, sem alarme
>
> Um ícone discreto em “ainda não enviado” basta. Nada de alerta a cada queda. O aplicativo está funcionando, e a rede é assunto dele.

> [!nao] Não mostre a rodinha para o que já está no aparelho
>
> Ao abrir, desenhe os dados guardados e atualize por trás. A rodinha só cabe quando não há **nada** para mostrar.

> [!atencao] O id nasce no aparelho
>
> Sem internet, ninguém vai dar um número à planta nova. Use `UUID()`, criado ali mesmo. Se o servidor também tem os seus números, guarde os dois. Trocar o id depois do envio quebra as regas que já apontavam para ele.
