> [!definicao]
>
> Um **repositório** é o lugar onde o resto do aplicativo pede e guarda dados, sem saber de onde eles vêm. Por trás dele há a **rede**, que tem o dado novo e pode falhar; o **banco** do aparelho, que funciona sem internet; e o **cache** na memória, rápido e curto. O repositório decide a ordem.

> [!analogia] A quitanda, a câmara fria e o Ceasa
>
> O freguês pede alface. O quitandeiro olha primeiro a **banca**, a um passo. Acabou? Vai à **câmara fria**, nos fundos. Também não tem? Liga para o **Ceasa** e espera o caminhão. O freguês não sabe de nada disso: ele pediu alface. Se três fregueses pedem na mesma hora, o quitandeiro faz **uma** ligação. E, se a estrada fechou, ele diz a verdade: “tenho a de **ontem**, quer?”.

```animacao
quitanda-e-ceasa-sw
```

## Sem repositório

Três telas abertas ao mesmo tempo, cada uma pedindo a lista por conta própria:

```swift Servidor.swift
import Foundation

struct Planta: Equatable, Sendable { let id: Int; var nome: String }

protocol ServidorDePlantas: Sendable { func baixar() async throws -> [Planta] }

actor ServidorDeEnsaio: ServidorDePlantas {
    private(set) var idas = 0
    var plantas = [Planta(id: 7, nome: "Hortelã"), Planta(id: 9, nome: "Tomate")]
    var forDoAr = false

    func derrubar(_ sim: Bool) { forDoAr = sim }
    func trocar(_ novas: [Planta]) { plantas = novas }

    func baixar() async throws -> [Planta] {
        idas += 1
        try await Task.sleep(for: .milliseconds(30))
        if forDoAr { throw URLError(.notConnectedToInternet) }
        return plantas
    }
}
```

```swift main.swift
let servidor = ServidorDeEnsaio()

async let hoje = servidor.baixar()
async let lista = servidor.baixar()
async let widget = servidor.baixar()
_ = try await (hoje, lista, widget)
print("idas ao servidor:", await servidor.idas)
```

```text
idas ao servidor: 3
```

Três idas para a mesma resposta. E, sem internet, três telas vazias, mesmo com a lista vista há um minuto.

## O desenho

**De onde vem a lista**

```fluxo
A memória tem, e ainda vale? Usa.
Já há um pedido igual no caminho? Espera por ele.
Vai à rede e guarda no banco e na memória.
A rede caiu? Usa o que o banco tem, com a data.
Nem o banco tem? Aí, sim, é erro.
```

A resposta leva os dados **e** a idade deles. Esconder que o dado é velho seria mentir para a tela:

```swift Leitura.swift
struct Leitura: Equatable, Sendable {
    let plantas: [Planta]
    let de: Date                 // quando estes dados eram verdade
    let atualizada: Bool         // falso: a rede falhou, e isto é o guardado
}

protocol BancoDePlantas: Sendable {
    func ler() async throws -> (plantas: [Planta], de: Date)?
    func gravar(_ plantas: [Planta], de: Date) async throws
}
```

## O repositório

```swift PlantasComCache.swift
actor PlantasComCache {
    private let servidor: any ServidorDePlantas
    private let banco: any BancoDePlantas
    private let validade: TimeInterval
    private let agora: @Sendable () -> Date

    private var memoria: Leitura?
    private var aCaminho: Task<Leitura, any Error>?
    private var versao = 0

    init(servidor: any ServidorDePlantas, banco: any BancoDePlantas,
         validade: TimeInterval, agora: @escaping @Sendable () -> Date) {
        self.servidor = servidor
        self.banco = banco
        self.validade = validade
        self.agora = agora
    }

    func todas(forcar: Bool = false) async throws -> Leitura {
        if !forcar, let memoria, agora().timeIntervalSince(memoria.de) < validade {
            return memoria
        }
        if let aCaminho { return try await aCaminho.value }

        let minha = versao
        let tarefa = Task { try await self.buscar(minha) }
        aCaminho = tarefa
        defer { if minha == versao { aCaminho = nil } }
        return try await tarefa.value
    }

    /// Chame depois de qualquer escrita: o que está na memória, ou a caminho, deixou de valer.
    func esquecer() {
        memoria = nil
        aCaminho = nil
        versao += 1
    }

    private func buscar(_ minha: Int) async throws -> Leitura {
        do {
            let plantas = try await servidor.baixar()
            let nova = Leitura(plantas: plantas, de: agora(), atualizada: true)
            guard minha == versao else { return nova }        // alguém escreveu no meio
            memoria = nova
            try? await banco.gravar(plantas, de: nova.de)     // sem banco, a tela segue
            return nova
        } catch {
            guard let guardado = try? await banco.ler() else { throw error }
            return Leitura(plantas: guardado.plantas, de: guardado.de, atualizada: false)
        }
    }
}
```

O detalhe mais fino está em `aCaminho`. Um [`actor`](/conceitos/actors-em-swift) atende um de cada vez, mas, no `await`, ele **deixa outros entrarem**. Isso se chama [reentrância](/conceitos/reentrancia-em-actors-em-swift). Sem guardar a tarefa, os três pedidos passariam pelo `if` da memória vazia e iriam os três à rede. Guardando, o segundo e o terceiro esperam pela **mesma** tarefa.

E a leitura velha **não** vai para a memória. Se fosse, com a data antiga, ela só confundiria. Assim, o próximo pedido tenta a rede de novo.

## O dia inteiro num teste

```swift main.swift
actor BancoDeEnsaio: BancoDePlantas {
    private var guardado: (plantas: [Planta], de: Date)?
    func ler() -> (plantas: [Planta], de: Date)? { guardado }
    func gravar(_ plantas: [Planta], de: Date) { guardado = (plantas, de) }
}

final class HoraAtual: @unchecked Sendable { var valor = Date(timeIntervalSince1970: 0) }
let hora = HoraAtual()

let servidor = ServidorDeEnsaio()
let banco = BancoDeEnsaio()
func novo() -> PlantasComCache {
    PlantasComCache(servidor: servidor, banco: banco, validade: 300, agora: { hora.valor })
}
func mostrar(_ nota: String, _ leitura: Leitura) async {
    let idade = Int(hora.valor.timeIntervalSince(leitura.de) / 60)
    print("\(nota): \(leitura.plantas.count) na lista, de \(idade) min atrás,",
          leitura.atualizada ? "em dia," : "guardadas,", "idas: \(await servidor.idas)")
}

let repositorio = novo()
async let a = repositorio.todas()
async let b = repositorio.todas()
async let c = repositorio.todas()
_ = try await (a, b, c)
await mostrar("três telas juntas", try await repositorio.todas())

hora.valor += 2 * 60
await mostrar("2 min depois", try await repositorio.todas())

hora.valor += 10 * 60
await servidor.trocar([Planta(id: 7, nome: "Hortelã")])
await mostrar("mais 10 min", try await repositorio.todas())

hora.valor += 60 * 60
await servidor.derrubar(true)
await mostrar("sem rede", try await repositorio.todas())

let outraAbertura = novo()
await mostrar("fechou e abriu, sem rede", try await outraAbertura.todas())

let aparelhoNovo = PlantasComCache(servidor: servidor, banco: BancoDeEnsaio(), validade: 300, agora: { hora.valor })
do { _ = try await aparelhoNovo.todas() } catch { print("aparelho novo, sem rede:", (error as! URLError).code == .notConnectedToInternet ? "sem conexão" : "outro erro") }
```

```text
três telas juntas: 2 na lista, de 0 min atrás, em dia, idas: 1
2 min depois: 2 na lista, de 2 min atrás, em dia, idas: 1
mais 10 min: 1 na lista, de 0 min atrás, em dia, idas: 2
sem rede: 1 na lista, de 60 min atrás, guardadas, idas: 3
fechou e abriu, sem rede: 1 na lista, de 60 min atrás, guardadas, idas: 4
aparelho novo, sem rede: sem conexão
```

Leia linha a linha: as três telas juntas custaram **uma** ida, no lugar de três. Aos 2 minutos, nenhuma ida nova. Aos 12, passou da validade de 5 minutos, e ele buscou. Sem rede, a lista continuou na tela, com a idade certa. E só o aparelho que nunca abriu com internet recebeu um erro.

A `HoraAtual` é uma caixinha só deste ensaio, com um programa que anda em linha reta. No código de verdade, o relógio é `{ .now }`.

## Que política escolher

| Dado | Política | Por quê |
| --- | --- | --- |
| Lista de plantas | A acima: vale 5 minutos | Muda pouco |
| Dicas do mês | Mostrar o guardado **já**, e trocar quando o novo chegar | Rapidez vale mais |
| Preço e estoque | Sempre a rede | Velho dá prejuízo |
| Regas feitas no aparelho | O banco é a verdade, e a rede sincroniza | [Offline primeiro](/conceitos/aplicativo-offline-primeiro-em-swift) |

A segunda política entrega **duas** respostas. Um [`AsyncStream`](/conceitos/asyncstream-em-swift) combina com ela: manda a primeira, depois a segunda, e a tela só troca o que mudou.

## Escrever

A escrita tem uma regra só: **o cache não pode continuar dizendo o contrário**.

| Depois de escrever | Quando |
| --- | --- |
| `esquecer()`, e a próxima leitura busca | Simples, serve quase sempre |
| Trocar o item dentro da memória | A tela precisa mostrar já |

E observe a ordem: guarde primeiro, esqueça depois. Ao contrário, uma leitura no meio poria de volta o valor antigo. Sobra um caso, o da leitura que **já estava a caminho** quando você escreveu: ela traz a lista de antes. É para isso que serve a `versao`. Se ela mudou durante a viagem, a resposta não entra no cache.


> [!sim] Mostre a idade
>
> “Atualizado há 1 h” em letra pequena evita que alguém compre sementes por um preço de ontem. O repositório já entrega a data. Não a jogue fora.

> [!nao] Um repositório por assunto, e não por tabela
>
> `RepositorioDePlantas` junta plantas, fotos e a última rega, porque é assim que se pede. Um repositório por tabela empurra a montagem para a tela.

> [!atencao] O cache da rede já existe
>
> A `URLSession` guarda respostas segundo o que o servidor manda, como mostra [Cache HTTP e de imagens](/conceitos/cache-http-e-de-imagens-em-swift). Se o servidor manda bons cabeçalhos e você só lê, talvez não precise de um cache seu.
