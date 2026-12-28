> [!definicao]
>
> O **tempo de abertura** vai do toque no ícone até o **primeiro quadro** do seu aplicativo aparecer. A imagem parada que o iOS mostra nesse meio-tempo é a tela de lançamento, e ela **não conta** como primeiro quadro.

> [!analogia] O camelô que abre a maleta
>
> O camelô chega à esquina, põe a maleta no cavalete, **abre a tampa**, e já está vendendo. O que mais sai está em cima. O resto do estoque continua na sacola, e ele arruma enquanto atende. O vizinho faz diferente: só começa depois de montar a barraca, contar o troco e etiquetar cada par de meias. Quando termina, o ônibus já passou.

```animacao
maleta-do-camelo-sw
```

## Três jeitos de voltar

| Nome | O que o iOS precisa fazer | Velocidade |
| --- | --- | --- |
| **Retomada** (*resume*) | O aplicativo estava vivo, suspenso. É só mostrar | A mais rápida |
| **Abertura morna** (*warm*) | O processo começa, mas muita coisa ainda está na memória | Média |
| **Abertura fria** (*cold*) | Tudo vem do disco, como depois de ligar o aparelho ou de um jogo pesado | A mais lenta |

A Apple os descreve como uma escala, e não como três caixas. Por isso, meça em várias condições: logo depois de ligar o aparelho, e depois de usar aplicativos grandes.

## O que acontece antes do seu código

**Do toque ao primeiro quadro**

```fluxo
O sistema cria o processo e carrega o programa
O carregador (dyld) acha e liga as bibliotecas
Rodam os inicializadores que existem antes do main
O seu App nasce, com as propriedades dele
O primeiro body é calculado e desenhado
```

Nas três primeiras, você decide pouco, mas decide: cada **biblioteca dinâmica de terceiros** é um arquivo a mais para achar e ligar. As da Apple pesam bem menos, porque já estão na memória para todos. Vinte pacotes não são um problema por si, se forem ligados **estaticamente**, dentro do próprio programa. É o normal com o [Swift Package Manager](/conceitos/swift-package-manager).

## Onde a abertura se perde

A primeira versão da Minha Horta fazia tudo no `init`:

```swift Antes.swift
import SwiftUI

@main
struct MinhaHortaApp: App {
    let especies = try! JSONDecoder().decode([Especie].self, from: Data(contentsOf: .arquivoDeEspecies))
    let regas = try! JSONDecoder().decode([Rega].self, from: Data(contentsOf: .arquivoDeRegas))
    let servico = Analitico(chave: "horta").comecar()

    var body: some Scene {
        WindowGroup { ListaDePlantas(resumo: Resumo(regas: regas, especies: especies)) }
    }
}
```

A lista mostra **vinte nomes**. Para isso, o aplicativo lê 60 mil regas e 3 mil espécies. Vamos medir as duas estratégias com arquivos de verdade no disco. A segunda guarda, ao **sair**, um arquivinho com o que a primeira tela mostra:

```swift Arquivos.swift
import Foundation

struct Especie: Codable { let id: Int; let nome: String; let dias: Int }
struct Rega: Codable { let planta: Int; let ml: Int; let quando: Double }
struct Cartao: Codable { let nome: String; let regas: Int }

struct Pasta {
    let raiz: URL
    func gravar<T: Encodable>(_ valor: T, _ nome: String) throws { try JSONEncoder().encode(valor).write(to: raiz.appending(path: nome)) }
    func ler<T: Decodable>(_ nome: String) throws -> T { try JSONDecoder().decode(T.self, from: Data(contentsOf: raiz.appending(path: nome))) }
}

func montarCartoes(_ pasta: Pasta) throws -> [Cartao] {
    let especies: [Especie] = try pasta.ler("especies.json")
    let regas: [Rega] = try pasta.ler("regas.json")
    let porPlanta = Dictionary(grouping: regas, by: \.planta).mapValues(\.count)
    return especies.prefix(20).map { Cartao(nome: $0.nome, regas: porPlanta[$0.id] ?? 0) }
}
```

```swift main.swift
let pasta = Pasta(raiz: FileManager.default.temporaryDirectory.appending(path: "codex-abertura"))
try FileManager.default.createDirectory(at: pasta.raiz, withIntermediateDirectories: true)
try pasta.gravar((0..<3_000).map { Especie(id: $0, nome: "Espécie \($0)", dias: 1 + $0 % 14) }, "especies.json")
try pasta.gravar((0..<60_000).map { Rega(planta: $0 % 80, ml: 200, quando: Double($0) * 60) }, "regas.json")
try pasta.gravar(montarCartoes(pasta), "primeira-tela.json")          // feito ao sair, da última vez

func mediana(_ trabalho: () throws -> [Cartao]) rethrows -> String {
    var cartoes = 0
    let tempos = try (0..<11).map { _ in try ContinuousClock().measure { cartoes = try trabalho().count } }.sorted()
    precondition(cartoes == 20)
    return (tempos[5] / .milliseconds(1)).formatted(.number.precision(.fractionLength(2))) + " ms"
}

print("ler tudo antes da lista:   ", try mediana { try montarCartoes(pasta) })
print("ler só o que a lista mostra:", try mediana { try pasta.ler("primeira-tela.json") })
try FileManager.default.removeItem(at: pasta.raiz)
```

```text
ler tudo antes da lista:    114.92 ms
ler só o que a lista mostra: 0.02 ms
```

No Linux, x86_64, com o disco já aquecido. Num telefone antigo, com o disco frio, a primeira linha é muito pior. O que se repete em qualquer máquina é a razão: **o trabalho cresce com o histórico da pessoa**, e quem usa há mais tempo abre mais devagar.

## Depois

```swift Depois.swift
@main
struct MinhaHortaApp: App {
    @State private var horta = HortaViewModel()

    var body: some Scene {
        WindowGroup {
            ListaDePlantas(cartoes: horta.cartoes)
                .task {
                    await horta.mostrarOsDeOntem()     // arquivinho, já na primeira tela
                    await horta.atualizar()            // banco completo, depois a rede
                }
        }
    }
}
```

| Trabalho | Quando |
| --- | --- |
| Ler os cartões da primeira tela | Na abertura |
| Abrir o banco completo, buscar no servidor | Logo depois, em `.task` |
| Catálogo de espécies | Quando a pessoa abrir a busca |
| Medição de uso, anúncios, configuração remota | Depois da primeira tela, sem ninguém esperar |
| Limpar cache, apagar fotos velhas | [Tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-em-swift) |

O **`static let`** ajuda: ele só é criado no primeiro uso. Guardar ali o catálogo de espécies já o tira da abertura.

## Medir

- **Instruments**, modelo **App Launch**: mostra as fases, o que a thread principal fazia e quando ficou parada.
- **Xcode Organizer**, em *Launch Time*: o tempo real nos aparelhos das pessoas, com a mediana e os 10% piores. O painel de *Launches* lista as funções que mais pesaram.
- **[Teste automático](/conceitos/testes-de-performance-com-xctest-em-swift)**, com `XCTApplicationLaunchMetric`.

Se a sua tela abre com uma rodinha, a medida oficial acaba cedo demais: a rodinha já é um primeiro quadro. No iOS 27, o MetricKit aceita somar o trabalho que falta:

```swift Estendida.swift
import MetricKit

func abrir(_ medidor: MetricManager, _ horta: HortaViewModel) async {
    await medidor.trackLaunchTask(id: "primeira-lista") {
        await horta.mostrarOsDeOntem()
    }
}
```

> [!sim] Mostre algo de verdade
>
> Os dados de ontem na tela valem mais que uma animação de espera. A pessoa começa a ler, e a lista se corrige sozinha se algo mudou.

> [!nao] Não encha a tela de lançamento de recados
>
> Ela deve parecer a primeira tela vazia. Logotipo com frase de efeito só deixa a espera mais evidente. Os detalhes estão em [ícone e tela de abertura](/conceitos/icone-tela-de-abertura-e-identidade-em-swift).

> [!atencao] O iOS tem um cronômetro próprio
>
> Existe um vigia (*watchdog*) que **encerra** o aplicativo que demora demais para abrir. Ele não age com o depurador do Xcode ligado. O programa que “só fecha no aparelho do cliente” pode ser isso: procure o relatório no Organizer.
