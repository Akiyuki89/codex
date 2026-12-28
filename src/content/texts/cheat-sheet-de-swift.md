> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Cada linha diz **o que você quer**, o que **escrever** e **o que dá**. Quando a linha não bastar, siga o link embaixo da tabela. As telas estão no [cheat sheet de SwiftUI](/conceitos/cheat-sheet-de-swiftui).

> [!analogia] O dicionário de bolso
>
> Quem viaja leva no casaco um **dicionário de bolso**. Ele não ensina a língua: não tem gramática, nem sotaque, nem conversa. Mas na padaria, com a fila atrás, o dedo acha “pão” em três segundos, e a viagem **continua**. Quem já sabe montar a frase usa melhor cada palavra que encontra ali.

```animacao
dicionario-de-bolso-sw
```

As tabelas usam sempre a mesma horta:

```swift
import Foundation

struct Planta { var nome: String; var dias: Int; var sol = false }

let plantas = [Planta(nome: "Hortelã", dias: 2), Planta(nome: "Alecrim", dias: 7, sol: true),
               Planta(nome: "Tomate", dias: 1, sol: true)]
let dias = [3, 1, 2]
let br = Locale(identifier: "pt_BR")
let apelido: String? = nil
let nota: String? = "sol da manhã"
```

Na coluna **Dá**, uma planta aparece pelo nome, e um optional, pelo valor que tem dentro. A seta mostra o que perguntamos depois da linha: `par.nome` → `Tomate`.

## Nomes e tipos

| Quero | Escreva | Dá |
| --- | --- | --- |
| Valor que não muda | `let vasos = 12` | `12` |
| Valor que muda | `var regas = 0; regas += 1` | `1` |
| Dizer o tipo | `let litros: Double = 2` | `2.0` |
| Inteiro em número com vírgula | `Double(7) / 2` | `3.5` |
| Número com vírgula em inteiro (corta) | `Int(2.9)` | `2` |
| Texto em número, se der | `Int("12a")` | `nil` |
| Duas coisas juntas | `let par = (nome: "Tomate", dias: 1)` | `par.nome` → `Tomate` |
| Separar as duas | `let (nome, dias) = ("Tomate", 1)` | `"\(nome) \(dias)"` → `Tomate 1` |
| Outro nome para um tipo | `typealias Litros = Double` | `Litros(3)` → `3.0` |

Mais: [let e var](/conceitos/let-e-var-em-swift), [inferência](/conceitos/inferencia-de-tipos-em-swift), [tipos básicos](/conceitos/tipos-basicos-e-conversoes-em-swift), [tuplas](/conceitos/tuplas-em-swift).

## Números

| Quero | Escreva | Dá |
| --- | --- | --- |
| Divisão inteira, e o resto | `(17 / 5, 17 % 5)` | `(3, 2)` |
| Resto que nunca é negativo | `let i = -1, n = 7; let r = ((i % n) + n) % n` | `6` |
| Arredondar | `2.5.rounded()` | `3.0` |
| Prender entre dois limites | `min(max(130, 0), 100)` | `100` |
| Sortear | `Int.random(in: 1...6)` | um número de 1 a 6 |
| É múltiplo? | `21.isMultiple(of: 7)` | `true` |
| Dinheiro, sem erro de centavo | `Decimal(string: "0.1")! * 3` | `0.3` |
| Escrever em reais | `Decimal(35).formatted(.currency(code: "BRL").locale(br))` | `R$ 35,00` |
| Duas casas | `3.14159.formatted(.number.precision(.fractionLength(2)).locale(br))` | `3,14` |
| Porcentagem | `0.25.formatted(.percent.locale(br))` | `25%` |
| Somar sem parar o programa ao passar do limite | `UInt8.max &+ 1` | `0` |
| Saber se passou do limite | `UInt8.max.addingReportingOverflow(1).overflow` | `true` |

Mais: [números, dinheiro e Decimal](/conceitos/numeros-dinheiro-e-decimal-em-swift).

## Texto

| Quero | Escreva | Dá |
| --- | --- | --- |
| Encaixar um valor | `"Regar em \(2 + 1) dias"` | `Regar em 3 dias` |
| Quantas letras | `"Hortelã".count` | `7` |
| Está em branco? | `"  ".allSatisfy(\.isWhitespace)` | `true` |
| Tirar espaços das pontas | `" alecrim ".trimmingCharacters(in: .whitespaces)` | `alecrim` |
| Maiúsculas | `"tomate".uppercased()` | `TOMATE` |
| Tem este pedaço? | `"Tomate cereja".contains("cereja")` | `true` |
| Tem, sem ligar para acento e maiúscula | `"Hortelã".localizedStandardContains("hortela")` | `true` |
| Começa com | `"Alecrim".hasPrefix("Al")` | `true` |
| Trocar | `"sol e sol".replacing("sol", with: "sombra")` | `sombra e sombra` |
| Quebrar | `"sol,água,terra".split(separator: ",")` | `[sol, água, terra]` |
| Juntar | `["sol", "água"].joined(separator: " e ")` | `sol e água` |
| Primeira letra | `"Tomate".first` | `T` |
| As três primeiras | `"Tomate".prefix(3)` | `Tom` |
| Uma posição do meio | `let t = "Tomate"; let i = t.index(t.startIndex, offsetBy: 2)` | `t[i]` → `m` |
| Várias linhas: aspas triplas, sozinhas na linha de abrir e na de fechar | `"""` |  |
| Barra sem ser especial | `#"C:\horta"#` | `C:\horta` |
| Padrão | `"vaso 12".firstMatch(of: /\d+/)?.output` | `12` |
| Pedaços do padrão | `let m = "2 L, 3 dias".firstMatch(of: /(\d+) L, (\d+) dias/)!` | `"\(m.1) e \(m.2)"` → `2 e 3` |

Mais: [strings](/conceitos/strings-e-caracteres-em-swift), [expressões regulares](/conceitos/expressoes-regulares-em-swift).

## Datas

| Quero | Escreva |
| --- | --- |
| Agora | `Date.now` |
| Daqui a três dias, no calendário | `Calendar.current.date(byAdding: .day, value: 3, to: .now)` |
| Começo do dia | `Calendar.current.startOfDay(for: .now)` |
| É hoje? | `Calendar.current.isDateInToday(.now)` |
| Dias entre duas datas | `Calendar.current.dateComponents([.day], from: inicio, to: fim).day` |
| Mostrar para a pessoa | `Date.now.formatted(date: .abbreviated, time: .shortened)` |
| Mandar para o servidor | `Date.now.formatted(.iso8601)` |
| Ler do servidor | `try Date("2027-01-15T10:00:00Z", strategy: .iso8601)` |

Aqui, `inicio` e `fim` são duas datas. Um dia não tem sempre 24 horas. Some **dias** pelo calendário, e nunca `86400` segundos. Mais: [datas e fusos](/conceitos/datas-e-fusos-horarios-em-swift).

## Optionals

| Quero | Escreva | Dá |
| --- | --- | --- |
| Um valor para o lugar do nil | `apelido ?? "sem apelido"` | `sem apelido` |
| Continuar só se existir | `nota?.count` | `12` |
| Usar se existir | `var r = "nada"; if let nota { r = nota }` | `sol da manhã` |
| Transformar o que está dentro | `nota.map { $0.uppercased() }` | `SOL DA MANHÃ` |
| Transformar em algo que também pode faltar | `Optional("12").flatMap { Int($0) }` | `12` |
| Existe? | `apelido != nil` | `false` |
| Tirar os nil de uma lista | `["1", "x", "3"].compactMap { Int($0) }` | `[1, 3]` |
| O valor de um dicionário | `["sol": 6]["sombra", default: 0]` | `0` |

Dentro de uma função, saia cedo:

```swift Regar.swift
func regar(_ nome: String?) -> String {
    guard let nome, !nome.isEmpty else { return "qual planta?" }
    return "regando \(nome)"          // daqui para baixo, nome existe
}
```

O `!` derruba o aplicativo quando o valor falta. Mais: [o que é um optional](/conceitos/o-que-e-um-optional-em-swift), [if let e guard let](/conceitos/if-let-e-guard-let-em-swift), [`?.` e `??`](/conceitos/encadeamento-opcional-e-valor-padrao-em-swift), [o perigo do `!`](/conceitos/o-perigo-da-exclamacao-em-swift).

## Decidir e repetir

| Quero | Escreva | Dá |
| --- | --- | --- |
| Escolher um valor | `let v = if dias.count > 2 { "muitos" } else { "poucos" }` | `muitos` |
| A forma curta | `dias.isEmpty ? "nada" : "algo"` | `algo` |
| De 1 a 3, com o 3 | `Array(1...3)` | `[1, 2, 3]` |
| De 0 a 2, sem o 3 | `Array(0..<3)` | `[0, 1, 2]` |
| De trás para a frente | `Array((1...3).reversed())` | `[3, 2, 1]` |
| Pulando | `Array(stride(from: 0, to: 10, by: 4))` | `[0, 4, 8]` |
| Só alguns | `var r: [Int] = []; for d in dias where d > 1 { r.append(d) }` | `[3, 2]` |
| Com a posição | `var r: [String] = []; for (i, d) in dias.enumerated() { r.append("\(i):\(d)") }` | `r.joined(separator: " ")` → `0:3 1:1 2:2` |
| Enquanto | `var n = 100, voltas = 0; while n > 1 { n /= 2; voltas += 1 }` | `6` |
| Sair do laço de fora | `var r = 0; fora: for a in 1...9 { for b in 1...9 where a * b == 12 { r = a; break fora } }` | `2` |

```swift main.swift
func conselho(_ dias: Int, sol: Bool) -> String {
    switch (dias, sol) {
    case (0, _): "acabou de regar"
    case (1...3, false): "pode esperar"
    case (let d, true) where d > 5: "corra: \(d) dias no sol"
    case (..<0, _): "data errada"
    default: "olhe a terra"
    }
}
for (d, s) in [(0, true), (2, false), (7, true), (4, false), (-1, false)] { print(conselho(d, sol: s)) }
```

```text
acabou de regar
pode esperar
corra: 7 dias no sol
olhe a terra
data errada
```

Mais: [if, guard e switch](/conceitos/if-guard-e-switch-em-swift), [repetições](/conceitos/repeticoes-e-intervalos-em-swift), [padrões](/conceitos/casamento-de-padroes-em-swift), [como expressões](/conceitos/if-e-switch-como-expressoes-em-swift).

## Funções e closures

| Quero | Escreva | Dá |
| --- | --- | --- |
| Um valor que volta | `func dobro(_ n: Int) -> Int { n * 2 }` | `dobro(4)` → `8` |
| Nome por fora, nome por dentro | `func regar(com litros: Int) -> Int { litros }` | `regar(com: 2)` → `2` |
| Valor padrão | `func luz(horas: Int = 6) -> Int { horas }` | `luz()` → `6` |
| Quantos vierem | `func soma(_ n: Int...) -> Int { n.reduce(0, +) }` | `soma(1, 2, 3)` → `6` |
| Mudar o que recebeu | `func zerar(_ n: inout Int) { n = 0 }; var x = 5; zerar(&x)` | `0` |
| Função guardada num nome | `let triplo = { (n: Int) in n * 3 }` | `triplo(3)` → `9` |
| Receber uma função | `func duas(_ f: (Int) -> Int) -> Int { f(f(1)) }` | `duas { $0 + 10 }` → `21` |
| Fazer na saída, aconteça o que for | `var r = ""; do { defer { r += "fim" }; r += "meio, " }` | `meio, fim` |

Uma closure que fica guardada para depois leva `@escaping` no tipo. Mais: [funções](/conceitos/funcoes-e-rotulos-de-argumento-em-swift), [inout](/conceitos/parametros-inout-em-swift), [closures](/conceitos/closures-em-swift), [as que escapam](/conceitos/closures-que-escapam-em-swift), [defer](/conceitos/defer-em-swift).

## Array, Set e Dictionary

| Quero | Escreva | Dá |
| --- | --- | --- |
| Pôr no fim | `var a = [1, 2]; a.append(3)` | `[1, 2, 3]` |
| Pôr no começo | `var a = [1, 2]; a.insert(0, at: 0)` | `[0, 1, 2]` |
| Tirar por condição | `var a = [1, 2, 3]; a.removeAll { $0 == 2 }` | `[1, 3]` |
| Primeiro e último | `(dias.first!, dias.last!)` | `(3, 2)` |
| Está lá? | `dias.contains(3)` | `true` |
| Onde está | `dias.firstIndex(of: 2)` | `2` |
| Um pedaço | `Array([10, 20, 30, 40][1...2])` | `[20, 30]` |
| Sem o primeiro | `Array(dias.dropFirst())` | `[1, 2]` |
| Sem repetidos (a ordem se perde) | `Set([1, 1, 2]).count` | `2` |
| O que os dois têm | `Set([1, 2, 3]).intersection([2, 3, 4]).sorted()` | `[2, 3]` |
| Um que falta no outro | `Set([1, 2, 3]).subtracting([2]).sorted()` | `[1, 3]` |
| Guardar por nome | `var d = ["sol": 6]; d["sombra"] = 2` | `d["sombra"]` → `2` |
| Contar ocorrências | `var d: [Character: Int] = [:]; for c in "banana" { d[c, default: 0] += 1 }` | `d["a"]` → `3` |
| Percorrer em ordem | `let d = ["b": 2, "a": 1]; let r = d.sorted { $0.key < $1.key }` | `r.map { "\($0.key)=\($0.value)" }.joined(separator: " ")` → `a=1 b=2` |

| Operação | Array | Set | Dictionary |
| --- | --- | --- | --- |
| Procurar um valor | Olha um a um | Vai direto | Vai direto, pela chave |
| Pôr no fim | Rápido | Não tem fim | Não tem fim |
| Pôr ou tirar no começo | Empurra todos | Não tem começo | Não tem começo |
| Guarda a ordem | Sim | Não | Não |
| Aceita repetido | Sim | Não | Só no valor |

Mais: [as três coleções](/conceitos/array-set-e-dictionary-em-swift), [fatias](/conceitos/fatias-de-colecoes-em-swift), [filas e pilhas](/conceitos/filas-e-pilhas-em-swift).

## Transformar coleções

| Quero | Escreva | Dá |
| --- | --- | --- |
| Trocar cada um | `plantas.map(\.nome)` | `["Hortelã", "Alecrim", "Tomate"]` |
| Só os que servem | `plantas.filter(\.sol)` | `[Alecrim, Tomate]` |
| Reduzir a um valor | `plantas.reduce(0) { $0 + $1.dias }` | `10` |
| Montar outra coleção | `dias.reduce(into: Set<Int>()) { $0.insert($1 % 2) }.sorted()` | `[0, 1]` |
| Abrir listas de dentro | `[[1, 2], [3]].flatMap { $0 }` | `[1, 2, 3]` |
| Ordenar | `plantas.sorted { $0.dias > $1.dias }` | `[Alecrim, Hortelã, Tomate]` |
| Ordenar por dois critérios | `plantas.sorted { ($0.sol ? 0 : 1, $0.nome) < ($1.sol ? 0 : 1, $1.nome) }` | `[Alecrim, Tomate, Hortelã]` |
| Ordenar nomes como gente | `["vaso 10", "vaso 9"].sorted { $0.localizedStandardCompare($1) == .orderedAscending }` | `["vaso 9", "vaso 10"]` |
| O maior | `plantas.max { $0.dias < $1.dias }` | `Alecrim` |
| Agrupar | `Dictionary(grouping: plantas, by: \.sol)[true]` | `[Alecrim, Tomate]` |
| Dicionário por nome | `Dictionary(uniqueKeysWithValues: plantas.map { ($0.nome, $0.dias) })["Tomate"]` | `1` |
| Andar em duas listas | `zip(["a", "b"], [1, 2]).map { "\($0)\($1)" }` | `["a1", "b2"]` |
| Algum? Todos? | `(plantas.contains(where: \.sol), plantas.allSatisfy(\.sol))` | `(true, false)` |
| Quantos | `plantas.count(where: \.sol)` | `2` |
| O primeiro que serve | `plantas.first { $0.dias > 1 }` | `Hortelã` |
| Parar no meio de lista enorme | `(1...1_000_000).lazy.map { $0 * 3 }.first { $0 > 100 }` | `102` |

Mais: [map, filter e reduce](/conceitos/map-filter-e-reduce-em-swift), [ordenar e agrupar](/conceitos/ordenar-agrupar-e-juntar-em-swift), [coleções preguiçosas](/conceitos/colecoes-preguicosas-em-swift), [key paths](/conceitos/key-paths-em-swift).

## Tipos

```swift main.swift
import Foundation

protocol Regavel {                              // o que um tipo sabe fazer
    var dias: Int { get }
    mutating func regar()
}

struct Vaso: Regavel, Identifiable, Codable, Equatable {
    let id: Int
    var nome: String { didSet { nome = nome.trimmingCharacters(in: .whitespaces) } }
    var dias = 0
    var precisa: Bool { dias > 2 }              // calculada a cada leitura
    static let maximo = 40                      // uma para o tipo todo

    mutating func regar() { dias = 0 }
}

extension Regavel {                             // vale para todos que seguem
    func resumo() -> String { "\(dias) dias sem água" }
}

enum Clima: Equatable {
    case sol(horas: Int), chuva, nublado
    var regar: Bool {
        switch self {
        case .sol(let horas): horas > 4
        case .chuva: false
        case .nublado: true
        }
    }
}

final class Horta {                             // compartilhada, por referência
    private(set) var vasos: [Vaso] = []
    init(vasos: [Vaso] = []) { self.vasos = vasos }
    deinit { print("horta encerrada") }
    subscript(nome: String) -> Vaso? { vasos.first { $0.nome == nome } }
}

var a = Vaso(id: 1, nome: "Alecrim", dias: 7)
let b = a                                       // struct: cópia
a.regar()
a.nome = " Alecrim do sul "
print(a.nome, a.dias, b.dias, b.precisa, a == b)
print(b.resumo(), Clima.sol(horas: 6).regar)
do {
    let horta = Horta(vasos: [a]), mesma = horta    // class: a mesma
    print(horta === mesma, horta["Alecrim do sul"]?.id ?? 0, horta["Rosa"]?.id ?? 0)
}
```

```text
Alecrim do sul 0 7 true false
7 dias sem água true
true 1 0
horta encerrada
```

| Preciso | Use |
| --- | --- |
| Guardar dados, copiar sem susto | [`struct`](/conceitos/structs-em-swift), a escolha padrão |
| Uma coisa só, vista por vários | [`class`](/conceitos/classes-em-swift), de preferência `final` |
| Um entre alguns casos | [`enum`](/conceitos/enums-com-valores-associados-em-swift) |
| Estado que várias tarefas mudam | [`actor`](/conceitos/actors-em-swift) |
| Combinar o que um tipo precisa ter | [`protocol`](/conceitos/protocolos-em-swift) |

Mais: [struct ou classe](/conceitos/struct-ou-classe-em-swift), [construtores](/conceitos/construtores-e-inicializacao-em-swift), [propriedades](/conceitos/propriedades-e-observadores-em-swift), [extensions](/conceitos/extensions-em-swift), [subscripts](/conceitos/subscripts-em-swift).

## Protocolos prontos

| Siga | E ganhe |
| --- | --- |
| `Equatable` | `==` e `!=` |
| `Hashable` | Entrar em `Set` e ser chave de `Dictionary` |
| `Comparable` | `<`, `sorted()`, `max()` |
| `Identifiable` | Um `id`, que listas do SwiftUI usam |
| `Codable` | Virar JSON e voltar |
| `CaseIterable` | `allCases`, a lista dos casos de um `enum` |
| `CustomStringConvertible` | O texto que `print` mostra |
| `Sendable` | Passar de uma tarefa para outra com segurança |
| `Error` | Ser lançado com `throw` |
| `Sequence` | `for in`, `map` e companhia |

Mais: [Hashable, Equatable e Comparable](/conceitos/hashable-equatable-e-comparable-em-swift), [Codable](/conceitos/codable-em-swift), [Sendable](/conceitos/sendable-e-a-verificacao-do-swift-6), [sequência própria](/conceitos/criar-a-sua-propria-sequencia-em-swift).

## Generics, some e any

| Escreva | Quer dizer |
| --- | --- |
| `func maior<T: Comparable>(_ a: T, _ b: T) -> T` | Vale para qualquer tipo comparável, o mesmo nos dois |
| `func tocar(_ p: some Regavel)` | Um tipo só, que o compilador conhece |
| `func criar() -> some Regavel` | Devolve sempre o mesmo tipo, sem dizer qual |
| `var lista: [any Regavel]` | Tipos misturados; decide na hora de rodar |
| `associatedtype Item` | O protocolo deixa um tipo em aberto |
| `func usar(_ c: some Collection<Int>)` | Uma coleção qualquer, de inteiros |
| `extension Array where Element == Int` | Só para listas de inteiros |

Mais: [generics](/conceitos/generics-em-swift), [tipos associados](/conceitos/tipos-associados-em-swift), [some e any](/conceitos/some-e-any-em-swift), [extensões com condições](/conceitos/extensoes-com-condicoes-em-swift).

## Erros

```swift main.swift
enum ErroDaHorta: Error { case semAgua(faltam: Int), vasoQuebrado }

func encher(_ litros: Int) throws(ErroDaHorta) -> String {
    guard litros <= 5 else { throw .semAgua(faltam: litros - 5) }
    return "regador com \(litros) L"
}

do {
    print(try encher(3))
    print(try encher(8))
} catch .semAgua(let faltam) {
    print("faltam \(faltam) L")
} catch {
    print("outro erro: \(error)")
}
print((try? encher(9)) ?? "deu errado, e não importa por quê")
print(Result { try encher(2) })
```

```text
regador com 3 L
faltam 3 L
deu errado, e não importa por quê
success("regador com 2 L")
```

| Quando | Use |
| --- | --- |
| Pode falhar, e quem chama resolve | `throws` e `do`/`catch` |
| Só importa se deu certo | `try?` |
| Guardar o resultado para depois | [`Result`](/conceitos/result-em-swift) |
| Seria defeito seu, e só no desenvolvimento | `assert` |
| Seria defeito seu, e não dá para seguir | `precondition`, `fatalError` |

Mais: [throws, try e catch](/conceitos/throws-try-e-catch-em-swift), [erros próprios](/conceitos/erros-proprios-e-erros-com-tipo-em-swift), [precondition e assert](/conceitos/precondition-assert-e-fatalerror-em-swift).

## Tarefas ao mesmo tempo

```swift main.swift
import Foundation

actor Regador {                                  // um de cada vez
    private(set) var litros = 5
    func tirar(_ n: Int) -> Bool {
        guard litros >= n else { return false }
        litros -= n
        return true
    }
}

func umidade(_ vaso: Int) async throws -> Int {
    try await Task.sleep(for: .milliseconds(20))
    try Task.checkCancellation()
    return vaso * 10
}

async let a = umidade(1)                         // duas em paralelo
async let b = umidade(2)
print(try await a + b)

let todas = try await withThrowingTaskGroup(of: Int.self) { grupo in
    for vaso in 1...4 { grupo.addTask { try await umidade(vaso) } }
    var soma = 0
    for try await n in grupo { soma += n }       // na ordem em que terminam
    return soma
}
print(todas)

let regador = Regador()
print(await regador.tirar(4), await regador.tirar(4), await regador.litros)

let passos = AsyncStream { canal in for n in 1...3 { canal.yield(n) }; canal.finish() }
for await n in passos { print("passo", n, terminator: " ") }
print()

let demorada = Task { try await umidade(9) }
demorada.cancel()
print(await demorada.result)
```

```text
30
100
true false 1
passo 1 passo 2 passo 3
failure(Swift.CancellationError())
```

| Quero | Escreva |
| --- | --- |
| Esperar | `await` |
| Chamar código assíncrono de um lugar comum | `Task { }` |
| Um número fixo, em paralelo | `async let` |
| Um número qualquer, em paralelo | `withTaskGroup`, `withThrowingTaskGroup` |
| Mexer na tela | `@MainActor` |
| Tirar conta pesada da thread principal | `@concurrent func` |
| Proteger um valor, sem `await` | `Mutex` |
| Adaptar função antiga, com aviso no fim | `withCheckedThrowingContinuation` |
| Vários valores ao longo do tempo | `AsyncStream` |

Mais: [async e await](/conceitos/funcoes-assincronas-em-swift), [Task e cancelamento](/conceitos/task-e-cancelamento-em-swift), [async let e grupos](/conceitos/async-let-e-taskgroup-em-swift), [actors](/conceitos/actors-em-swift), [MainActor](/conceitos/mainactor-em-swift), [Mutex](/conceitos/mutex-e-atomics-em-swift), [AsyncStream](/conceitos/asyncstream-em-swift), [continuations](/conceitos/continuations-em-swift).

## Memória

| Escreva | Quando |
| --- | --- |
| `[weak self]` | A closure fica guardada e o objeto pode ir embora antes |
| `weak var dono` | O filho aponta para o pai |
| `unowned` | O outro **sempre** vive mais; se não viver, o programa cai |
| `consuming`, `borrowing` | Dizer quem fica com o valor |
| `struct Arquivo: ~Copyable` | Um valor que não pode ter cópia |
| `InlineArray`, `Span` | Trecho pequeno e quente, sem reservar memória à parte |

Mais: [ciclos de referência](/conceitos/weak-unowned-e-ciclos-de-referencia-em-swift), [closures que prendem](/conceitos/closures-que-prendem-objetos-em-swift), [cópia só quando muda](/conceitos/copia-so-quando-muda-em-swift), [sem cópia](/conceitos/tipos-que-nao-podem-ser-copiados-em-swift), [InlineArray e Span](/conceitos/inlinearray-e-span-em-swift).

## Quem enxerga

| Palavra | Enxerga |
| --- | --- |
| `private` | O tipo, e as extensões dele no mesmo arquivo |
| `fileprivate` | O arquivo |
| `internal` | O módulo; é o padrão, não se escreve |
| `package` | Todos os módulos do mesmo pacote |
| `public` | Todo mundo, sem poder herdar |
| `open` | Todo mundo, e pode herdar |
| `private(set) var` | Todos leem, só o tipo muda |

Mais: [módulos e controle de acesso](/conceitos/modulos-e-controle-de-acesso-em-swift).

## Marcas com arroba e cerquilha

| Marca | Serve para |
| --- | --- |
| `@discardableResult` | Quem chama pode ignorar o resultado |
| `@available(iOS 26, *)` | Só existe dessa versão em diante |
| `if #available(iOS 26, *) { }` | Usar se o aparelho tiver |
| `@Observable` | O SwiftUI percebe quando muda |
| `@resultBuilder` | Montar [listas de blocos](/conceitos/result-builders-em-swift), como no SwiftUI |
| `@propertyWrapper` | Uma [regra em volta](/conceitos/property-wrappers-em-swift) da propriedade |
| `#if DEBUG` … `#endif` | Código que não vai para a loja |
| `#Preview { }` | Ver a tela no Xcode |
| `#expect(…)`, `@Test` | [Testar](/conceitos/swift-testing) |

Mais: [macros](/conceitos/macros-em-swift).

## O compilador disse

| Mensagem | O que houve | O que fazer |
| --- | --- | --- |
| `cannot find 'regas' in scope` | O nome não existe aqui | Conferir a grafia, o `import` e as chaves |
| `cannot use mutating member on immutable value` | É um `let` | Trocar por `var`, se precisa mudar |
| `value of optional type 'String?' must be unwrapped` | Pode ser `nil` | [`if let`, `guard let`](/conceitos/if-let-e-guard-let-em-swift) ou `??` |
| `binary operator '*' cannot be applied to operands of type 'Int' and 'Double'` | Tipos diferentes na conta | [Converter](/conceitos/tipos-basicos-e-conversoes-em-swift): `Double(a) * b` |
| `missing argument label 'vaso:' in call` | Faltou o [rótulo](/conceitos/funcoes-e-rotulos-de-argumento-em-swift) | `regar(vaso: 1)` |
| `switch must be exhaustive` | Falta um caso | Escrever o caso; `default` só se fizer sentido |
| `type 'Vaso' does not conform to protocol 'Regavel'` | Falta algo que o protocolo pede | Aceitar a correção do Xcode e preencher |
| `left side of mutating operator isn't mutable: 'self' is immutable` | O método muda a `struct` | Marcar com [`mutating`](/conceitos/metodos-que-modificam-em-swift) |
| `call can throw but is not marked with 'try'` | A função pode falhar | `try`, dentro de `do` ou de função `throws` |
| `errors thrown from here are not handled` | Ninguém trata o erro | `do`/`catch`, ou `throws` na sua função |
| `'async' call in a function that does not support concurrency` | `await` em função comum | Marcar com `async`, ou abrir uma `Task` |
| `class 'Horta' has no initializers` | Propriedade sem valor inicial | Dar um valor, ou escrever o [`init`](/conceitos/construtores-e-inicializacao-em-swift) |
| `converting non-escaping parameter … may allow it to escape` | A closure foi guardada | [`@escaping`](/conceitos/closures-que-escapam-em-swift) no tipo |
| `static property 'n' is not concurrency-safe` | Variável global que todos mudam | `let`, ou [`@MainActor`](/conceitos/mainactor-em-swift) |
| `sending value of non-Sendable type … risks causing data races` | Duas tarefas mexeriam no mesmo objeto | [Actor, struct ou `Sendable`](/conceitos/sendable-e-a-verificacao-do-swift-6) |

Leia sempre a **primeira** mensagem: as outras costumam ser consequência. Mais: [ler as mensagens do compilador](/conceitos/ler-as-mensagens-do-compilador-em-swift).

> [!sim] Prefira a linha que diz o que quer
>
> `contains(where:)` no lugar de `filter { }.isEmpty`; `count(where:)` no lugar de `filter { }.count`. Fica mais claro e não monta uma lista só para jogar fora.

> [!nao] Não copie sem trocar os nomes
>
> `a`, `b` e `r` servem numa tabela. No seu projeto, daqui a um mês, ninguém saberá o que eram.

> [!atencao] As listas mudam de tamanho
>
> `dias[9]` numa lista de três derruba o aplicativo. Quando a posição vem de fora, confira com `dias.indices.contains(9)`.
