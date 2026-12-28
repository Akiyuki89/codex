> [!definicao]
>
> **Mapear** é converter um objeto de uma camada no objeto equivalente da outra. O **DTO** (*data transfer object*, objeto de transporte) tem o formato exato do que chega pela rede. O **modelo de domínio** tem o formato que a regra precisa. Entre os dois, há uma função pequena que traduz e **confere**.

> [!analogia] A etiqueta trocada na alfândega
>
> A caixa chega com etiqueta em outra língua, medidas em polegadas e um campo em branco. Na alfândega, alguém **lê, confere e cola uma etiqueta nova**, no padrão da casa. Daí para dentro, ninguém mais vê polegada. Se uma caixa vem sem nome, ela fica **separada**, com um aviso, e o resto do caminhão entra. E, quando o fornecedor muda a etiqueta, só a alfândega aprende a nova.

```animacao
etiqueta-na-alfandega-sw
```

## O que a API manda

```json
{
  "items": [
    { "plant_id": 7, "display_name": "  Hortelã", "watering": { "every": 1, "unit": "day" },
      "last_watered_at": "2026-12-27T23:00:00Z", "light": "partial" },
    { "plant_id": 9, "display_name": "Cacto", "watering": { "every": 2, "unit": "week" },
      "last_watered_at": null, "light": "full" },
    { "plant_id": 12, "display_name": "Orquídea", "watering": { "every": 1, "unit": "moon" },
      "last_watered_at": null, "light": "greenhouse" },
    { "plant_id": 15, "watering": { "every": 3, "unit": "day" }, "light": "full" }
  ]
}
```

É um JSON realista: nomes em inglês, espaço sobrando, uma unidade que não conhecemos (`moon`), uma luz nova (`greenhouse`) e uma planta **sem nome**.

O caminho curto seria pôr `Codable` na `Planta` do domínio. Aí o domínio herdaria tudo isso: `display_name`, opcionais em todo canto e um intervalo que ora é dia, ora é semana.

## O domínio, do jeito da regra

```swift Dominio/Planta.swift
import Foundation

enum Luz: Equatable, Sendable { case sombra, meia, plena, desconhecida }

struct Planta: Identifiable, Equatable, Sendable {
    let id: Int
    let nome: String
    let intervaloEmDias: Int
    let ultimaRega: Date?
    let luz: Luz
}
```

Um intervalo só, em dias. Um nome que nunca falta. A regra não precisa perguntar nada.

## O DTO, do jeito da API

O DTO copia o JSON e **aceita que falte**. Ele é `private` ou `internal` da camada de dados, e nunca sai dela:

```swift Dados/PlantaDTO.swift
struct PlantaDTO: Codable {
    struct Rega: Codable { let every: Int; let unit: String }

    let plantId: Int
    let displayName: String?
    let watering: Rega?
    let lastWateredAt: Date?
    let light: String?
}

/// Um item estragado vira nil, sem derrubar os vizinhos.
struct Tolerante<Item: Decodable>: Decodable {
    let item: Item?
    init(from decoder: any Decoder) throws { item = try? Item(from: decoder) }
}

struct ListaDTO: Decodable { let items: [Tolerante<PlantaDTO>] }
```

O `Tolerante` resolve um problema clássico: por padrão, **um** elemento com o tipo errado faz o `JSONDecoder` recusar a lista toda, e a pessoa vê zero plantas por causa de uma.

## A tradução

```swift Dados/Traducao.swift
enum Recusa: Error, Equatable { case semNome, intervaloDesconhecido(String), naoDecodificou }

extension Planta {
    init(_ dto: PlantaDTO) throws(Recusa) {
        let nome = (dto.displayName ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        guard !nome.isEmpty else { throw .semNome }

        let dias: Int
        switch (dto.watering?.every, dto.watering?.unit) {
        case (let n?, "day") where n > 0: dias = n
        case (let n?, "week") where n > 0: dias = n * 7
        case (_, let unidade): throw .intervaloDesconhecido(unidade ?? "nada")
        }

        let luz: Luz = switch dto.light {
        case "shade": .sombra
        case "partial": .meia
        case "full": .plena
        default: .desconhecida
        }
        self.init(id: dto.plantId, nome: nome, intervaloEmDias: dias, ultimaRega: dto.lastWateredAt, luz: luz)
    }
}

func traduzir(_ dados: Data) throws -> (plantas: [Planta], recusas: [Recusa]) {
    let leitor = JSONDecoder()
    leitor.keyDecodingStrategy = .convertFromSnakeCase
    leitor.dateDecodingStrategy = .iso8601

    var plantas: [Planta] = [], recusas: [Recusa] = []
    for linha in try leitor.decode(ListaDTO.self, from: dados).items {
        guard let dto = linha.item else { recusas.append(.naoDecodificou); continue }
        do { plantas.append(try Planta(dto)) } catch { recusas.append(error) }
    }
    return (plantas, recusas)
}
```

Há **duas** reações para o desconhecido, e a diferença é proposital:

- Luz nova vira `.desconhecida`. A planta continua útil, e a tela esconde o ícone do sol.
- Unidade nova **recusa** a planta. Chutar “dia” no lugar de “lua” mandaria regar todo dia uma orquídea.

A pergunta que decide: **com um palpite errado, o que acontece com a pessoa?**

```swift main.swift
let json = #"""
{ "items": [
  { "plant_id": 7, "display_name": "  Hortelã", "watering": { "every": 1, "unit": "day" },
    "last_watered_at": "2026-12-27T23:00:00Z", "light": "partial" },
  { "plant_id": 9, "display_name": "Cacto", "watering": { "every": 2, "unit": "week" },
    "last_watered_at": null, "light": "full" },
  { "plant_id": 12, "display_name": "Orquídea", "watering": { "every": 1, "unit": "moon" },
    "last_watered_at": null, "light": "greenhouse" },
  { "plant_id": 15, "watering": { "every": 3, "unit": "day" }, "light": "full" },
  { "plant_id": "vinte", "display_name": "Salsa" }
] }
"""#

let (plantas, recusas) = try traduzir(Data(json.utf8))
for planta in plantas {
    print(planta.id, planta.nome, "a cada \(planta.intervaloEmDias) dias,", "luz \(planta.luz),",
          planta.ultimaRega == nil ? "sem rega" : "com rega")
}
print("recusadas:", recusas.map { "\($0)" })
```

```text
7 Hortelã a cada 1 dias, luz meia, com rega
9 Cacto a cada 14 dias, luz plena, sem rega
recusadas: ["intervaloDesconhecido(\"moon\")", "semNome", "naoDecodificou"]
```

Acrescentamos ao JSON um quinto item, com o número escrito por extenso. As duas plantas boas entraram, e as três estragadas viraram **registros**. Mande as recusas para o seu [log](/conceitos/registro-de-logs-com-oslog-em-swift). Se elas subirem de repente, foi a API que mudou.

## Da regra para a tela

A tela também tem o seu formato: textos prontos, já na língua e no fuso da pessoa.

```swift Tela/CartaoDaPlanta.swift
struct CartaoDaPlanta: Identifiable, Equatable {
    let id: Int
    let titulo: String
    let rega: String
    let icone: String?

    init(_ planta: Planta, agora: Date, calendario: Calendar) {
        id = planta.id
        titulo = planta.nome
        rega = if let ultima = planta.ultimaRega {
            switch calendario.dateComponents([.day], from: calendario.startOfDay(for: ultima),
                                             to: calendario.startOfDay(for: agora)).day ?? 0 {
            case 0: "Regada hoje"
            case 1: "Regada ontem"
            case let dias: "Regada há \(dias) dias"
            }
        } else {
            "Nunca regada"
        }
        icone = switch planta.luz {
        case .sombra: "cloud"
        case .meia: "cloud.sun"
        case .plena: "sun.max"
        case .desconhecida: nil
        }
    }
}
```

```swift main.swift
let agora = Date(timeIntervalSince1970: 1_798_455_600)      // 28/12/2026, 8h em São Paulo
for (nome, horas) in [("Hortelã", 12.0), ("Tomate", 5), ("Cacto", 24 * 9)] {
    let planta = Planta(id: 1, nome: nome, intervaloEmDias: 1, ultimaRega: agora - horas * 3600, luz: .plena)
    print(nome, "->", CartaoDaPlanta(planta, agora: agora, calendario: .current).rega)
}
```

```text
Hortelã -> Regada ontem
Tomate -> Regada hoje
Cacto -> Regada há 9 dias
```

A hortelã foi regada há 12 horas e aparece “ontem”, porque a conta é de **dias do calendário**. Essa frase agora tem teste, coisa que ela não teria escrita no meio de um `Text`.

## Custa caro traduzir?

Medimos com 10 mil plantas, um JSON de 1,4 MB, num programa compilado com otimização, no nosso Linux (não é um iPhone):

| Etapa | Mediana de 15 rodadas |
| --- | --- |
| `JSONDecoder` até o DTO | cerca de 90 ms |
| DTO até a `Planta` | cerca de 9 ms |

A tradução custou perto de um décimo da decodificação, que você já pagava. O tempo real no aparelho é outro. A **proporção** é que interessa: quem procura velocidade deve olhar o tamanho do JSON, e não o mapeamento.

## Preciso dos três sempre?

| Situação | Tipos |
| --- | --- |
| API sua, igual ao domínio, aplicativo pequeno | Um só, com `Codable` |
| API de outra equipe, ou com nomes e buracos próprios | DTO e domínio |
| Tela com muito texto calculado | Domínio e o tipo da tela |
| Banco com [SwiftData](/conceitos/swiftdata) | O `@Model` faz o papel do registro, e traduzir continua valendo |

> [!sim] Guarde um JSON de verdade
>
> Copie uma resposta real da API para os testes, sem dados de ninguém. O teste que a decodifica é o primeiro a gritar quando o formato mudar.

> [!nao] Não devolva o domínio para a rede
>
> Para enviar, faça outro DTO, só com os campos do pedido. Mandar a `Planta` inteira manda também o que o servidor não pediu, e às vezes o que não podia sair dali.

> [!atencao] O mapeamento mora perto do DTO
>
> A extensão `init(_ dto:)` fica no arquivo da camada de dados. Se ela for para o arquivo da `Planta`, o domínio passa a citar o DTO, e a [seta](/conceitos/a-regra-da-dependencia-em-swift) apontou para o lado errado.
