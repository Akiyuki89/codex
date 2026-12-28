> [!definicao]
>
> Separar em **camadas** é dividir o código por **assunto**: um lugar para as regras do negócio, um para buscar e guardar dados, um para a tela. Cada parte conhece o mínimo das outras. O objetivo não é ter mais pastas: é conseguir **mudar** e **testar** uma coisa sem mexer nas demais.

> [!analogia] A gaveta da bagunça
>
> Toda casa tem uma gaveta com pilhas, clipes, uma chave que ninguém sabe de onde é e o manual da geladeira. Guardar ali é rapidíssimo: abre, joga, fecha. O problema é o dia em que falta luz e você precisa **da pilha**. Uma cozinha organizada pede um pouco mais na hora de guardar. Em troca, você acha a pilha no escuro, e quem mexe nos talheres não perde a chave.

```animacao
gaveta-da-bagunca-sw
```

## A tela que faz tudo

Esta é a primeira versão da tela “Hoje” da Minha Horta. Ela funciona:

```swift TelaDeHoje.swift
import SwiftUI

struct TelaDeHoje: View {
    @State private var plantas: [PlantaDaAPI] = []

    var body: some View {
        List(plantas) { planta in
            Button(planta.nome) {
                Task {
                    var pedido = URLRequest(url: URL(string: "https://api.minhahorta.example/regas")!)
                    pedido.httpMethod = "POST"
                    pedido.httpBody = try? JSONEncoder().encode(["planta": planta.id])
                    _ = try? await URLSession.shared.data(for: pedido)
                    UserDefaults.standard.set(Date.now, forKey: "rega-\(planta.id)")
                    plantas.removeAll { $0.id == planta.id }
                }
            }
        }
        .task {
            let endereco = URL(string: "https://api.minhahorta.example/plantas")!
            guard let (dados, _) = try? await URLSession.shared.data(from: endereco),
                  let todas = try? JSONDecoder().decode([PlantaDaAPI].self, from: dados) else { return }
            plantas = todas.filter { planta in
                let ultima = UserDefaults.standard.object(forKey: "rega-\(planta.id)") as? Date ?? .distantPast
                return Date.now.timeIntervalSince(ultima) >= Double(planta.dias) * 86_400
            }
        }
    }
}
```

São trinta linhas, e nelas moram **cinco assuntos**: o endereço da API, o formato do JSON, onde as regas ficam guardadas, a regra de quem está com sede e o desenho da lista.

## O defeito que ninguém acha

Chega uma reclamação: “reguei a hortelã ontem às oito da noite, ela é de regar todo dia, e hoje de manhã ela **não apareceu**”. Onde está o erro? No meio da tela, em `86_400`, que são os segundos de um dia. Às oito da manhã passaram só 12 horas, e o código espera 24.

Para **provar** isso nesse código, seria preciso um servidor no ar, um aparelho, uma rega gravada ontem e o relógio às oito. Ninguém faz isso, e o defeito fica.

Agora a mesma regra fora da tela. Ela recebe tudo de que precisa e devolve uma resposta:

```swift Sede.swift
import Foundation

struct Planta {
    let nome: String
    let intervaloEmDias: Int
    let ultimaRega: Date?
}

/// Conta dias do calendário, e não blocos de 24 horas.
func precisaDeAgua(_ planta: Planta, em agora: Date, calendario: Calendar) -> Bool {
    guard let ultima = planta.ultimaRega else { return true }
    let deUmDia = calendario.startOfDay(for: ultima)
    let aoOutro = calendario.startOfDay(for: agora)
    let dias = calendario.dateComponents([.day], from: deUmDia, to: aoOutro).day ?? 0
    return dias >= planta.intervaloEmDias
}
```

Sem rede, sem tela e sem relógio de verdade, dá para conferir as **24 horas** do dia seguinte, nas duas versões da regra:

```swift main.swift
var calendario = Calendar(identifier: .gregorian)
calendario.timeZone = TimeZone(identifier: "America/Sao_Paulo")!

let ontemAsVinte = calendario.date(from: DateComponents(year: 2026, month: 12, day: 27, hour: 20))!
let hoje = calendario.date(from: DateComponents(year: 2026, month: 12, day: 28))!
let hortela = Planta(nome: "Hortelã", intervaloEmDias: 1, ultimaRega: ontemAsVinte)

var erradas: [Int] = []
for hora in 0..<24 {
    let agora = hoje + Double(hora) * 3600
    let antiga = agora.timeIntervalSince(ontemAsVinte) >= 86_400
    let nova = precisaDeAgua(hortela, em: agora, calendario: calendario)
    if antiga != nova { erradas.append(hora) }
}
print("horas em que a regra antiga esconde a hortelã:", erradas.count)
print("da \(erradas.first!)h às \(erradas.last!)h")
```

```text
horas em que a regra antiga esconde a hortelã: 20
da 0h às 19h
```

A regra antiga errava em **20 das 24 horas** do dia. O teste que descobre isso não precisa de aparelho nenhum. Esse é o ganho, e ele não é estético.

## Os assuntos em lugares separados

**Do toque até o dado**

```fluxo
Tela: desenha e avisa o que a pessoa fez
Aplicação: coordena o pedido, “regar esta planta”
Domínio: decide, “está com sede?”
Dados: busca na rede e guarda no aparelho
```

A tela encolhe até sobrar só o desenho:

```swift TelaDeHoje.swift
import SwiftUI

struct TelaDeHoje: View {
    let modelo: HojeViewModel

    var body: some View {
        List(modelo.comSede) { planta in
            Button(planta.nome) { Task { await modelo.regar(planta.id) } }
        }
        .task { await modelo.carregar() }
    }
}
```

O resto não sumiu: mudou de endereço. O artigo [Domínio, aplicação, dados e tela](/conceitos/dominio-aplicacao-dados-e-tela-em-swift) monta as quatro partes, com código que roda.

## O que muda quando algo muda

| Mudança | Com tudo na tela | Com camadas |
| --- | --- | --- |
| A regra da sede | Procurar em cada tela que a copiou | Uma função no domínio |
| `UserDefaults` vira SQLite | Todas as telas que leem regas | Um arquivo na camada de dados |
| A API troca `dias` por `intervalo` | Todas as telas que decodificam | Um arquivo na camada de dados |
| O desenho novo da lista | A tela, com medo de quebrar a rede | Só a tela |
| O [widget](/conceitos/widgets-e-live-activities-em-swift) precisa da mesma regra | Copiar e colar | Chamar a função |

A última linha é a que convence muita gente. No iPhone, a mesma regra é pedida pela tela, pelo widget, pela Siri e pelo relógio. Uma regra presa dentro de uma `View` não atende nenhum dos outros três.

## O preço

Separar **custa**. São mais arquivos, mais nomes para inventar e mais passos entre o toque e o dado. Quem chega novo precisa aprender o mapa. Por isso, a dose importa:

| Seu caso | Separe |
| --- | --- |
| Protótipo ou aplicativo de fim de semana | Nada. Talvez as funções de regra |
| Uma ou duas telas, uma pessoa | A regra numa função, os dados num tipo |
| Várias telas, widget, equipe, anos pela frente | As quatro camadas |

## Por onde começar

1. Ache um `if` ou uma conta **dentro de uma tela**.
2. Leve para uma função que recebe tudo por parâmetro, inclusive a hora.
3. Escreva um teste com o caso que já deu problema.
4. Só depois pense em pastas, protocolos e nomes.

> [!sim] Pergunte “o que faria isto mudar?”
>
> Se uma tela muda por causa do designer, do servidor **e** do dono do negócio, há três assuntos nela. Cada motivo diferente de mudança é um candidato a lugar próprio.

> [!nao] Pasta não é camada
>
> Mover a tela de sempre para uma pasta `Domain` não separa nada. A camada existe quando o código de dentro **compila sem** o de fora.

> [!atencao] Não separe tudo de uma vez
>
> Uma semana só arrumando pastas não entrega nada a quem usa. Separe a parte em que você já vai mexer, e deixe o resto para quando chegar a vez.
