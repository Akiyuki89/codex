> [!definicao]
>
> Uma **entidade** é uma coisa do assunto que tem identidade e regras próprias, como uma planta. Ela continua sendo a mesma planta depois de regada ou trocada de lugar. Um **caso de uso** é uma tarefa que alguém quer cumprir, como “cadastrar uma planta”. A entidade diz o que é **permitido**. O caso de uso diz **o que fazer**, em ordem.

> [!analogia] As regras e as jogadas do xadrez
>
> O **bispo** anda na diagonal. Isso vale no torneio, no parque e na partida pelo correio, e a peça não aceita outra coisa. Já o **roque** é uma jogada: olha se o rei já se moveu, se o caminho está livre, e move **duas** peças numa ordem. A jogada usa as regras das peças e não as inventa. Quem escreve a jogada não precisa repetir que o bispo anda na diagonal.

```animacao
regras-e-jogadas-sw
```

## Começar pelo valor

Antes da planta, um tipo menor. O intervalo entre regas é um número, mas nem todo número serve: 0 não faz sentido, 900 é engano. Um **objeto de valor** é um tipo pequeno, sem identidade, que só existe se for válido:

```swift Dominio/Intervalo.swift
import Foundation

struct Intervalo: Equatable, Sendable {
    let dias: Int

    init?(dias: Int) {
        guard (1...60).contains(dias) else { return nil }
        self.dias = dias
    }
}
```

Depois disso, **nenhuma** outra parte do código precisa perguntar se o intervalo é maior que zero. Quem tem um `Intervalo` na mão já tem um válido.

## A entidade

```swift Dominio/Planta.swift
enum ErroDePlanta: Error, Equatable {
    case semNome
    case regaNoFuturo
    case regaAntesDaUltima
}

struct Planta: Identifiable, Sendable {
    let id: UUID
    private(set) var nome: String
    private(set) var intervalo: Intervalo
    private(set) var ultimaRega: Date?

    init(id: UUID = UUID(), nome: String, intervalo: Intervalo) throws(ErroDePlanta) {
        self.id = id
        self.nome = try Planta.arrumar(nome)
        self.intervalo = intervalo
    }

    mutating func regar(em momento: Date, agora: Date) throws(ErroDePlanta) {
        guard momento <= agora else { throw .regaNoFuturo }
        if let ultimaRega, momento < ultimaRega { throw .regaAntesDaUltima }
        ultimaRega = momento
    }

    /// Dias de atraso. Zero é “hoje”; negativo, ainda falta.
    func atraso(em agora: Date, calendario: Calendar) -> Int {
        guard let ultimaRega else { return 0 }
        let inicio = calendario.startOfDay(for: ultimaRega)
        let fim = calendario.startOfDay(for: agora)
        return (calendario.dateComponents([.day], from: inicio, to: fim).day ?? 0) - intervalo.dias
    }

    private static func arrumar(_ nome: String) throws(ErroDePlanta) -> String {
        let limpo = nome.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !limpo.isEmpty else { throw .semNome }
        return limpo
    }
}
```

Três decisões seguram a verdade:

- **`private(set)`**: qualquer um lê a última rega, e só a planta escreve. Ninguém pula o `regar`.
- **O `init` lança erro**: não existe planta sem nome, nem por um instante.
- **`throws(ErroDePlanta)`**: o [erro tem tipo](/conceitos/erros-proprios-e-erros-com-tipo-em-swift), e quem chama sabe exatamente o que pode dar errado.

## Os casos de uso

A Minha Horta grátis aceita **três** plantas. Essa regra não é da planta: uma planta não sabe quantas outras existem. Ela pertence à tarefa de cadastrar.

```swift Aplicacao/CadastrarPlanta.swift
protocol RepositorioDePlantas: Sendable {
    func todas() async throws -> [Planta]
    func guardar(_ planta: Planta) async throws
}

enum ErroDeCadastro: Error, Equatable {
    case limiteDoPlano(Int)
    case intervaloInvalido
    case nomeRepetido
}

struct CadastrarPlanta: Sendable {
    let plantas: any RepositorioDePlantas
    let temPlus: @Sendable () async -> Bool
    static let limiteGratis = 3

    func callAsFunction(nome: String, dias: Int) async throws -> Planta {
        guard let intervalo = Intervalo(dias: dias) else { throw ErroDeCadastro.intervaloInvalido }
        let nova = try Planta(nome: nome, intervalo: intervalo)

        let atuais = try await plantas.todas()
        if atuais.contains(where: { $0.nome.lowercased() == nova.nome.lowercased() }) {
            throw ErroDeCadastro.nomeRepetido
        }
        if atuais.count >= Self.limiteGratis, await !temPlus() {
            throw ErroDeCadastro.limiteDoPlano(Self.limiteGratis)
        }
        try await plantas.guardar(nova)
        return nova
    }
}
```

O segundo caso de uso responde a uma pergunta, “o que rego hoje?”, já na ordem certa:

```swift Aplicacao/RegasDeHoje.swift
struct RegasDeHoje: Sendable {
    let plantas: any RepositorioDePlantas
    let calendario: Calendar

    func callAsFunction(em agora: Date) async throws -> [(nome: String, atraso: Int)] {
        try await plantas.todas()
            .map { (nome: $0.nome, atraso: $0.atraso(em: agora, calendario: calendario)) }
            .filter { $0.atraso >= 0 }
            .sorted { ($1.atraso, $0.nome) < ($0.atraso, $1.nome) }
    }
}
```

A comparação do `sorted` usa duas tuplas: primeiro o **maior** atraso, e, no empate, a ordem alfabética.

## Rodar as tarefas

Sem banco e sem tela, com um repositório na memória:

```swift main.swift
actor NaMemoria: RepositorioDePlantas {
    private var lista: [Planta] = []
    func todas() -> [Planta] { lista }
    func guardar(_ planta: Planta) {
        lista.removeAll { $0.id == planta.id }
        lista.append(planta)
    }
}

let repositorio = NaMemoria()
let cadastrar = CadastrarPlanta(plantas: repositorio, temPlus: { false })

for (nome, dias) in [("  Hortelã ", 1), ("hortelã", 2), ("", 3), ("Tomate", 0), ("Cacto", 15), ("Alface", 1), ("Salsa", 2)] {
    do {
        let nova = try await cadastrar(nome: nome, dias: dias)
        print("cadastrada:", nova.nome)
    } catch {
        print("recusada:  ", "“\(nome)”", error)
    }
}

let agora = Date(timeIntervalSince1970: 1_798_455_600)
for var planta in await repositorio.todas() where planta.nome != "Alface" {
    try planta.regar(em: agora - 4 * 86_400, agora: agora)
    await repositorio.guardar(planta)
}
let hoje = try await RegasDeHoje(plantas: repositorio, calendario: .current)(em: agora)
print("hoje:", hoje.map { "\($0.nome) (\($0.atraso))" })
```

```text
cadastrada: Hortelã
recusada:   “hortelã” nomeRepetido
recusada:   “” semNome
recusada:   “Tomate” intervaloInvalido
cadastrada: Cacto
cadastrada: Alface
recusada:   “Salsa” limiteDoPlano(3)
hoje: ["Hortelã (3)", "Alface (0)"]
```

Leia as recusas: duas vieram do **caso de uso** olhando os outros dados (`nomeRepetido`, `limiteDoPlano`), uma da **entidade** (`semNome`) e uma do **valor** (`intervaloInvalido`). Cada regra falou do seu lugar.

## De quem é a regra?

| Regra | Dono | A pergunta que decide |
| --- | --- | --- |
| Rega não pode ser no futuro | Entidade | Vale em **qualquer** tarefa? Sim |
| Intervalo entre 1 e 60 | Valor | É sobre **um** dado só? Sim |
| Nome não pode repetir na horta | Caso de uso | Precisa olhar **outras** plantas |
| Três plantas no plano grátis | Caso de uso | Pode mudar por decisão do **produto** |
| Depois de regar, mudar o lembrete | Caso de uso | É uma **sequência** |
| Botão cinza enquanto guarda | Nenhum dos dois | É da tela |

## A entidade que não faz nada

O erro mais comum é a entidade virar um saco de campos, com tudo `var`, e a regra se espalhar pelos view models:

```swift main.swift
import Foundation

struct PlantaFrouxa { var nome: String; var dias: Int; var ultimaRega: Date? }

var planta = PlantaFrouxa(nome: "", dias: 0, ultimaRega: nil)
planta.ultimaRega = .distantFuture        // ninguém reclama
print(planta.nome.isEmpty, planta.dias, planta.ultimaRega! > .now)
```

```text
true 0 true
```

Uma planta sem nome, de regar a cada zero dias, regada no ano 4001. Tudo compila, e o defeito só vai aparecer longe dali, numa lista vazia ou numa divisão por zero.

> [!sim] O nome do caso de uso é um verbo
>
> `CadastrarPlanta`, `RegarPlanta`, `RegasDeHoje`. Se o nome virou `PlantaManager` ou `PlantaService`, provavelmente há várias tarefas espremidas num tipo só.

> [!nao] Entidade não é tabela
>
> O banco pode dividir a planta em duas tabelas, e a API pode mandar tudo junto com nomes em inglês. A entidade não segue nenhum dos dois: ela segue o assunto. A tradução fica em [Mapear dados entre camadas](/conceitos/mapear-dados-entre-camadas-em-swift).

> [!atencao] Uma struct basta
>
> Em muitos livros, a entidade é uma classe. Em Swift, uma `struct` com `mutating` faz o papel com menos risco: quem recebe a planta recebe uma **cópia**, e ninguém a altera pelas costas. A identidade fica no `id`.
