> [!definicao]
>
> Um **dublê de teste** ocupa, no teste, o lugar de uma peça cara, lenta ou imprevisível: a rede, o banco, o relógio, o aviso do sistema. Em Swift, ele é um tipo comum que cumpre o **mesmo protocolo** da peça verdadeira. O código testado não percebe a troca.

> [!analogia] O boneco do teste de colisão
>
> A fábrica não põe um motorista no carro que vai bater no muro. Põe um **boneco**: tem o peso, a altura e as juntas de uma pessoa, e cabe no banco e no cinto. E tem uma vantagem: vem cheio de **sensores**, e conta depois quanto apertou o peito. O carro não sabe que é um boneco. É por caber no mesmo lugar que ele serve.

```animacao
boneco-de-colisao-sw
```

## O caso a testar

Ao regar, a Minha Horta faz três coisas: anota a rega, marca o próximo lembrete e devolve o dia. E há uma decisão escondida: se o lembrete falhar, porque a pessoa negou os avisos, **a rega vale do mesmo jeito**.

```swift Regar.swift
struct Planta: Equatable, Sendable {
    var nome: String
    var intervalo: Int
    var ultimaRega: Int?
}

protocol RepositorioDePlantas: Sendable {
    func planta(_ nome: String) async throws -> Planta?
    func salvar(_ planta: Planta) async throws
}
protocol Lembretes: Sendable {
    func marcar(_ texto: String, noDia dia: Int) async throws
}

struct Regar: Sendable {
    enum Erro: Error, Equatable { case plantaDesconhecida(String) }

    let plantas: any RepositorioDePlantas
    let lembretes: any Lembretes

    func callAsFunction(_ nome: String, hoje: Int) async throws -> Int {
        guard var planta = try await plantas.planta(nome) else { throw Erro.plantaDesconhecida(nome) }
        planta.ultimaRega = hoje
        try await plantas.salvar(planta)
        let proxima = hoje + planta.intervalo
        try? await lembretes.marcar("Regar \(nome)", noDia: proxima)
        return proxima
    }
}
```

Nada aqui cria a rede ou o banco: tudo entra [pelo `init`](/conceitos/injecao-de-dependencia-em-swift). É isso que abre espaço para o boneco.

## Quatro bonecos

```swift Dubles.swift
// Funciona de verdade, só que na memória.
actor PlantasNaMemoria: RepositorioDePlantas {
    private var guardadas: [String: Planta]
    init(_ plantas: [Planta] = []) {
        guardadas = Dictionary(uniqueKeysWithValues: plantas.map { ($0.nome, $0) })
    }
    func planta(_ nome: String) -> Planta? { guardadas[nome] }
    func salvar(_ planta: Planta) { guardadas[planta.nome] = planta }
}

// Anota o que pediram a ele.
actor LembretesEspioes: Lembretes {
    private(set) var pedidos: [String] = []
    func marcar(_ texto: String, noDia dia: Int) { pedidos.append("\(texto) no dia \(dia)") }
}

// Só sabe falhar.
struct LembretesNegados: Lembretes {
    struct SemPermissao: Error {}
    func marcar(_ texto: String, noDia dia: Int) throws { throw SemPermissao() }
}

// Responde sempre a mesma coisa.
struct PlantaFixa: RepositorioDePlantas {
    let resposta: Planta?
    func planta(_ nome: String) -> Planta? { resposta }
    func salvar(_ planta: Planta) {}
}
```

| Boneco | Nome em inglês | O que faz | Quando usar |
| --- | --- | --- | --- |
| Fixo | *stub* | Devolve uma resposta pronta | O teste só precisa passar por ali |
| De memória | *fake* | Guarda e devolve, como o real | Repositórios: é o que mais rende |
| Espião | *spy* | Anota as chamadas | A chamada **é** o resultado: aviso, compra, medição |
| Que falha | Um *stub* de erro | Lança o erro que você quiser | O caminho triste, difícil de provocar de verdade |

No dia a dia, muita gente chama todos de ***mock***. Ao pé da letra, mock é um quinto tipo: recebe antes a lista de chamadas que **espera** e reprova se vier outra. Em Swift ele é menos usado, porque quem o gera costuma ser uma biblioteca com macro.

Repare em dois detalhes da linguagem. O protocolo diz `async throws`, e o dublê pode ser mais simples: uma função sem `async` e sem `throws` cumpre a exigência. E o de memória e o espião são [`actor`](/conceitos/actors-em-swift), porque os testes rodam ao mesmo tempo, e estado que muda precisa de dono.

## Os testes

```swift RegarTests.swift
import Testing

@Suite("Regar", .serialized) struct RegarTests {
    let plantas = PlantasNaMemoria([Planta(nome: "Hortelã", intervalo: 3)])
    let lembretes = LembretesEspioes()

    @Test("anota a rega e marca o próximo dia") func caminhoFeliz() async throws {
        let proxima = try await Regar(plantas: plantas, lembretes: lembretes)("Hortelã", hoje: 10)

        #expect(proxima == 13)
        #expect(await plantas.planta("Hortelã")?.ultimaRega == 10)
        #expect(await lembretes.pedidos == ["Regar Hortelã no dia 13"])
    }
    @Test("sem permissão de aviso, a rega vale") func semAviso() async throws {
        _ = try await Regar(plantas: plantas, lembretes: LembretesNegados())("Hortelã", hoje: 10)
        #expect(await plantas.planta("Hortelã")?.ultimaRega == 10)
    }
    @Test("planta que não existe não marca lembrete") func desconhecida() async {
        await #expect(throws: Regar.Erro.plantaDesconhecida("Cacto")) {
            try await Regar(plantas: PlantaFixa(resposta: nil), lembretes: lembretes)("Cacto", hoje: 10)
        }
        #expect(await lembretes.pedidos.isEmpty)
    }
}
```

```text
✔ Test "anota a rega e marca o próximo dia" passed after 0.001 seconds.
✔ Test "sem permissão de aviso, a rega vale" passed after 0.001 seconds.
✔ Test "planta que não existe não marca lembrete" passed after 0.001 seconds.
✔ Suite "Regar" passed after 0.001 seconds.
✔ Test run with 3 tests in 1 suite passed after 0.001 seconds.
```

O segundo teste guarda aquela decisão escondida. Se alguém trocar o `try?` por `try`, achando que está “melhorando o tratamento de erro”, ele reprova e explica o porquê.

## Resultado ou conversa?

O primeiro teste olha o repositório e pergunta: **a rega ficou guardada?** Ele não pergunta quantas vezes `salvar` foi chamado, nem em que ordem. Se amanhã o código salvar em duas etapas, o teste continua certo.

Com o lembrete é diferente. O pedido ao sistema é o fim da linha: não há onde olhar depois. Aí a conversa é o resultado, e o espião se justifica.

A regra: **confira o efeito; conte chamadas só quando a chamada é o efeito.** Teste que repete linha por linha o que o código faz quebra a cada melhoria e não pega defeito nenhum.

## O boneco também mente

O `PlantasNaMemoria` aceita qualquer nome. E se o banco de verdade recusar nome repetido, ou não diferenciar maiúsculas? O teste passa com o boneco, e o aplicativo quebra com o banco. A saída é escrever as perguntas **uma vez** e fazê-las aos dois:

```swift ContratoTests.swift
import Testing

actor PlantasEmMaiusculas: RepositorioDePlantas {     // no lugar do banco de verdade
    private var linhas: [String: Planta] = [:]
    func planta(_ nome: String) -> Planta? { linhas[nome.uppercased()] }
    func salvar(_ planta: Planta) { linhas[planta.nome.uppercased()] = planta }
}

@Suite("Contrato do repositório", .serialized) struct ContratoTests {
    static let adaptadores: [any RepositorioDePlantas] = [PlantasNaMemoria(), PlantasEmMaiusculas()]

    @Test("nome escrito de outro jeito é outra planta", arguments: adaptadores)
    func maiusculas(_ repositorio: any RepositorioDePlantas) async throws {
        try await repositorio.salvar(Planta(nome: "Hortelã", intervalo: 3))
        #expect(try await repositorio.planta("hortelã") == nil)
    }
}
```

```text
✘ Test "nome escrito de outro jeito é outra planta" recorded an issue with 1 argument repositorio → main.PlantasEmMaiusculas at ContratoTests.swift:15:9: Expectation failed: try await repositorio.planta("hortelã") == nil
↳ try await repositorio.planta("hortelã") == nil → false
✘ Test "nome escrito de outro jeito é outra planta" with 2 test cases failed after 0.001 seconds with 1 issue.
✘ Suite "Contrato do repositório" failed after 0.001 seconds with 1 issue.
✘ Test run with 1 test in 1 suite failed after 0.001 seconds with 1 issue.
```

Os dois discordaram. Agora o time decide qual comportamento é o certo e acerta **os dois**. Só depois disso o boneco volta a ser confiável.

## Protocolo de uma função só

Quando a peça tem uma função, dá para dispensar o protocolo e receber uma [closure](/conceitos/closures-em-swift). O dublê vira uma linha:

```swift main.swift
struct Previsao: Sendable {
    var chuva: @Sendable (_ cidade: String) async throws -> Double

    static let secaTotal = Previsao { _ in 0 }
    static let temporal = Previsao { _ in 40 }
}

func precisaRegar(_ previsao: Previsao) async throws -> Bool {
    try await previsao.chuva("Olinda") < 5
}

print(try await precisaRegar(.secaTotal), try await precisaRegar(.temporal))
```

```text
true false
```

É ótimo para relógio, sorteio e permissão. Com três ou mais funções ligadas entre si, o protocolo volta a ser mais claro.

> [!sim] Guarde os bonecos num lugar só
>
> Uma pasta, ou um alvo `HortaDeTeste`, serve aos testes e também às [prévias](/conceitos/previews-em-swift) do Xcode, que ganham dados sem abrir a rede.

> [!nao] Não faça dublê do que não é seu
>
> Imitar a `URLSession` inteira é escrever outra `URLSession`, errada. Ponha uma [porta](/conceitos/protocolos-como-portas-em-swift) sua na frente e faça o dublê da porta.

> [!atencao] Boneco demais esconde a batida
>
> Um teste em que tudo é de mentira só prova que os bonecos combinam entre si. Tenha também alguns testes de [integração](/conceitos/o-que-testar-em-cada-camada-em-swift), com o disco e o JSON de verdade.
