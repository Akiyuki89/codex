> [!definicao]
>
> **`Codable`** é um protocolo que ensina um tipo a **virar dados** e a **voltar deles**. Ele junta dois: `Encodable`, que escreve, e `Decodable`, que lê. O formato mais comum é o **JSON**, um texto com chaves e valores que quase toda API usa.

> [!analogia] O móvel desmontado na caixa
>
> A estante viaja **desmontada**: placas, parafusos e um folheto dizendo onde cada peça vai. Em casa, você segue o folheto e ela fica de pé. Se vier um parafuso a mais, tudo bem, sobra na caixa. Se **faltar uma placa**, a montagem para ali, e o folheto diz qual é: “peça 7, lateral esquerda”.

```animacao
estante-na-caixa-sw
```

## O compilador escreve o folheto

```swift main.swift
import Foundation

struct Planta: Codable {
    var nome: String
    var vasos: Int
}

let texto = #"{"nome": "Salsa", "vasos": 2, "cor": "verde"}"#
let salsa = try JSONDecoder().decode(Planta.self, from: Data(texto.utf8))
print(salsa)

let escritor = JSONEncoder()
escritor.outputFormatting = [.prettyPrinted, .sortedKeys]
print(String(decoding: try escritor.encode(salsa), as: UTF8.self))
```

```text
Planta(nome: "Salsa", vasos: 2)
{
  "nome" : "Salsa",
  "vasos" : 2
}
```

Bastou escrever `Codable`. Como `String` e `Int` já sabem se converter, o compilador montou o resto. O campo `cor`, que o tipo não conhece, foi **ignorado**.

## Nomes, datas e campos ausentes

A API raramente usa os seus nomes. Veja uma resposta mais real:

```swift Resposta.swift
import Foundation

let resposta = Data("""
[
  {"id": 7, "nome": "Salsa", "especie": "Petroselinum crispum",
   "plantada_em": "2026-09-12T10:00:00Z", "regas_por_semana": 4},
  {"id": 8, "nome": "Alecrim", "especie": null,
   "plantada_em": "2026-03-01T13:30:00Z", "regas_por_semana": 2}
]
""".utf8)
```

```swift main.swift
struct Planta: Decodable {
    let id: Int
    let nome: String
    let especie: String?
    let plantadaEm: Date
    let regas: Int

    enum CodingKeys: String, CodingKey {
        case id, nome, especie
        case plantadaEm = "plantada_em"
        case regas = "regas_por_semana"
    }
}

let leitor = JSONDecoder()
leitor.dateDecodingStrategy = .iso8601

for planta in try leitor.decode([Planta].self, from: resposta) {
    print(planta.nome, planta.especie ?? "sem espécie", planta.plantadaEm, planta.regas)
}
```

```text
Salsa Petroselinum crispum 2026-09-12 10:00:00 +0000 4
Alecrim sem espécie 2026-03-01 13:30:00 +0000 2
```

- **`CodingKeys`** é a lista de etiquetas. À esquerda, o seu nome. À direita, o do JSON. Todos os campos precisam aparecer nela.
- **`especie: String?`** aceita as duas ausências: o valor `null` e a chave que não veio.
- **`.iso8601`** ensina o leitor a entender a data escrita por extenso. Sem isso, ele espera um número de segundos.

Se a única diferença for `regas_por_semana` contra `regasPorSemana`, há um atalho: `leitor.keyDecodingStrategy = .convertFromSnakeCase`.

## Quando falta uma placa

```swift main.swift
import Foundation

struct Planta: Decodable { let nome: String; let vasos: Int }

func ler(_ texto: String) {
    do {
        let plantas = try JSONDecoder().decode([Planta].self, from: Data(texto.utf8))
        print("li", plantas.count)
    } catch DecodingError.keyNotFound(let chave, let onde) {
        print("faltou:", chave.stringValue, "| item", onde.codingPath.first?.intValue ?? -1)
    } catch DecodingError.typeMismatch(let tipo, let onde) {
        print("esperava \(tipo) em", onde.codingPath.map(\.stringValue).joined(separator: " > "))
    } catch {
        print("nem JSON é")
    }
}

ler(#"[{"nome": "Salsa", "vasos": 2}, {"nome": "Menta"}]"#)
ler(#"[{"nome": "Salsa", "vasos": "2"}]"#)
ler("<html>Servidor em manutenção</html>")
```

```text
faltou: vasos | item 1
esperava Int em Index 0 > vasos
nem JSON é
```

Uma planta com defeito derrubou a **lista inteira**. É um bom padrão: melhor saber cedo. O **`codingPath`** dá o endereço do problema, item por item. Durante o desenvolvimento, imprima o erro completo. Mostrar só “algo deu errado” joga fora a resposta que você precisa.

## Uma lista que perdoa

Às vezes, é melhor mostrar 49 plantas do que nenhuma. Um embrulho por item guarda a falha no lugar dela:

```swift main.swift
import Foundation

struct Planta: Decodable { let nome: String; let vasos: Int }

struct Tolerante<Valor: Decodable>: Decodable {
    let valor: Valor?
    init(from decoder: any Decoder) throws {
        valor = try? Valor(from: decoder)
    }
}

let texto = #"[{"nome": "Salsa", "vasos": 2}, {"nome": "Menta"}, {"nome": "Coentro", "vasos": 1}]"#
let itens = try JSONDecoder().decode([Tolerante<Planta>].self, from: Data(texto.utf8))
let boas = itens.compactMap(\.valor)
print(boas.map(\.nome), "| perdidas:", itens.count - boas.count)
```

```text
["Salsa", "Coentro"] | perdidas: 1
```

Conte as perdidas e [registre](/conceitos/registro-de-logs-com-oslog-em-swift). Se o número cresce, a API mudou e ninguém avisou.

## Enums que o servidor ainda vai inventar

```swift main.swift
import Foundation

enum Luz: String, Decodable {
    case sol, sombra, desconhecida

    init(from decoder: any Decoder) throws {
        let texto = try decoder.singleValueContainer().decode(String.self)
        self = Luz(rawValue: texto) ?? .desconhecida
    }
}

print(try JSONDecoder().decode([Luz].self, from: Data(#"["sol", "meia_sombra"]"#.utf8)))
```

```text
[main.Luz.sol, main.Luz.desconhecida]
```

O aplicativo publicado hoje vai conversar com o servidor do ano que vem. Sem o caso `desconhecida`, um valor novo quebra a versão antiga na mão das pessoas.

> [!sim] Um tipo para a API, outro para o aplicativo
>
> Deixe o `Planta` do JSON com os nomes e as ausências da API, e converta para o seu. Quando ela mudar, só [a conversão](/conceitos/mapear-dados-entre-camadas-em-swift) muda.

> [!nao] Não torne tudo opcional para calar o erro
>
> Com seis `?`, a leitura nunca falha, e a dúvida se espalha por todas as telas. Opcional é para o que **pode mesmo** faltar.

> [!atencao] Dinheiro em JSON
>
> Um preço escrito como `19.90` pode passar por um número binário no caminho e perder a exatidão. Combine com a API um texto, `"19.90"`, ou os centavos em inteiro, e use [`Decimal`](/conceitos/numeros-dinheiro-e-decimal-em-swift).
