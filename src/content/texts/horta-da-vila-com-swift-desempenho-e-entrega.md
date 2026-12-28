> [!definicao]
>
> Falta provar duas coisas: que a horta **continua certa quando tudo dá errado** e que ela é **leve**. Para a primeira, sorteamos desastres e conferimos se todos os celulares terminam iguais. Para a segunda, cronometramos o nosso jeito contra o jeito comum, no mesmo computador, com a mesma história.

> [!analogia] O simulado de incêndio
>
> Todo prédio tem um cartaz com a rota de fuga. No papel, ela funciona. Aí chega o dia do **simulado**: toca o alarme, e descobre-se que a porta do terceiro andar abre para o lado errado e que ninguém ouve a sirene na garagem. Ninguém se machucou. O defeito já estava lá, e o simulado só escolheu **um dia bom** para encontrá-lo.

```animacao
simulado-de-incendio-sw
```

## O caos

Doze vilas, uma por semente. Em cada uma, 900 passos sorteados: alguém rega, renomeia, sincroniza ou fecha o aplicativo. Um pedido em cada sete, mais ou menos, morre na ida. Uma resposta em cada sete se perde na volta. Duas gravações em cada cem derrubam o aplicativo, antes ou **depois** de gravar. No meio, o Davi entra e o Caio sai.

As peças ruins são dublês das portas. Este é o disco em que o aplicativo morre:

```swift Tests/HortaTests/Apoio.swift
struct EstanteQueCai: Estante {
    let boa: any Estante, dado: Dado, quedas: @Sendable () -> Int
    func gravar(_ g: Gravacao) throws {
        if dado.chance(quedas()) { throw Caiu() }
        try boa.gravar(g)
        if dado.chance(quedas()) { throw Caiu() }
    }
    func abrir() throws -> Guardado { try boa.abrir() }
    func paginas(de a: Autor, depoisDe n: Int, limite: Int) throws -> [Anotacao] {
        try boa.paginas(de: a, depoisDe: n, limite: limite)
    }
    func diario(do vaso: String, limite: Int) throws -> [Anotacao] { try boa.diario(do: vaso, limite: limite) }
}
```

E a história:

```swift Tests/HortaTests/CaosTests.swift
@Test("caos: sinal ruim, quedas, gente entrando e saindo", arguments: 1...12)
@MainActor func caos(semente: Int) async throws {
    let c = Cenario(), dado = Dado(semente), dia = Dia()
    let montar = { @Sendable (quem: Identidade, arquivo: URL) in
        let disco = EstanteQueCai(boa: try EstanteSQLite(arquivo: arquivo), dado: dado, quedas: { dia.calmo ? 0 : 2 })
        let sinal = CorreioRuim(bom: c.correio, dado: dado, falhas: { dia.calmo ? 0 : 15 })
        return try await Vila(estante: disco, eu: quem, convite: c.convite, correio: sinal, hoje: { dia.hoje })
    }
    let zelia = try await Vizinho(c.zeladora, montar)
    var todos = [zelia]
    /// A pessoa tenta de novo. Quinhentas vezes já é defeito, e não azar.
    func insistir(_ f: (Vila) async throws -> Void) async {
        for _ in 1...500 { if await zelia.tentar(f) { return } }
        Issue.record("a zeladora não conseguiu, nem insistindo")
    }
    func entra(_ nome: String) async throws {
        let novo = try await Vizinho(nome, montar)
        _ = await novo.tentar { _ = try await $0.carteiro.passar() }         // com pressa: ainda não está no quadro
        await insistir { try await $0.receberVizinho(novo.eu.cracha) }
        todos.append(novo)
    }
    await insistir { try await $0.fundar() }
    for nome in ["Bia", "Caio"] { try await entra(nome) }

    for passo in 1...900 {
        if passo % 60 == 0 { dia.passar() }
        if passo == 300 { try await entra("Davi") }
        if passo == 600 {
            // O Caio sai. Entre a conta e o quadro novo, ele ainda escreve e a Bia ainda lê.
            let caio = todos.remove(at: 2), bia = todos[1]
            await insistir { v in
                await c.correio.antesDePublicar {
                    _ = await caio.tentar {
                        try await $0.caderno.anotar(.plantar(nome: "Atrasada", cada: 1))
                        _ = try await $0.carteiro.passar()
                    }
                    _ = await bia.tentar { _ = try await $0.carteiro.passar() }
                }
                try await v.despedir(caio.eu.cracha.autor)
            }
        }
        let quem = dado.escolher(todos)
        switch dado.rolar(10) {
        case 0...5:
            _ = await quem.tentar { v in
                let pagina = try await v.caderno.anotar(pedido(dado, await v.caderno.horta))
                quem.garantidas.append(pagina)
            }
        case 6...8: _ = await quem.tentar { _ = try await $0.carteiro.passar() }
        default: await quem.reabrir()
        }
    }

    dia.calmo = true
    for _ in 1...2 { for v in todos { _ = try await v.vila.carteiro.passar() } }

    let final = await zelia.vila.caderno.horta
    #expect(final.vistas.ate.values.reduce(0, +) > 300)
    for v in todos {
        #expect(await v.vila.caderno.horta == final, "\(v.eu.nome) vê outra horta")
        #expect(await v.vila.caderno.faltando == 0)
        await v.reabrir()
        #expect(await v.vila.caderno.horta == final, "reabrir mudou a horta")
        let noDisco = try EstanteSQLite(arquivo: zelia.arquivo).paginas(de: v.eu.cracha.autor, depoisDe: 0, limite: -1)
        #expect(noDisco.map(\.numero) == Array(1...noDisco.count))
        #expect(v.garantidas.allSatisfy { noDisco.contains($0) }, "uma página garantida para \(v.eu.nome) sumiu")
    }
}
```

Repare no que se confere no fim:

1. Todos veem a **mesma horta**, e ninguém ficou com página na sala de espera.
2. Fechar e abrir **não muda** nada.
3. A numeração de cada autor vai de 1 até o fim, **sem buraco**.
4. Toda página que a tela garantiu está no disco da zeladora.

Os itens 1 e 2 são conferidos **separados**, e isso importa. A primeira versão só conferia depois de reabrir, e reabrir consertava em silêncio o defeito da carta repetida no malote. O teste passava, e o defeito estava lá.

Além das doze, rodamos duzentas sementes uma vez, durante o desenvolvimento. Todas passaram.

## Os testes pegam mesmo?

Plantamos treze defeitos, um por vez, e rodamos tudo:

| Defeito plantado | Quem pegou |
| --- | --- |
| Esperar entre escolher o número e gravar | O teste dos duzentos toques |
| Gravar o cursor antes das páginas | Só o caos |
| Empate de nome sem desempate | 2 das regras, e às vezes o caos |
| Arrancar sempre vence | O teste da hortelã |
| Não cortar as páginas de quem saiu | 1 do caderno |
| Trocar o quadro sem buscar o atual | Só o caos |
| Envelope fora da assinatura | O teste que estraga cada byte |
| Carta repetida no mesmo malote | Só o caos |
| Ler as cartas antes de ter a chave | 2 do cofre e o caos |
| `FULL` posto em `prepareDatabase` | O teste que pergunta ao banco |
| Ignorar página repetida, com `INSERT OR IGNORE` | 1 do caderno |
| Criar uma linha nova da tela a cada mudança | O teste das trezentas linhas |
| Página adiantada só na memória | 1 do caderno |

Três defeitos **só** caem no caos. São os que precisam de duas coisas ruins em sequência, e ninguém teria a ideia de escrevê-los. E três da lista não foram inventados: o `FULL`, a carta repetida e a leitura antes da chave foram erros **nossos**, encontrados no caminho.

São 31 testes, em uns dois segundos, no Linux. Dois deles só rodam com o servidor de pé.

## A medida

O programa monta dois anos de uma vila animada: 12 vizinhos, 300 vasos e 60 mil páginas.

```swift Sources/provas/Medir.swift
import Aplicacao
import Dominio
import Foundation
import Infra

/// Do mesmo tamanho dos nomes de verdade: 16 letras para o autor, 36 para o vaso.
private let vizinhos = (1...12).map { Autor(rawValue: String(format: "%016x", $0 * 0x1F3A_5B7C_9D2E)) }
private let hoje: @Sendable () -> Int = { 20_800 }

/// Dois anos de uma vila animada: 12 vizinhos, 300 vasos, 60 mil páginas.
private func escreverHistoria(_ total: Int, _ horta: inout Horta) throws -> [Anotacao] {
    var vasos = horta.vasos.keys.sorted()
    return try (0..<total).map { i in
        let autor = vizinhos[i * 7 % vizinhos.count]
        let pedido: Pedido = vasos.count < 300 ? .plantar(nome: "Planta \(vasos.count)", cada: 1 + i % 9)
            : i % 40 == 0 ? .escrever(vasos[i * 31 % 300], texto: "Folhas novas na ponta, e um pulgão no caule.")
            : .regar(vasos[i * 31 % 300])
        let vaso = "8F2C1A90-5B7E-4F0C-9C1D-" + String(format: "%012d", i)
        let pagina = try horta.escrever(pedido, autor: autor, hoje: 20_000 + i / 80, novoVaso: vaso)
        if case .plantar = pedido { vasos.append(pagina.acao.vaso) }
        return pagina
    }
}

/// Mediana de várias voltas, em milissegundos.
private func mediana(_ voltas: Int, _ f: () async throws -> Void) async rethrows -> Double {
    var tempos: [Double] = []
    for _ in 0..<voltas {
        let t = try await ContinuousClock().measure { try await f() }
        tempos.append(Double(t.components.attoseconds) / 1e15 + Double(t.components.seconds) * 1e3)
    }
    return tempos.sorted()[voltas / 2]
}
private func ms(_ v: Double) -> String {
    v.formatted(.number.precision(.fractionLength(v < 10 ? 2 : 0)).locale(Locale(identifier: "pt_BR"))) + " ms"
}
private func novo(_ nome: String) -> URL { pasta.appending(path: "medir-\(nome)-\(UUID().uuidString).sqlite") }
private func tamanho(_ u: URL) -> Int { ((try? FileManager.default.attributesOfItem(atPath: u.path))?[.size] as? Int) ?? 0 }

private struct Tudo: Codable { var linhas: [String: [Acao]] }

func medir() async throws {
    defer {
        for f in (try? FileManager.default.contentsOfDirectory(at: pasta, includingPropertiesForKeys: nil)) ?? []
        where f.lastPathComponent.hasPrefix("medir-") { try? FileManager.default.removeItem(at: f) }
    }
    var horta = Horta()
    let historia = try escreverHistoria(60_000, &horta), arquivo = novo("grande")
    let caderno = try Caderno(eu: vizinhos[0], estante: EstanteSQLite(arquivo: arquivo), hoje: hoje)
    for i in stride(from: 0, to: historia.count, by: 200) {
        try await caderno.receber(Array(historia[i..<i + 200]), cursor: i)
    }
    try await caderno.receber(try escreverHistoria(180, &horta), cursor: 0)           // e um resto depois do último retrato

    print("## abrir o caderno")
    let estante = try EstanteSQLite(arquivo: arquivo)
    let relendo = try await mediana(5) {
        var h = Horta()
        for v in vizinhos { for p in try estante.paginas(de: v, depoisDe: 0, limite: -1) { h.aplicar(p) } }
        precondition(h == horta)
    }
    let comRetrato = try await mediana(15) {
        _ = try Caderno(eu: vizinhos[0], estante: EstanteSQLite(arquivo: arquivo), hoje: hoje)
    }
    let g = try estante.abrir()
    print("reler tudo: 60180 páginas,", ms(relendo), "| com retrato:", g.depois.count, "páginas,", ms(comRetrato))
    print("retrato:", try JSONEncoder().encode(g.retrato).count / 1024, "KB | banco:", tamanho(arquivo) / 1_048_576, "MB")

    print("## um toque em Regar")
    let json = novo("json")
    let ingenuo = try await mediana(5) {
        let tudo = Tudo(linhas: Dictionary(grouping: historia, by: \.autor.rawValue).mapValues { $0.map(\.acao) })
        try JSONEncoder().encode(tudo).write(to: json, options: .atomic)
    }
    let vaso = horta.vasos.keys.sorted()[0]
    let nosso = try await mediana(101) { _ = try await caderno.anotar(.regar(vaso)) }
    print("arquivo inteiro:", tamanho(json) / 1024, "KB,", ms(ingenuo), "| uma linha no banco:", ms(nosso))

    print("## de quantas em quantas páginas tirar o retrato")
    for n in [1, 50, 500, 5_000] {
        let u = novo("retrato"), base = try Caderno(eu: vizinhos[0], estante: EstanteSQLite(arquivo: u), hoje: hoje)
        try await base.receber(Array(historia.prefix(20_000)), cursor: 1)
        let c = try Caderno(eu: vizinhos[0], estante: EstanteSQLite(arquivo: u), paginasPorRetrato: n, hoje: hoje)
        let mil = try await mediana(1) { for _ in 1...999 { try await c.anotar(.regar(vaso)) } }
        let abrir = try await mediana(9) { _ = try Caderno(eu: vizinhos[0], estante: EstanteSQLite(arquivo: u), hoje: hoje) }
        print("a cada \(n): 999 toques em", ms(mil), "| abrir depois:", ms(abrir))
    }

    print("## chegam 2.000 páginas")
    for porVez in [1, 100, 2_000] {
        let c = try Caderno(eu: Autor(rawValue: "novo"), estante: EstanteSQLite(arquivo: novo("chegada")), hoje: hoje)
        let t = try await mediana(1) {
            for i in stride(from: 0, to: 2_000, by: porVez) {
                try await c.receber(Array(historia[i..<i + porVez]), cursor: i + porVez)
            }
        }
        print("\(porVez) por gravação:", 2_000 / porVez, "gravações,", ms(t))
    }

    print("## cartas para 2.000 páginas")
    let zelia = Identidade(nome: "Zélia"), vaso1 = "8F2C1A90-5B7E-4F0C-9C1D-2E6A7B3D4F51"
    let cofre = CofreDaVila(vila: "vila-das-flores", eu: zelia, zeladora: zelia.cracha.assinatura)
    _ = try cofre.trocar(quadro: try cofre.novoQuadro()!)
    var h = Horta()
    let minhas = try (1...2_000).map { i in
        try h.escrever(i == 1 ? .plantar(nome: "Salsa", cada: 2) : .regar(vaso1), autor: zelia.cracha.autor,
                       hoje: 20_000 + i / 9, novoVaso: vaso1)
    }
    for porCarta in [1, 10, 100, 1_000] {
        let cartas = try stride(from: 0, to: 2_000, by: porCarta).map {
            try cofre.fechar(Lote(paginas: Array(minhas[$0..<$0 + porCarta])))
        }
        let t = try await mediana(5) { for c in cartas { _ = try cofre.abrir(c) } }
        let kb = cartas.reduce(0) { $0 + $1.count } / 1024
        print("\(porCarta) por carta:", cartas.count, "cartas,", kb, "KB, abrir uma a uma:", ms(t))
    }

    print("## abrir 200 cartas de 1 página, repartidas")
    let malote = try (0..<200).map { try cofre.fechar(Lote(paginas: [minhas[$0]])) }
    for fatia in [200, 100, 50, 25, 5, 1] {
        let t = await mediana(21) {
            await withTaskGroup(of: Int.self) { grupo in
                for i in stride(from: 0, to: 200, by: fatia) {
                    grupo.addTask { malote[i..<min(i + fatia, 200)].count { (try? cofre.abrir($0)) != nil } }
                }
                let abertas = await grupo.reduce(0, +)
                precondition(abertas == 200)
            }
        }
        print("fatias de \(fatia):", ms(t))
    }
}
```

O que olhar:

- **`mediana`** fica com o valor do meio de várias voltas. Uma volta azarada, com o computador ocupado, não estraga a conta.
- **`precondition(h == horta)`** confere que o jeito ingênuo chega ao **mesmo** resultado. Comparar dois programas que fazem coisas diferentes não mede nada.
- **O jeito ingênuo é honesto.** Ele guarda as mesmas ações, sem enfeite, em um arquivo gravado de forma atômica. É o que muita gente faria no primeiro dia.

Notebook com Linux (WSL, x86_64), Swift 6.4.4, compilado com `-c release`, banco em disco de verdade:

| O que medimos | Ingênua | Nossa |
| --- | --- | --- |
| Abrir a horta | 160 ms, relendo 60.180 páginas | 5,5 ms, com retrato e 180 páginas |
| Um toque em Regar | uns 85 ms, regravando 3,4 MB de JSON | 0,3 ms, uma linha |
| Receber 2.000 páginas | 680 ms, uma por gravação | 47 ms, em grupos de 100 |
| Mandar 2.000 páginas | 621 KB em 2.000 cartas | 165 KB em 20 cartas |
| Conferir e abrir essas cartas | 145 ms | 8 ms |
| Abrir 200 cartas soltas | 15 ms, em uma tarefa | 3,2 ms, em fatias de 25 |

**Não são números de iPhone.** O disco e o processador são outros. Compare as proporções, e meça no [aparelho mais antigo](/conceitos/medir-em-aparelho-antigo-e-em-modo-release-em-swift) que você promete atender.

O maior ganho não é de velocidade. É de **quantidade**: regravar 3,4 MB a cada toque gasta bateria e disco, mesmo quando ninguém percebe a demora.

## O que não melhorou

1. **Cartas maiores que cem.** Com mil páginas por carta, o total cai de 165 para 161 KB. Em troca, perder uma carta custaria dez vezes mais. Ficamos com cem.
2. **Retrato mais raro.** A cada 5.000 páginas em vez de 500, mil toques levam o mesmo tempo, dentro da variação de uma rodada para outra, e abrir fica um pouco mais lento. Já tirar um retrato a **cada** toque custa 5.000 ms nos mesmos mil toques, contra 270.
3. **Fatias menores.** Uma carta por tarefa leva 2,3 ms, contra 3,2 com fatias de 25. É um milissegundo por malote, em troca de duzentas tarefas.
4. **A espera do disco.** `FULL` deixou cada toque umas dez vezes mais lento: de 0,03 para 0,3 ms. É uma piora escolhida, e é ela que segura a promessa de não perder página. No iPhone, com `fullfsync`, a espera deve ser maior, e não a medimos.

## Da máquina à loja

**O caminho de cada mudança**

```fluxo
swift test no Linux | regras, disco, cofre e caos, em segundos
Teste de rede, com o servidor de pé
Mac: compila o App e roda os testes de tela
TestFlight, para a vila de verdade
Loja, em fases | com o painel de falhas aberto
```

A parte rápida e barata vem primeiro, e só o que precisa de um Mac [usa um Mac](/conceitos/ci-cd-com-xcode-cloud). Não executamos a parte da Apple.

### Antes de publicar

- [ ] Rodar em três iPhones, um deles antigo, com o [Instruments](/conceitos/instruments-em-swift) aberto
- [ ] Usar a horta em modo avião por um dia, em dois aparelhos, e religar
- [ ] Pôr HTTPS, limite de pedidos e cópia de segurança na frente do servidor
- [ ] Pedir a alguém de fora que revise o cofre
- [ ] Preencher o [manifesto de privacidade](/conceitos/manifesto-de-privacidade-em-swift) e a ficha da loja, inclusive sobre criptografia
- [ ] Testar com o [VoiceOver](/conceitos/acessibilidade-e-voiceover-em-swift) e com a maior letra do sistema
- [ ] Oferecer um jeito de apagar a vila do servidor
- [ ] Publicar no [TestFlight](/conceitos/testflight-em-swift) e soltar [em fases](/conceitos/liberacao-em-fases-em-swift)

## Para ir além

1. **Fotos dos vasos.** Uma foto não cabe em uma página. Guarde o arquivo fechado em outra caixa e ponha na página só o resumo e a chave dele. O que mostrar enquanto a foto não chega?
2. **Duas zeladoras.** Hoje, se a Zélia perder o iPhone, ninguém mais entra nem sai. Quem assina o quadro quando há duas? E se as duas mudarem a vila ao mesmo tempo?
3. **Um caderno encadeado.** Faça cada página levar o resumo da anterior, como elos de uma corrente. Com isso, um vizinho que mande páginas diferentes com o mesmo número é descoberto. Escreva primeiro o teste que prova o golpe.

> [!nao] Repetir o teste até passar
>
> O caos falhou uma vez em doze, e alguém roda de novo. Agora passou, e segue a vida. A semente existe para isso: anote-a e rode aquela várias vezes. Os sorteios se repetem, embora as chaves e os identificadores nasçam novos. Teste que falha às vezes está dizendo que o **aplicativo** falha às vezes.

> [!atencao] O que ficou de fora
>
> Fotos, busca, lembretes, mais de uma vila por pessoa e um jeito de recuperar a vila se a zeladora perder o aparelho. Quem restaura uma cópia antiga e escreve **antes** de sincronizar pode repetir um número. E nada de `App` rodou em um iPhone: Keychain, câmera, tarefa em segundo plano e as telas precisam de um Mac e de um aparelho.
