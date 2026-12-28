> [!definicao]
>
> Tratar erros de **ponta a ponta** é planejar o caminho inteiro de uma falha: ela nasce técnica, na rede ou no disco, é **traduzida** ao cruzar cada camada e chega à tela como uma frase com uma **saída**. A informação técnica não se perde: ela vai para o log, onde interessa.

> [!analogia] O laudo explicado pelo médico
>
> O laboratório escreve no **laudo**: “leucócitos 14.200/mm³”. O laudo está certo e, na mão do paciente, só assusta. O **médico** lê, traduz e diz: “há uma infecção leve, tome este remédio por sete dias”. O laudo não vai para o lixo: fica **no prontuário**, para outro médico. Ruim é o consultório que entrega só o laudo. Pior é o que diz “deu alguma coisa errada” e não anota nada.

```animacao
laudo-e-medico-sw
```

## O que a pessoa vê quando ninguém traduz

```swift main.swift
import Foundation

enum ErroDaAPI: Error { case status(Int) }

for erro in [ErroDaAPI.status(401), URLError(.notConnectedToInternet), DecodingError.dataCorrupted(
    .init(codingPath: [], debugDescription: "Unexpected end of file"))] as [any Error] {
    print(erro.localizedDescription)
}
```

```text
The operation could not be completed. (main.ErroDaAPI error 0.)
The operation could not be completed. (NSURLErrorDomain error -1009.)
The operation could not be completed. The data isn’t in the correct format.
```

Esse é o resultado, no nosso ensaio no Linux, do hábito `aviso = error.localizedDescription`. No iPhone, os textos dos erros do sistema são melhores e vêm na língua do aparelho. Os **seus** continuam assim, com o nome do módulo e um número. Nenhum deles diz o que fazer.

## Poucos erros no meio

A pergunta para criar um caso no domínio: **a pessoa faria algo diferente?** O servidor pode falhar de cinquenta modos. Para quem usa, são cinco:

```swift Dominio/FalhaDaHorta.swift
import Foundation

enum FalhaDaHorta: Error, Equatable, Sendable {
    case semConexao                  // esperar o sinal
    case precisaEntrar               // fazer login de novo
    case naoExisteMais               // voltar para a lista
    case recusada(motivo: Motivo)    // corrigir algo
    case indisponivel                // não é culpa dela: tentar depois

    enum Motivo: Equatable, Sendable { case nomeRepetido, limiteDoPlano(Int) }
}
```

## A tradução na borda

A camada de dados conhece os códigos da rede. Ela traduz, **e** anota o original:

```swift Dados/TraduzirFalha.swift
struct RespostaRuim: Error, Sendable { let status: Int; let codigo: String? }

protocol Diario: Sendable { func anotar(_ linha: String) async }

func traduzir(_ erro: any Error) -> FalhaDaHorta {
    switch erro {
    case let falha as FalhaDaHorta:
        return falha                              // já veio traduzida
    case let erro as URLError:
        switch erro.code {
        case .notConnectedToInternet, .networkConnectionLost, .timedOut, .cannotFindHost, .cannotConnectToHost:
            return .semConexao
        default:
            return .indisponivel
        }
    case let resposta as RespostaRuim:
        switch (resposta.status, resposta.codigo) {
        case (401, _): return .precisaEntrar
        case (404, _), (410, _): return .naoExisteMais
        case (409, "duplicate_name"): return .recusada(motivo: .nomeRepetido)
        case (402, _): return .recusada(motivo: .limiteDoPlano(3))
        default: return .indisponivel
        }
    default:
        return .indisponivel                      // decodificação, disco cheio, o inesperado
    }
}

func foiCancelado(_ erro: any Error) -> Bool {
    erro is CancellationError || (erro as? URLError)?.code == .cancelled
}

/// Embrulha uma ida à rede: traduz, anota e deixa o cancelamento passar intacto.
func naBorda<T: Sendable>(
    _ operacao: String, diario: any Diario, _ trabalho: @Sendable () async throws -> T
) async throws -> T {
    do {
        return try await trabalho()
    } catch where foiCancelado(error) {
        throw CancellationError()
    } catch {
        let falha = traduzir(error)
        await diario.anotar("\(operacao): \(falha) <- \(error)")
        throw falha
    }
}
```

Dois pontos merecem cuidado:

- **O `default` é honesto.** Tudo que não previmos vira “indisponível”, com o detalhe no diário. Ele nunca vira silêncio.
- **O cancelamento passa.** Se a pessoa saiu da tela, a [URLSession](/conceitos/urlsession-em-swift) cancelada lança `URLError(.cancelled)`. Isso não é falha de ninguém, e um alerta “sem conexão” ali seria mentira.

## Da falha à frase

A tela transforma a falha num aviso com três partes: o que houve, o que fazer e **um botão**:

```swift Tela/Aviso.swift
struct Aviso: Equatable {
    enum Saida: Equatable { case tentarDeNovo, entrar, voltar, corrigir, verPlanos }
    let titulo: String
    let texto: String
    let saida: Saida

    init(_ falha: FalhaDaHorta) {
        (titulo, texto, saida) = switch falha {
        case .semConexao:
            ("Sem internet", "Sua rega está guardada aqui e será enviada quando o sinal voltar.", .tentarDeNovo)
        case .precisaEntrar:
            ("Entre de novo", "Faz tempo que você não entra. Suas plantas continuam salvas.", .entrar)
        case .naoExisteMais:
            ("Planta não encontrada", "Ela foi apagada em outro aparelho.", .voltar)
        case .recusada(.nomeRepetido):
            ("Nome já usado", "Você já tem uma planta com esse nome. Que tal “Hortelã da cozinha”?", .corrigir)
        case .recusada(.limiteDoPlano(let limite)):
            ("Sua horta está cheia", "O plano grátis tem \(limite) plantas.", .verPlanos)
        case .indisponivel:
            ("Não conseguimos agora", "O problema é do nosso lado. Tente em alguns minutos.", .tentarDeNovo)
        }
    }
}
```

O `switch` **não tem** `default`. Se amanhã surgir uma falha nova no domínio, este arquivo para de compilar até alguém escrever a frase dela. É o compilador cuidando do texto.

## A viagem completa

```swift main.swift
actor DiarioNaMemoria: Diario {
    private(set) var linhas: [String] = []
    func anotar(_ linha: String) { linhas.append(linha) }
}
let diario = DiarioNaMemoria()

let quedas: [any Error] = [
    URLError(.timedOut),
    RespostaRuim(status: 401, codigo: nil),
    RespostaRuim(status: 409, codigo: "duplicate_name"),
    RespostaRuim(status: 500, codigo: nil),
    URLError(.cancelled)
]

for queda in quedas {
    do {
        try await naBorda("guardar planta", diario: diario) { throw queda }
    } catch let falha as FalhaDaHorta {
        let aviso = Aviso(falha)
        print("[\(aviso.titulo)] botão: \(aviso.saida)")
    } catch is CancellationError {
        print("(nada na tela)")
    }
}
print("--- diário")
for linha in await diario.linhas { print(linha.prefix(95)) }
```

```text
[Sem internet] botão: tentarDeNovo
[Entre de novo] botão: entrar
[Nome já usado] botão: corrigir
[Não conseguimos agora] botão: tentarDeNovo
(nada na tela)
--- diário
guardar planta: semConexao <- Error Domain=NSURLErrorDomain Code=-1001 "(null)"
guardar planta: precisaEntrar <- RespostaRuim(status: 401, codigo: nil)
guardar planta: recusada(motivo: main.FalhaDaHorta.Motivo.nomeRepetido) <- RespostaRuim(status:
guardar planta: indisponivel <- RespostaRuim(status: 500, codigo: nil)
```

Cinco quedas, quatro avisos diferentes e um silêncio de propósito. O diário tem o que a pessoa **não** viu: quando alguém escrever “não consigo guardar”, a causa está lá. No aplicativo, o diário é o [OSLog](/conceitos/registro-de-logs-com-oslog-em-swift), e ele não deve levar nome, e-mail nem token.

## Na tela

Escolha o tamanho do aviso pelo tamanho do problema:

| Falha | Onde mostrar |
| --- | --- |
| Um campo errado | Ao lado do campo |
| Atualizar a lista falhou, e há dados antigos | Uma linha discreta: “Atualizado há 1 h” |
| Nada para mostrar | A tela inteira, com o botão |
| Uma ação importante falhou | Um alerta |

```swift ModificadorDeAviso.swift
import SwiftUI

extension View {
    func alerta(_ aviso: Binding<Aviso?>, aoSair: @escaping (Aviso.Saida) -> Void) -> some View {
        alert(
            aviso.wrappedValue?.titulo ?? "",
            isPresented: Binding(get: { aviso.wrappedValue != nil }, set: { if !$0 { aviso.wrappedValue = nil } }),
            presenting: aviso.wrappedValue
        ) { atual in
            Button(rotulo(atual.saida)) { aoSair(atual.saida) }
            Button("Agora não", role: .cancel) { }
        } message: { atual in
            Text(atual.texto)
        }
    }

    private func rotulo(_ saida: Aviso.Saida) -> LocalizedStringKey {
        switch saida {
        case .tentarDeNovo: "Tentar de novo"
        case .entrar: "Entrar"
        case .voltar: "Voltar para a lista"
        case .corrigir: "Mudar o nome"
        case .verPlanos: "Ver planos"
        }
    }
}
```

## Onde cada erro morre

| Camada | Faz | Não faz |
| --- | --- | --- |
| Dados | Traduz e anota | Mostrar texto |
| Domínio | Lança os seus | Saber o que é 401 |
| Aplicação | Deixa passar, ou tenta outro caminho | `catch` que só imprime |
| Tela | Mostra a frase e a saída | Adivinhar a causa |

O pior código de erro em Swift tem quatro caracteres: `try?` sem um motivo. Ele troca uma falha por `nil`, e o `nil` vira uma tela vazia. A pessoa acha que perdeu a horta.

> [!sim] Teste as frases com alguém
>
> Leia cada aviso em voz alta para quem não programa e pergunte: “o que você faria agora?”. Se a pessoa não souber, falta a saída, e não a explicação técnica.

> [!nao] Não prometa o que não fez
>
> “Sua rega está guardada aqui” só pode aparecer se ela **foi** guardada no aparelho antes do envio, como em [Aplicativo offline primeiro](/conceitos/aplicativo-offline-primeiro-em-swift). Texto bonito com dado perdido é pior que erro feio.

> [!atencao] Dê um número para o suporte
>
> Em falhas de verdade, mostre um código curto junto com a frase, e anote o mesmo código no log. A pessoa manda “H-4821”, e você acha a linha certa entre milhares.
