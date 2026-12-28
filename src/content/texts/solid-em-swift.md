> [!definicao]
>
> **SOLID** é a sigla, em inglês, de cinco conselhos para manter o código fácil de mudar: responsabilidade única, aberto e fechado, substituição de Liskov, segregação de interfaces e inversão de dependência. Eles não são leis. São **perguntas** para fazer quando uma mudança pequena está dando trabalho grande.

> [!analogia] A oficina mecânica bem cuidada
>
> Cada bancada faz **um serviço**: motor aqui, elétrica ali (S). Chegou carro híbrido? Monta-se uma bancada **nova**, sem desmontar as outras (O). O estepe pode ser de outra marca, desde que **rode como um pneu** (L). O eletricista recebe a maleta **dele**, e não o armário inteiro (I). E a parafusadeira aceita **qualquer broca** com aquele encaixe, em vez de nascer soldada a uma (D).

```animacao
oficina-bem-cuidada-sw
```

## S: um motivo para mudar

*Single responsibility*. A pergunta: **quem pediria uma mudança aqui?** Se a resposta são três pessoas diferentes, há três responsabilidades.

Antes, um “gerente”:

```swift GerenteDaHorta.swift
final class GerenteDaHorta {
    func resumoDoMes(_ regas: [Rega]) -> String {
        let litros = Double(regas.reduce(0) { $0 + $1.mililitros }) / 1000          // a regra
        let texto = "Você usou " + String(format: "%.1f", litros) + " litros"       // o texto
        try? texto.write(to: .documentsDirectory.appending(path: "resumo.txt"),     // o arquivo
                         atomically: true, encoding: .utf8)
        return texto
    }
}
```

Depois, três partes. Cada uma muda por um motivo e se testa sozinha:

```swift main.swift
import Foundation

struct Rega { let mililitros: Int }

struct ConsumoDoMes: Equatable {                         // muda se a regra mudar
    let litros: Double
    init(_ regas: [Rega]) { litros = Double(regas.reduce(0) { $0 + $1.mililitros }) / 1000 }
}

struct TextoDoConsumo {                                  // muda se o texto mudar
    let idioma: Locale
    func callAsFunction(_ consumo: ConsumoDoMes) -> String {
        let numero = consumo.litros.formatted(.number.precision(.fractionLength(1)).locale(idioma))
        return "Você usou \(numero) litros"
    }
}

let consumo = ConsumoDoMes([Rega(mililitros: 300), Rega(mililitros: 900), Rega(mililitros: 1200)])
print(TextoDoConsumo(idioma: Locale(identifier: "pt_BR"))(consumo))
```

```text
Você usou 2,4 litros
```

A gravação ficou num terceiro tipo, na camada de dados. E note um defeito que apareceu ao separar: o texto antigo usava ponto no lugar da vírgula, “2.4 litros”.

## O: aberto para crescer, fechado para remendo

*Open/closed*. A pergunta: **um caso novo obriga a mexer nos antigos?**

A Minha Horta calcula quanta água dar. Começou com um `switch` de tipos de planta, e cada tipo novo mexia na mesma função. Com um protocolo, o caso novo é um **arquivo novo**:

```swift main.swift
protocol AjusteDeAgua {
    func aplicar(_ mililitros: Double, em dia: Dia) -> Double
}
struct Dia { let temperatura: Double; let choveu: Bool }

struct Calor: AjusteDeAgua {
    func aplicar(_ ml: Double, em dia: Dia) -> Double { dia.temperatura > 30 ? ml * 1.3 : ml }
}
struct Chuva: AjusteDeAgua {
    func aplicar(_ ml: Double, em dia: Dia) -> Double { dia.choveu ? 0 : ml }
}
// Chegou depois, sem tocar em nada acima:
struct VasoPequeno: AjusteDeAgua {
    func aplicar(_ ml: Double, em dia: Dia) -> Double { min(ml, 300) }
}

func agua(base: Double, dia: Dia, ajustes: [any AjusteDeAgua]) -> Int {
    Int(ajustes.reduce(base) { $1.aplicar($0, em: dia) }.rounded())
}

let quente = Dia(temperatura: 34, choveu: false)
print(agua(base: 400, dia: quente, ajustes: [Calor(), Chuva()]))
print(agua(base: 400, dia: quente, ajustes: [Calor(), Chuva(), VasoPequeno()]))
print(agua(base: 400, dia: Dia(temperatura: 34, choveu: true), ajustes: [Calor(), Chuva()]))
```

```text
520
300
0
```

Isso não condena o `switch`. Quando os casos são **poucos e fechados**, como os estados de uma tela, um `enum` é melhor: o compilador avisa cada lugar que esqueceu o caso novo.

| Os casos | Use |
| --- | --- |
| Fechados, você controla todos | `enum` com `switch` |
| Crescem, ou vêm de outra equipe | Protocolo |

## L: cumprir a promessa inteira

*Liskov substitution*, do nome de Barbara Liskov. A pergunta: **posso trocar uma peça pela outra sem ninguém levar susto?** O compilador confere a assinatura. Ele não confere a promessa.

```swift main.swift
protocol Vasos: AnyObject {
    /// Depois de guardar, o nome aparece em `todos`.
    func guardar(_ nome: String)
    var todos: [String] { get }
}

final class VasosNaMemoria: Vasos {
    private(set) var todos: [String] = []
    func guardar(_ nome: String) { todos.append(nome) }
}

final class VasosSoDeLeitura: Vasos {
    let todos = ["Hortelã"]
    func guardar(_ nome: String) { }         // compila, e quebra a promessa
}

func cumpreAPromessa(_ vasos: any Vasos) -> Bool {
    vasos.guardar("Tomate")
    return vasos.todos.contains("Tomate")
}
print("na memória:", cumpreAPromessa(VasosNaMemoria()))
print("só de leitura:", cumpreAPromessa(VasosSoDeLeitura()))
```

```text
na memória: true
só de leitura: false
```

A saída não é um `fatalError` no método que sobrou. É reconhecer que quem só lê precisa de um protocolo **só de leitura**, e isso é a próxima letra. Escrever a promessa como um teste, como fizemos com `cumpreAPromessa`, é o jeito de cobrá-la de todo mundo.

## I: só o que cada um usa

*Interface segregation*. A pergunta: **quem recebe isto usa tudo?**

```swift main.swift
protocol LeitorDePlantas { func nomes() -> [String] }
protocol EscritorDePlantas { func guardar(_ nome: String) }
typealias RepositorioDePlantas = LeitorDePlantas & EscritorDePlantas

struct Widget {                       // só lê, e por isso só pede leitura
    let plantas: any LeitorDePlantas
    func texto() -> String { "\(plantas.nomes().count) plantas" }
}

struct ListaFixa: LeitorDePlantas { func nomes() -> [String] { ["Hortelã", "Tomate"] } }
print(Widget(plantas: ListaFixa()).texto())
```

```text
2 plantas
```

Repare no teste do `Widget`: a peça de mentira tem **uma linha**. Se o protocolo tivesse nove métodos, seriam oito a mais escritos à toa. O `&` junta dois protocolos quando alguém precisa mesmo dos dois.

## D: a regra não cita o detalhe

*Dependency inversion*. A pergunta: **para testar a regra, preciso ligar o quê?** Se a resposta é “o banco” ou “a rede”, a regra está citando o detalhe. Ela tem [um artigo só dela](/conceitos/a-regra-da-dependencia-em-swift).

## As cinco perguntas na revisão

| Letra | O sintoma | O primeiro passo |
| --- | --- | --- |
| **S** | O arquivo aparece em todo pull request | Separar a regra do texto e do arquivo |
| **O** | Caso novo mexe em cinco `switch` | Um protocolo, ou um `enum` num lugar só |
| **L** | `if objeto is TipoTal` no meio do código | Dividir o protocolo, testar a promessa |
| **I** | Dublê de teste com métodos vazios | Protocolo menor |
| **D** | Teste precisa de rede | Protocolo na fronteira |

> [!sim] Use quando doer
>
> O conselho responde a uma dor. Sem a dor, ele vira cerimônia: três protocolos para somar dois números. Espere o **segundo** caso aparecer antes de abrir espaço para o décimo.

> [!nao] Herança não é o caminho em Swift
>
> Muitos exemplos de SOLID vêm de linguagens com classes. Aqui, protocolos e `struct` fazem quase tudo, com [composição no lugar de herança](/conceitos/composicao-no-lugar-de-heranca-em-swift).

> [!atencao] Uma letra puxa a outra
>
> Dividir o protocolo (I) quase sempre conserta a promessa quebrada (L). Inverter a dependência (D) quase sempre separa um assunto (S). Comece pela dor mais forte, e as outras diminuem.
