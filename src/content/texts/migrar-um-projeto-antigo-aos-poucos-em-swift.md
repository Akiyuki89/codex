> [!definicao]
>
> **Migrar aos poucos** é trocar a estrutura de um aplicativo em pedaços pequenos, com ele no ar o tempo todo. Cada pedaço é isolado, substituído, comparado com o antigo e publicado. O contrário é a **reescrita**: parar tudo, fazer outro do zero e torcer.

> [!analogia] O barco que troca as tábuas navegando
>
> O barco está velho, e a tripulação precisa **chegar**. Ninguém o desmonta no meio do mar. Troca-se **uma tábua**: escora em volta, tira a velha, põe a nova, espera para ver se entra água. Só depois se passa à próxima. No fim da viagem, o barco é outro, e **não parou um dia**. Quem resolveu construir um novo na praia descobriu, no lançamento, para que servia aquela tábua estranha perto do leme.

```animacao
tabua-por-tabua-sw
```

## Por que não reescrever

O código antigo é feio, e cada feiura pode ser um **conserto**. A reescrita joga fora os dois juntos:

| | Reescrita | Aos poucos |
| --- | --- | --- |
| Quem usa recebe novidade | Só no fim | Toda versão |
| Regras escondidas | Descobertas por reclamação | Descobertas pelo teste |
| Se o plano mudar no meio | Meio aplicativo inútil | Metade já melhorou |
| Voltar atrás | Difícil | Uma chave |

## O ponto de partida

Este é o coração da Minha Horta de 2017, sem uma linha de teste:

```swift GerenteDeRegas.swift
import Foundation

final class GerenteDeRegas {
    /// Devolve em quantos dias regar. Ninguém lembra o porquê de cada número.
    func proximaRega(tipo: String, vasoLitros: Double, temperatura: Double, choveu: Bool) -> Int {
        var dias = 3
        if tipo == "suculenta" { dias = 12 }
        if tipo == "erva" || tipo == "Erva" { dias = 1 }
        if vasoLitros > 10 { dias = dias + 1 }
        if temperatura > 30 { dias = dias / 2 }
        if choveu { dias = dias + 2 }
        if dias == 0 { dias = 1 }
        return dias
    }

    func proximaRega(planta: [String: Any], concluir: @escaping (Int?) -> Void) {
        guard let tipo = planta["tipo"] as? String, let vaso = planta["vaso"] as? Double else {
            concluir(nil)
            return
        }
        DispatchQueue.global().async {
            concluir(self.proximaRega(tipo: tipo, vasoLitros: vaso, temperatura: 25, choveu: false))
        }
    }
}
```

## Passo 1: fotografar o que ele faz

Ele compila só no modo do Swift 5, e é assim que o ensaiamos. Ainda não sabemos o que é **certo**. Sabemos o que ele **faz**, e é isso que as pessoas usam. Um **teste de caracterização** guarda as respostas atuais, sem julgar:

```swift Fotografia.swift
struct Caso: Hashable { let tipo: String; let vaso: Double; let temperatura: Double; let choveu: Bool }

let casos: [Caso] = ["suculenta", "erva", "Erva", "fruta", ""].flatMap { tipo in
    [0.5, 10, 10.1, 40].flatMap { vaso in
        [5.0, 30, 30.5, 41].flatMap { temperatura in
            [true, false].map { Caso(tipo: tipo, vaso: vaso, temperatura: temperatura, choveu: $0) }
        }
    }
}

let antigo = GerenteDeRegas()
let fotografia = Dictionary(uniqueKeysWithValues: casos.map {
    ($0, antigo.proximaRega(tipo: $0.tipo, vasoLitros: $0.vaso, temperatura: $0.temperatura, choveu: $0.choveu))
})
```

```swift main.swift
print(casos.count, "casos fotografados")
print("respostas diferentes:", Set(fotografia.values).sorted())
```

```text
160 casos fotografados
respostas diferentes: [1, 2, 3, 4, 5, 6, 8, 12, 13, 14, 15]
```

Os valores não são aleatórios. Estão nas **bordas** dos `if`: 10 e 10,1 litros, 30 e 30,5 graus. É ali que uma troca de `>` por `>=` aparece.

## Passo 2: uma porta na frente

As telas chamam a classe antiga em vinte lugares. Antes de trocar o que está dentro, elas passam a chamar uma [porta](/conceitos/protocolos-como-portas-em-swift). A primeira peça atrás dela é o **próprio código velho**, embrulhado:

```swift Porta.swift
enum Tipo: String, CaseIterable, Sendable { case suculenta, erva, outro }

struct Condicoes: Sendable { var temperatura = 25.0; var choveu = false }

protocol CalculaRega: Sendable {
    func diasAteRegar(tipo: Tipo, vasoLitros: Double, condicoes: Condicoes) -> Int
}

struct CalculoAntigo: CalculaRega {
    func diasAteRegar(tipo: Tipo, vasoLitros: Double, condicoes: Condicoes) -> Int {
        GerenteDeRegas().proximaRega(tipo: tipo == .outro ? "" : tipo.rawValue, vasoLitros: vasoLitros,
                                     temperatura: condicoes.temperatura, choveu: condicoes.choveu)
    }
}
```

Publique **isto**. Nada mudou para quem usa, e a parte mais demorada, trocar vinte chamadas, já está feita e testada na rua.

## Passo 3: a peça nova, ao lado

```swift CalculoNovo.swift
struct CalculoNovo: CalculaRega {
    func diasAteRegar(tipo: Tipo, vasoLitros: Double, condicoes: Condicoes) -> Int {
        let base = switch tipo {
        case .suculenta: 12
        case .erva: 1
        case .outro: 3
        }
        var dias = Double(base)
        if vasoLitros >= 10 { dias += 1 }            // vaso grande guarda mais água
        if condicoes.temperatura > 30 { dias /= 2 }  // calor seca a terra
        if condicoes.choveu { dias += 2 }
        return max(1, Int(dias.rounded()))
    }
}
```

Lê muito melhor. Está certa? A fotografia responde:

```swift main.swift
func tipo(_ texto: String) -> Tipo { Tipo(rawValue: texto.lowercased()) ?? .outro }

let novo = CalculoNovo()
var diferencas: [(Caso, Int, Int)] = []
for caso in casos {
    let velho = fotografia[caso]!
    let agora = novo.diasAteRegar(tipo: tipo(caso.tipo), vasoLitros: caso.vaso,
                                  condicoes: Condicoes(temperatura: caso.temperatura, choveu: caso.choveu))
    if velho != agora { diferencas.append((caso, velho, agora)) }
}
print(diferencas.count, "diferenças em", casos.count, "casos")
print("com vaso de exatamente 10 L:", diferencas.filter { $0.0.vaso == 10 }.count)
print("com mais de 30 graus:", diferencas.filter { $0.0.temperatura > 30 }.count)
for (caso, velho, agora) in diferencas.prefix(3) {
    print("  \(caso.tipo), \(caso.vaso) L, \(caso.temperatura)°, chuva \(caso.choveu): era \(velho), virou \(agora)")
}
```

```text
56 diferenças em 160 casos
com vaso de exatamente 10 L: 36
com mais de 30 graus: 36
  suculenta, 10.0 L, 5.0°, chuva true: era 14, virou 15
  suculenta, 10.0 L, 5.0°, chuva false: era 12, virou 13
  suculenta, 10.0 L, 30.0°, chuva true: era 14, virou 15
```

A versão “limpa” mudou o comportamento em 56 dos 160 casos, por **dois** descuidos: `>=` no lugar de `>` no vaso, e o arredondamento no lugar da divisão inteira no calor. Os dois passariam numa revisão. Agora cada diferença vira uma pergunta:

| Diferença | Decisão |
| --- | --- |
| Vaso de exatamente 10 litros | Engano nosso: volta para `>` |
| 3 dias no calor viravam 1, e agora 2 | Pergunte a quem cuida do produto |

Uma migração **não** muda regra. Se 2 dias for melhor, isso é outra tarefa, em outra versão, com outra decisão. Consertada para repetir o antigo:

```swift main.swift
struct CalculoFiel: CalculaRega {
    func diasAteRegar(tipo: Tipo, vasoLitros: Double, condicoes: Condicoes) -> Int {
        var dias = switch tipo {
        case .suculenta: 12
        case .erva: 1
        case .outro: 3
        }
        if vasoLitros > 10 { dias += 1 }
        if condicoes.temperatura > 30 { dias /= 2 }   // divisão inteira, como sempre foi
        if condicoes.choveu { dias += 2 }
        return max(1, dias)
    }
}

let fiel = CalculoFiel()
let diferentes = casos.filter {
    fiel.diasAteRegar(tipo: Tipo(rawValue: $0.tipo.lowercased()) ?? .outro, vasoLitros: $0.vaso,
                      condicoes: Condicoes(temperatura: $0.temperatura, choveu: $0.choveu)) != fotografia[$0]!
}
print("diferenças:", diferentes.count, "em", casos.count)
```

```text
diferenças: 0 em 160
```

## Passo 4: os dois juntos, na rua

O teste cobre o que imaginamos. Os aparelhos têm o que não imaginamos. Por um tempo, rode **os dois**, mostre o antigo e anote quando discordarem:

```swift Comparador.swift
struct Comparador: CalculaRega {
    let antigo: any CalculaRega
    let novo: any CalculaRega
    let usarNovo: @Sendable () -> Bool                // uma feature flag
    let discordou: @Sendable (String) -> Void

    func diasAteRegar(tipo: Tipo, vasoLitros: Double, condicoes: Condicoes) -> Int {
        let a = antigo.diasAteRegar(tipo: tipo, vasoLitros: vasoLitros, condicoes: condicoes)
        let b = novo.diasAteRegar(tipo: tipo, vasoLitros: vasoLitros, condicoes: condicoes)
        if a != b { discordou("\(tipo), \(vasoLitros) L, \(condicoes.temperatura)°: \(a) ou \(b)") }
        return usarNovo() ? b : a
    }
}
```

```swift main.swift
struct NovoComDefeito: CalculaRega {
    func diasAteRegar(tipo: Tipo, vasoLitros: Double, condicoes: Condicoes) -> Int { tipo == .erva ? 1 : 3 }
}
let naRua = Comparador(antigo: CalculoAntigo(), novo: NovoComDefeito(), usarNovo: { false },
                       discordou: { print("anotado:", $0) })
print("a pessoa viu:", naRua.diasAteRegar(tipo: .erva, vasoLitros: 2, condicoes: Condicoes()))
print("a pessoa viu:", naRua.diasAteRegar(tipo: .suculenta, vasoLitros: 2, condicoes: Condicoes()))
```

```text
a pessoa viu: 1
anotado: suculenta, 2.0 L, 25.0°: 12 ou 3
a pessoa viu: 12
```

A peça nova errou a suculenta, e a pessoa **não viu**. Isso só serve para cálculos e leituras. Nunca rode dois códigos que **gravam** ou cobram: a pessoa pagaria duas vezes. Quando as anotações secarem, a [feature flag](/conceitos/feature-flags-em-swift) liga o novo aos poucos.

## Passo 5: apagar o velho

É o passo que mais se esquece. Sem ele, você tem dois sistemas e o dobro de manutenção. Apague a classe, o comparador, a chave e a fotografia dos casos que não interessam mais.

## As pontes que ajudam

O jeito antigo de esperar uma resposta, com `concluir`, conversa com o novo por uma [continuação](/conceitos/continuations-em-swift):

```swift main.swift
struct PlantaIncompleta: Error {}

func proximaRega(tipo: String, vaso: Double?) async throws -> Int {
    var planta: [String: Any] = ["tipo": tipo]
    planta["vaso"] = vaso
    return try await withCheckedThrowingContinuation { continuacao in
        GerenteDeRegas().proximaRega(planta: planta) { dias in
            if let dias { continuacao.resume(returning: dias) } else { continuacao.resume(throwing: PlantaIncompleta()) }
        }
    }
}
print(try await proximaRega(tipo: "suculenta", vaso: 12))
do { print(try await proximaRega(tipo: "erva", vaso: nil)) } catch { print("erro:", type(of: error)) }
```

```text
13
erro: PlantaIncompleta
```

| O velho | A ponte |
| --- | --- |
| Tela em UIKit | [`UIHostingController`](/conceitos/migrar-do-uikit-para-o-swiftui) põe SwiftUI dentro dela |
| Vista em UIKit que não vale refazer | `UIViewRepresentable` |
| Classe em Objective-C | O cabeçalho-ponte, o *bridging header* |
| Módulo que não passa no Swift 6 | [Modo 5 só nele](/conceitos/migrar-para-o-modo-swift-6), e o resto segue |

## Por onde começar

Não é pela parte mais feia. É pela que você **mais mexe**:

```bash
git log --since="1 year ago" --name-only --format= -- '*.swift' | sort | uniq -c | sort -rn | head
```

Esse comando lista os arquivos que mais mudaram no último ano. Um arquivo horrível que ninguém toca há três anos não dói. Um feio que muda toda semana cobra juros toda semana.

> [!sim] Combine com o trabalho normal
>
> Separar 20% do tempo para “refatorar” costuma ser cortado na primeira urgência. Funciona melhor assim: ao mexer numa tela por outro motivo, deixe-a um passo à frente no caminho novo.

> [!nao] Dois padrões convivendo confundem
>
> Durante a migração, haverá o jeito velho e o novo. Escreva em uma página qual é o novo, aponte **um** exemplo pronto e proíba o velho só em código que nasce agora.

> [!atencao] Marque o fim
>
> Defina o que é “pronto” antes de começar, como “nenhuma tela chama `GerenteDeRegas`”. Um número que desce, contado por um script, mantém a equipe andando. Sem fim escrito, a migração vira paisagem.
