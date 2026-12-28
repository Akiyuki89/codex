> [!definicao]
>
> Um **cliente de API com tipos** é a única parte do aplicativo que fala HTTP. Cada pedido possível vira um **valor** que carrega o caminho, o método e, no próprio tipo, **o que volta**. Quem pede uma lista de plantas recebe `[Planta]`, e não um punhado de bytes.

> [!analogia] Os combos numerados da lanchonete
>
> No balcão, ninguém dita a receita do sanduíche. Você diz **“um número 3”**. O 3 está no painel, com foto: já se sabe o que vem na bandeja. A cozinha pode mudar o fornecedor do pão, e o número 3 continua sendo o número 3. E não dá para pedir o 3 e receber um sorvete.

```animacao
combo-numero-tres-sw
```

## O problema

Sem um cliente, cada tela monta o próprio endereço, confere o status do seu jeito e lê o JSON. São dez telas, com dez jeitos diferentes. No dia em que a API passa a pedir um cabeçalho novo, você procura as dez, e acha nove.

## O pedido é um valor

```swift Pedido.swift
import Foundation

struct Pedido<Resposta: Decodable & Sendable>: Sendable {
    var metodo = "GET"
    var caminho: String
    var busca: [URLQueryItem] = []
    var corpo: Data?
}
```

`Resposta` não aparece em nenhum campo. Ele está ali só para **marcar** o pedido, e o compilador não o esquece. Agora, o painel de combos:

```swift Plantas.swift
struct Planta: Decodable, Sendable {
    let id: Int
    let nome: String
}

struct NovaPlanta: Encodable { let nome: String }

extension Pedido where Resposta == [Planta] {
    static func plantas(busca: String = "") -> Self {
        Pedido(caminho: "plantas", busca: [URLQueryItem(name: "busca", value: busca)])
    }
}

extension Pedido where Resposta == Planta {
    static func planta(_ id: Int) -> Self {
        Pedido(caminho: "plantas/\(id)")
    }
    static func criar(_ nova: NovaPlanta) throws -> Self {
        Pedido(metodo: "POST", caminho: "plantas", corpo: try JSONEncoder().encode(nova))
    }
}
```

O [`where`](/conceitos/extensoes-com-condicoes-em-swift) diz a que resposta cada grupo pertence.

## O cliente

```swift ClienteDaAPI.swift
protocol Transporte: Sendable {
    func enviar(_ pedido: URLRequest) async throws -> (Data, Int)
}

struct RecusaDaAPI: Error, Decodable {
    let codigo: String
    let mensagem: String
}

struct ClienteDaAPI: Sendable {
    let base: URL
    let transporte: any Transporte

    func pedir<Resposta>(_ pedido: Pedido<Resposta>) async throws -> Resposta {
        var url = base.appending(path: pedido.caminho)
        if !pedido.busca.isEmpty { url.append(queryItems: pedido.busca) }

        var requisicao = URLRequest(url: url)
        requisicao.httpMethod = pedido.metodo
        requisicao.httpBody = pedido.corpo
        requisicao.setValue("application/json", forHTTPHeaderField: "Accept")
        if pedido.corpo != nil {
            requisicao.setValue("application/json", forHTTPHeaderField: "Content-Type")
        }

        let (dados, status) = try await transporte.enviar(requisicao)
        guard (200..<300).contains(status) else {
            throw try JSONDecoder().decode(RecusaDaAPI.self, from: dados)
        }
        return try JSONDecoder().decode(Resposta.self, from: dados)
    }
}
```

O **`Transporte`** é quem leva o pedido. O de verdade usa a `URLSession`:

```swift Internet.swift
struct Internet: Transporte {
    let sessao: URLSession

    func enviar(_ pedido: URLRequest) async throws -> (Data, Int) {
        let (dados, resposta) = try await sessao.data(for: pedido)
        guard let http = resposta as? HTTPURLResponse else { throw URLError(.badServerResponse) }
        return (dados, http.statusCode)
    }
}
```

## Em uso


```swift main.swift
let api = ClienteDaAPI(base: servidor, transporte: Internet(sessao: .shared))

let achadas = try await api.pedir(.plantas(busca: "ale"))
print("busca:", achadas.map(\.nome))

let nova = try await api.pedir(.criar(NovaPlanta(nome: "Hortelã")))
print("criada:", nova.nome, "com id", nova.id)

do {
    _ = try await api.pedir(.planta(99))
} catch let recusa as RecusaDaAPI {
    print("recusa:", recusa.mensagem)
}
```

```text
busca: ["Alecrim"]
criada: Hortelã com id 9
recusa: Esta planta não existe.
```

`achadas` é `[Planta]` sem ninguém dizer. O pedido `.plantas` já trazia o tipo. No editor, ao digitar `api.pedir(.`, aparece a lista de tudo o que a API oferece.

## O teste sem internet

```swift main.swift
struct TransporteFalso: Transporte {
    let respostas: [String: (String, Int)]
    func enviar(_ pedido: URLRequest) async throws -> (Data, Int) {
        let chave = "\(pedido.httpMethod ?? "") \(pedido.url?.path() ?? "")"
        guard let (texto, status) = respostas[chave] else { throw URLError(.unsupportedURL) }
        return (Data(texto.utf8), status)
    }
}

let api = ClienteDaAPI(
    base: URL(string: "https://exemplo.test/v1")!,
    transporte: TransporteFalso(respostas: [
        "GET /v1/plantas/7": (#"{"id": 7, "nome": "Salsa"}"#, 200),
        "GET /v1/plantas/8": (#"{"codigo": "x", "mensagem": "Sem acesso."}"#, 403),
    ])
)

print(try await api.pedir(.planta(7)).nome)
do { _ = try await api.pedir(.planta(8)) }
catch let recusa as RecusaDaAPI { print("recusa:", recusa.mensagem) }
```

```text
Salsa
recusa: Sem acesso.
```

Nenhum pedido saiu do computador. O endereço, o método, o status e a leitura foram conferidos mesmo assim. O protocolo `Transporte` é uma [porta](/conceitos/protocolos-como-portas-em-swift): quem está do outro lado pode ser a internet ou um dicionário.

## Onde entra o resto

| Necessidade | Onde mora |
| --- | --- |
| Cabeçalho com o [login](/conceitos/login-e-renovacao-de-token-em-swift) | Um `Transporte` que embrulha outro |
| [Tentar de novo](/conceitos/erros-novas-tentativas-e-tempo-limite-em-swift) | Outro embrulho |
| Registro do que foi pedido | Outro ainda |
| Regra de negócio, como “no máximo 50 plantas” | Fora daqui, em um [caso de uso](/conceitos/entidades-e-casos-de-uso-em-swift) |

> [!sim] Um pedido, um nome do negócio
>
> `.regasDaSemana(planta: 7)` diz o que é. `.get("/v2/waterings?p=7")` obriga quem lê a conhecer a API.

> [!nao] Não devolva o tipo do JSON às telas
>
> O cliente entrega o que a API mandou. Um [repositório](/conceitos/repositorios-rede-banco-e-cache-em-swift) converte para o modelo do aplicativo. Sem essa parada, um campo renomeado no servidor mexe em dez telas.

> [!atencao] A recusa também pode vir estragada
>
> Quando o servidor cai, um **HTML** pode chegar no lugar do JSON, com status 502. No nosso cliente, isso vira um erro de leitura, que confunde. Em um aplicativo de verdade, use `try?` na recusa e caia para um erro que guarde só o status.
