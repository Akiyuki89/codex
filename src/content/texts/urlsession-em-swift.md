> [!definicao]
>
> **`URLSession`** é a peça da Apple que conversa com servidores por **HTTP**, a língua dos pedidos na internet. Você entrega um endereço ou um pedido completo, espera com [`await`](/conceitos/funcoes-assincronas-em-swift) e recebe os **dados** e a **resposta**.

> [!analogia] O motoboy com o pedido anotado
>
> Você escreve o pedido em um papel: o endereço, o que quer e um bilhete com os detalhes. O motoboy vai e volta. Às vezes traz a pizza. Às vezes traz um papel dizendo **“não temos essa”**. Nos dois casos, a entrega **deu certo**: ele foi, falou com a loja e voltou. Só há problema de entrega se a rua estiver fechada. Por isso, abra a caixa antes de pôr a mesa.

```animacao
motoboy-da-pizza-sw
```

## Uma ida e uma volta


```swift Planta.swift
import Foundation

struct Planta: Decodable {
    let id: Int
    let nome: String
}
```

```swift main.swift
let endereco = servidor.appending(path: "plantas")

let (dados, resposta) = try await URLSession.shared.data(from: endereco)

print("status:", (resposta as? HTTPURLResponse)?.statusCode ?? 0)
let plantas = try JSONDecoder().decode([Planta].self, from: dados)
print(plantas.map(\.nome))
```

```text
status: 200
["Salsa", "Alecrim"]
```

`servidor` é o endereço da sua API. No nosso ensaio, ele aponta para um programa pequeno, aberto no próprio computador.

Três passos: montar o endereço, esperar a volta, transformar os bytes em valores. O último é trabalho do [`Codable`](/conceitos/codable-em-swift).

## Um 404 não é um erro para ela

Peça uma planta que não existe:

```swift main.swift
let endereco = servidor.appending(path: "plantas/99")

do {
    let (dados, resposta) = try await URLSession.shared.data(from: endereco)
    let http = resposta as! HTTPURLResponse
    print("chegou, com status", http.statusCode)
    print(String(decoding: dados, as: UTF8.self))
} catch {
    print("esta linha não aparece")
}
```

```text
chegou, com status 404
{"codigo": "nao_encontrada", "mensagem": "Esta planta não existe."}
```

O `catch` ficou quieto. A `URLSession` só lança erro quando **a viagem** falha: sem internet, endereço que não existe, espera longa demais. Um **status** de recusa é uma resposta normal.

| Faixa | Quer dizer |
| --- | --- |
| 200 a 299 | Deu certo |
| 400 a 499 | O pedido está errado: 401 sem login, 404 não existe |
| 500 a 599 | O servidor falhou |

Uma função curta resolve para sempre:

```swift main.swift
struct StatusInesperado: Error { let codigo: Int }

func buscar(_ caminho: String) async throws -> Data {
    let (dados, resposta) = try await URLSession.shared.data(from: servidor.appending(path: caminho))
    guard let http = resposta as? HTTPURLResponse else { throw URLError(.badServerResponse) }
    guard (200..<300).contains(http.statusCode) else {
        throw StatusInesperado(codigo: http.statusCode)
    }
    return dados
}

for caminho in ["plantas/7", "plantas/99"] {
    do { print(caminho, "->", try await buscar(caminho).count, "bytes") }
    catch { print(caminho, "->", error) }
}
```

```text
plantas/7 -> 123 bytes
plantas/99 -> StatusInesperado(codigo: 404)
```

## Um pedido com corpo

Para **enviar**, um endereço não basta. O `URLRequest` é o papel do pedido completo:

```swift main.swift
struct NovaPlanta: Encodable { let nome: String }

var pedido = URLRequest(url: servidor.appending(path: "plantas"))
pedido.httpMethod = "POST"
pedido.setValue("application/json", forHTTPHeaderField: "Content-Type")
pedido.httpBody = try JSONEncoder().encode(NovaPlanta(nome: "Hortelã"))

let (dados, resposta) = try await URLSession.shared.data(for: pedido)
print((resposta as? HTTPURLResponse)?.statusCode ?? 0)
print(try JSONDecoder().decode(Planta.self, from: dados))
```

```text
201
Planta(id: 9, nome: "Hortelã")
```

- **Método**: `GET` busca, `POST` cria, `PUT` troca, `DELETE` apaga.
- **Cabeçalhos**: bilhetes sobre o pedido, como o formato do corpo ou quem está pedindo.
- **Corpo**: os dados que vão junto.

## Qual função usar

| Você quer | Função | O que volta |
| --- | --- | --- |
| Uma resposta que cabe na memória | `data(for:)` | `Data` |
| Enviar um arquivo | `upload(for:fromFile:)` | `Data` da resposta |
| Baixar um arquivo grande | `download(for:)` | O endereço de um arquivo temporário |
| Ler aos poucos, linha a linha | `bytes(for:)` | Uma [sequência assíncrona](/conceitos/asyncsequence-em-swift) |

Todas existem desde o iOS 15. Transferências que continuam com o aplicativo fechado são [outro assunto](/conceitos/envio-e-download-em-segundo-plano-em-swift).

## A sua própria sessão

`URLSession.shared` é uma sessão pronta, com ajustes que você não muda. Para escolher os seus, crie uma, **uma vez**:

```swift Sessao.swift
let ajustes = URLSessionConfiguration.default
ajustes.timeoutIntervalForRequest = 15
ajustes.httpAdditionalHeaders = ["Accept": "application/json"]

let sessao = URLSession(configuration: ajustes)
```

A sessão guarda as conexões abertas. O segundo pedido ao mesmo servidor aproveita a conexão do primeiro e pula a apresentação. Com uma sessão nova a cada pedido, essa vantagem se perde.

> [!sim] Monte endereços com appending
>
> `servidor.appending(path: "plantas")` e `appending(queryItems:)` cuidam das barras e dos espaços. Juntar textos com `+` funciona até alguém buscar por “pé de couve”.

> [!nao] Não faça o pedido dentro do body
>
> O `body` da view roda muitas vezes. Um pedido ali vira dezenas. Use o [`.task`](/conceitos/task-onappear-e-onchange-em-swift), que começa com a tela e cancela quando ela some.

> [!atencao] Só https, por padrão
>
> O iPhone recusa endereços `http://` comuns. A regra se chama [App Transport Security](/conceitos/app-transport-security-em-swift). Se a API só funciona no simulador com um ajuste no Info.plist, conserte o servidor, e não o aplicativo.
