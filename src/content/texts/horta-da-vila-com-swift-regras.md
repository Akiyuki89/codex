> [!definicao]
>
> Dois celulares mudaram o mesmo vaso sem saber um do outro. Isso é um [conflito](/conceitos/sincronizacao-e-conflitos-em-swift). Em vez de resolver na hora do encontro, escolhemos regras em que **a ordem de chegada não muda o resultado**. Estruturas assim têm nome: **CRDT**, sigla em inglês para “tipo de dado replicado sem conflito”.

> [!analogia] O quebra-cabeça
>
> Quem monta um quebra-cabeça pode começar pelo céu ou pela borda. Pode receber as peças numa caixa ou em três envelopes, em qualquer ordem. O desenho final é **o mesmo**, porque cada peça traz na forma o lugar dela. O que não funciona é uma peça que diga “me ponha à direita da última que você colocou”. Essa depende da ordem, e estraga tudo.

```animacao
quebra-cabeca-sw
```

## Escrever o que aconteceu

A peça é a **página**: uma coisa que alguém fez, e que depois de escrita não muda.

```swift Sources/Dominio/Anotacao.swift
/// Quem escreve. Cada aparelho é um autor: a Bia com iPhone e iPad são dois.
public struct Autor: RawRepresentable, Hashable, Comparable, Codable, CodingKeyRepresentable, Sendable {
    public let rawValue: String
    public init(rawValue: String) { self.rawValue = rawValue }
    public static func < (a: Self, b: Self) -> Bool { a.rawValue < b.rawValue }
}

public enum Acao: Equatable, Codable, Sendable {
    case plantou(vaso: String, nome: String, cada: Int)
    case regou(vaso: String)
    case riscouRega(vaso: String)
    case renomeou(vaso: String, nome: String)
    case mudouRitmo(vaso: String, cada: Int)
    case anotou(vaso: String, texto: String)
    /// `vistos`: os cuidados que quem arrancou conhecia naquela hora.
    case arrancou(vaso: String, vistos: Vistas)

    public var vaso: String {
        switch self {
        case .plantou(let v, _, _), .regou(let v), .riscouRega(let v), .renomeou(let v, _),
             .mudouRitmo(let v, _), .anotou(let v, _), .arrancou(let v, _): v
        }
    }
}

/// Uma linha do caderno. Depois de escrita, não muda.
public struct Anotacao: Identifiable, Equatable, Sendable {
    public let autor: Autor
    public let numero: Int      // 1, 2, 3… sem buraco, para cada autor
    public let relogio: Int     // sempre maior que o de tudo que o autor já tinha visto
    public let dia: Int         // dia do calendário, só para as contas de rega
    public let acao: Acao
    public var id: String { "\(autor.rawValue)-\(numero)" }

    public init(autor: Autor, numero: Int, relogio: Int, dia: Int, acao: Acao) {
        (self.autor, self.numero, self.relogio, self.dia, self.acao) = (autor, numero, relogio, dia, acao)
    }
}

/// Até que número de cada autor eu já li.
public struct Vistas: Equatable, Codable, Sendable {
    public private(set) var ate: [Autor: Int] = [:]
    public init() {}

    public subscript(autor: Autor) -> Int { ate[autor] ?? 0 }
    public mutating func marcar(_ autor: Autor, _ numero: Int) { ate[autor] = max(self[autor], numero) }
    public mutating func juntar(_ outras: Vistas) { ate.merge(outras.ate, uniquingKeysWith: max) }
    public func cobrem(_ outras: Vistas) -> Bool { outras.ate.allSatisfy { $0.value <= self[$0.key] } }
}
```

Cada campo está ali por um motivo:

| Campo | Para que serve |
| --- | --- |
| `autor` | De que aparelho é. Dois aparelhos nunca escrevem no mesmo caderno |
| `numero` | 1, 2, 3, sem pular. Um buraco quer dizer que falta uma carta |
| `relogio` | Diz o que veio depois do quê, sem usar a hora |
| `dia` | O dia da rega, só para a conta da sede |

O `relogio` é um **contador**, conhecido como relógio de Lamport. Ao escrever, a pessoa usa um número maior que todos os que já viu. Se o Caio leu a página 30 da Bia e respondeu, a dele será 31 ou mais. A hora do celular não serve para isso: basta um aparelho adiantado dez minutos para ele vencer todas as discussões.

`Vistas` responde a uma pergunta: até que página de cada autor este aparelho já leu? O nome técnico é **vetor de versões**. São poucos números, um por autor, e eles dizem tudo o que um aparelho sabe.

## O vaso e as três regras

```swift Sources/Dominio/Vaso.swift
/// Um valor que várias pessoas podem mudar. Vale a escrita de relógio maior; no empate, decide o nome do autor.
public struct Registro<Valor: Equatable & Codable & Sendable>: Equatable, Codable, Sendable {
    public private(set) var valor: Valor
    private var relogio: Int
    private var autor: Autor

    static func disputar(_ atual: inout Self?, _ valor: Valor, _ a: Anotacao) {
        if let atual, (atual.relogio, atual.autor) > (a.relogio, a.autor) { return }
        atual = Self(valor: valor, relogio: a.relogio, autor: a.autor)
    }
}

public struct Vaso: Identifiable, Equatable, Codable, Sendable {
    public let id: String
    public private(set) var nome: Registro<String>?
    public private(set) var cada: Registro<Int>?
    public private(set) var recados = 0
    private var plantadoEm: Int?
    private var regas: [Autor: Regas] = [:]
    private var cuidados = Vistas()
    private var arrancado = Vistas()

    /// As duas últimas regas de um autor bastam: ele só pode riscar a própria última, uma vez.
    private struct Regas: Equatable, Codable, Sendable { var ultima: Int?; var anterior: Int?; var daParaRiscar = false }

    init(id: String) { self.id = id }

    /// Cuidado que quem arrancou não tinha visto segura o vaso no lugar.
    public var vivo: Bool { !arrancado.cobrem(cuidados) }
    public var paraArrancar: Acao { .arrancou(vaso: id, vistos: cuidados) }
    public func podeRiscar(_ autor: Autor) -> Bool { regas[autor]?.daParaRiscar ?? false }

    mutating func aplicar(_ a: Anotacao) {
        switch a.acao {
        case .plantou(_, let nome, let cada):
            Registro.disputar(&self.nome, nome, a)
            Registro.disputar(&self.cada, cada, a)
            plantadoEm = min(plantadoEm ?? a.dia, a.dia)
        case .renomeou(_, let nome): Registro.disputar(&self.nome, nome, a)
        case .mudouRitmo(_, let cada): Registro.disputar(&self.cada, cada, a)
        case .anotou: recados += 1
        case .regou:
            regas[a.autor] = Regas(ultima: a.dia, anterior: regas[a.autor]?.ultima, daParaRiscar: true)
        case .riscouRega:
            if let r = regas[a.autor], r.daParaRiscar { regas[a.autor] = Regas(ultima: r.anterior) }
            return                                  // riscar não é cuidado
        case .arrancou(_, let vistos):
            arrancado.juntar(vistos)
            return
        }
        cuidados.marcar(a.autor, a.numero)
    }
}

public enum Situacao: Equatable, Sendable {
    case emDia(faltam: Int)
    case comSede(atraso: Int)
    case encharcado(Set<Autor>)                     // duas pessoas regaram hoje
}

extension Vaso {
    public func situacao(hoje: Int) -> Situacao {
        let deHoje = Set(regas.filter { $0.value.ultima == hoje }.keys)
        if deHoje.count > 1 { return .encharcado(deHoje) }
        // Um aparelho com a data errada pode mandar uma rega "do ano que vem". Ela conta como de hoje.
        let ultima = regas.values.compactMap(\.ultima).max() ?? plantadoEm ?? hoje
        let faltam = (cada?.valor ?? 1) - (hoje - min(ultima, hoje))
        return faltam > 0 ? .emDia(faltam: faltam) : .comSede(atraso: -faltam)
    }
}
```

Cada tipo de informação pediu uma regra própria:

- **Nome e ritmo: vence o último.** `Registro` compara o contador. Empatou? Dois aparelhos escreveram sem se ver. Aí decide o texto do autor, em ordem alfabética. É uma escolha sem sentido nenhum, e isso não importa: o que importa é **todos escolherem igual**.
- **Regas: cada um cuida das suas.** Ninguém mexe na rega do outro, então não há o que brigar. `riscar` desfaz só a própria última rega.
- **Arrancar: vale o que a pessoa sabia.** A página de arrancar leva a lista de cuidados que ela conhecia, em `vistos`. Se existe um cuidado fora da lista, o vaso continua vivo.

A última merece um exemplo. A Bia acha que a hortelã secou e a arranca. No mesmo dia, sem sinal, o Caio rega a hortelã. Apagar o vaso jogaria fora o cuidado dele, sem ninguém saber. Mantê-lo custa pouco: se ela quiser mesmo, arranca de novo, agora **sabendo** da rega.

E a rega dupla? Duas pessoas regaram hoje, cada uma sem saber da outra. Nenhuma regra desfaz a água no vaso. Então a horta **conta o que houve**: `encharcado`, com os nomes. Nem todo conflito se resolve no código. Alguns só precisam aparecer.

## A horta

```swift Sources/Dominio/Horta.swift
/// O que a pessoa pede. A horta decide se vale e transforma em ação.
public enum Pedido: Sendable {
    case plantar(nome: String, cada: Int)
    case regar(String), riscarRega(String), arrancar(String)
    case renomear(String, para: String), mudarRitmo(String, cada: Int), escrever(String, texto: String)
}

public enum Recusa: Error, Equatable { case vasoNaoExiste, nomeInvalido, ritmoInvalido, textoInvalido, nadaParaRiscar }

/// O estado inteiro: o resultado de aplicar todas as anotações, em qualquer ordem entre os autores.
public struct Horta: Equatable, Codable, Sendable {
    public private(set) var vasos: [String: Vaso] = [:]
    public private(set) var vistas = Vistas()
    private var relogio = 0
    public init() {}

    public func vaso(_ id: String) -> Vaso? { vasos[id].flatMap { $0.vivo && $0.nome != nil ? $0 : nil } }

    /// Só aceita a próxima página de cada autor. Quem chama segura as que chegaram adiantadas.
    public mutating func aplicar(_ a: Anotacao) {
        precondition(a.numero == vistas[a.autor] + 1, "página fora da ordem")
        vasos[a.acao.vaso, default: Vaso(id: a.acao.vaso)].aplicar(a)
        vistas.marcar(a.autor, a.numero)
        relogio = max(relogio, a.relogio)
    }

    /// Escreve a próxima página do autor e já a aplica.
    public mutating func escrever(_ pedido: Pedido, autor: Autor, hoje: Int, novoVaso: String) throws(Recusa) -> Anotacao {
        let acao = try decidir(pedido, autor: autor, novoVaso: novoVaso)
        let a = Anotacao(autor: autor, numero: vistas[autor] + 1, relogio: relogio + 1, dia: hoje, acao: acao)
        aplicar(a)
        return a
    }

    private func decidir(_ pedido: Pedido, autor: Autor, novoVaso: String) throws(Recusa) -> Acao {
        func existente(_ id: String) throws(Recusa) -> Vaso {
            guard let vaso = vaso(id) else { throw .vasoNaoExiste }
            return vaso
        }
        // Bytes, e não letras: um emoji de família tem 25 bytes, e a carta precisa caber no correio.
        func texto(_ t: String, ate maximo: Int, ou recusa: Recusa) throws(Recusa) -> String {
            guard (1...maximo).contains(t.utf8.count), !t.allSatisfy(\.isWhitespace) else { throw recusa }
            return t
        }
        func ritmo(_ dias: Int) throws(Recusa) -> Int {
            guard (1...60).contains(dias) else { throw .ritmoInvalido }
            return dias
        }
        switch pedido {
        case .plantar(let nome, let cada):
            return .plantou(vaso: novoVaso, nome: try texto(nome, ate: 160, ou: .nomeInvalido), cada: try ritmo(cada))
        case .regar(let id): return .regou(vaso: try existente(id).id)
        case .riscarRega(let id):
            guard try existente(id).podeRiscar(autor) else { throw .nadaParaRiscar }
            return .riscouRega(vaso: id)
        case .arrancar(let id): return try existente(id).paraArrancar
        case .renomear(let id, let nome):
            return .renomeou(vaso: try existente(id).id, nome: try texto(nome, ate: 160, ou: .nomeInvalido))
        case .mudarRitmo(let id, let cada): return .mudouRitmo(vaso: try existente(id).id, cada: try ritmo(cada))
        case .escrever(let id, let t):
            return .anotou(vaso: try existente(id).id, texto: try texto(t, ate: 2_000, ou: .textoInvalido))
        }
    }
}
```

O que olhar:

- **`aplicar` só aceita a próxima página de cada autor.** O número dele tem de ser um a mais que o último. Entre autores diferentes, qualquer ordem serve.
- **`escrever` decide e já aplica.** Quem confere se o pedido vale é a horta. Para as páginas que chegam dos outros, não há recusa: elas já aconteceram.
- **`throws(Recusa)`** é um [erro com tipo](/conceitos/erros-proprios-e-erros-com-tipo-em-swift). A tela sabe que só existem cinco recusas possíveis, e o compilador cobra as cinco.
- **Não há `import` em nenhum dos três arquivos.** Nem o Foundation.

## A prova

Um teste para o caso da hortelã, escrito como a história:

```swift Tests/HortaTests/RegrasTests.swift
@Test("rega que ninguém viu segura o vaso arrancado") func cuidadoVence() throws {
    var (daBia, vaso) = try plantada()
    var doCaio = daBia                                                        // os dois ficam sem internet
    let arrancou = try daBia.escrever(.arrancar(vaso), autor: bia, hoje: 101, novoVaso: "")
    let regou = try doCaio.escrever(.regar(vaso), autor: caio, hoje: 101, novoVaso: "")
    #expect(daBia.vaso(vaso) == nil)

    daBia.aplicar(regou)
    doCaio.aplicar(arrancou)
    #expect(daBia == doCaio)
    #expect(daBia.vaso(vaso)?.situacao(hoje: 101) == .emDia(faltam: 3))
}
```

Mas ninguém pensa em todos os casos. Então pedimos para o computador inventar. Quatro pessoas fazem 300 coisas sorteadas, lendo às vezes parte do que a outra escreveu. Depois, as mesmas páginas são embaralhadas entre os autores, vinte vezes, e todas as hortas precisam ser **iguais**:

```swift Tests/HortaTests/RegrasTests.swift
@Test("a mesma horta, em qualquer ordem", arguments: 1...20) func qualquerOrdem(semente: Int) {
    let dado = Dado(semente)
    let cadernos = historia(dado, autores: 4, passos: 300)
    let esperada = juntar(cadernos, dado)
    for _ in 1...20 { #expect(juntar(cadernos, dado) == esperada) }
}
```

São vinte histórias diferentes, uma por semente. O [argumento do teste](/conceitos/testes-parametrizados-em-swift) é a semente do sorteio, então a história que falhar pode ser repetida igual.

Ele pega mesmo? Trocamos o desempate por “se empatou, fica o que chegou agora”. É um deslize fácil de escrever, e no celular de quem escreveu parece certo. Dois testes caíram, e este foi um deles.

## Por que não guardar só o vaso

| | Guardar o vaso pronto | Guardar as páginas |
| --- | --- | --- |
| Dois mudam ao mesmo tempo | Um apaga o outro | As duas páginas ficam |
| Desfazer uma rega | Precisa lembrar a anterior | É mais uma página |
| “Quem regou na terça?” | Não dá para saber | Está escrito |
| Espaço | Pouco | Cresce para sempre |
| Abrir o aplicativo | Imediato | Precisa somar tudo |

As duas últimas linhas são a conta a pagar. O [próximo artigo](/conceitos/horta-da-vila-com-swift-caderno) paga a de abrir, com um retrato do estado. A do espaço fica: 60 mil páginas ocupam 12 MB no disco.

> [!nao] Usar a hora para decidir quem vence
>
> `Date.now` parece perfeito para “vence o último”. Só que cada celular tem a sua hora, e a pessoa pode mudá-la para ganhar vidas em um jogo. O contador não sabe que horas são. Ele só sabe que esta página foi escrita **depois de ler** aquela, e é isso que interessa.

> [!atencao] Igual não quer dizer desejado
>
> As regras garantem que todos vejam a mesma horta. Não garantem que ela agrade. Se a Bia e o Caio renomeiam a planta ao mesmo tempo, um dos nomes some da lista. Os dois ficam no diário do vaso, e quem quiser escolhe de novo. Para texto escrito a quatro mãos, letra por letra, estas regras não bastam: seria preciso um CRDT de texto, bem mais complexo.
