> [!definicao]
>
> O modelo **SwiftUI** do Instruments grava **cada atualização de view**: qual `body` rodou, quanto tempo levou e **o que** o fez rodar. O `body` é a propriedade que descreve a tela, e o SwiftUI a consulta sempre que algo que ela leu muda.

> [!analogia] Dominós e quem deu o empurrão
>
> As peças caíram, e a última derrubou o copo. Olhar para o copo não ajuda. Você vê o vídeo **de trás para frente**: o copo foi a peça 40, que foi a 39… até chegar ao dedo que empurrou a primeira. O conserto está no dedo. E às vezes há outro defeito: a peça 12 é tão **pesada** que cai em câmera lenta e atrasa todas.

```animacao
dominos-e-o-empurrao-sw
```

## Gravar

Em Product > Profile, escolha o modelo **SwiftUI**. Ele traz o Time Profiler junto, o que vai ser útil. Na trilha SwiftUI há quatro faixas:

| Faixa | O que mostra |
| --- | --- |
| *Update Groups* | Quando o SwiftUI esteve trabalhando |
| *Long View Body Updates* | `body` demorado: **laranja** acima de 0,5 ms, **vermelho** acima de 1 ms |
| *Long Platform View Updates* | Views do UIKit hospedadas no SwiftUI |
| *Other Long Updates* | Medidas de texto, de geometria e outros |

Meio milissegundo parece pouco. Mas uma tela mostra muitas views, e todas dividem o [mesmo quadro](/conceitos/os-8-milissegundos-de-cada-quadro-em-swift): dez linhas de 0,8 ms já estouram os 5 ms.

## Defeito 1: o body demorado

A linha da lista de regas, na primeira versão:

```swift LinhaDaRega.swift
import SwiftUI

struct LinhaDaRega: View {
    let rega: Rega

    var body: some View {
        let formato = DateFormatter()
        formato.locale = Locale(identifier: "pt_BR")
        formato.dateFormat = "EEEE, d 'de' MMMM"
        return LabeledContent(formato.string(from: rega.quando), value: "\(rega.ml) ml")
    }
}
```

Ela aparece em laranja. Selecione o trecho, passe para a trilha do Time Profiler e lá está a criação do `DateFormatter`, um objeto que carrega calendário, idioma e regras. Quanto custa criar um por linha? Dá para medir fora da tela:

```swift main.swift
import Foundation

let dias = (0..<500).map { Date(timeIntervalSince1970: 1_790_000_000 + Double($0) * 86_400) }

func criar() -> DateFormatter {
    let formato = DateFormatter()
    formato.locale = Locale(identifier: "pt_BR")
    formato.dateFormat = "EEEE, d 'de' MMMM"
    return formato
}

func microssegundosPorLinha(_ montar: () -> [String]) -> String {
    let relogio = ContinuousClock()
    let tempos = (0..<9).map { _ in relogio.measure { precondition(montar().count == 500) } }.sorted()
    return (tempos[4] / .microseconds(500)).formatted(.number.precision(.fractionLength(1))) + " µs"
}

print("um formatador por linha:", microssegundosPorLinha { dias.map { criar().string(from: $0) } })
let unico = criar()
print("um formatador para todas:", microssegundosPorLinha { dias.map { unico.string(from: $0) } })
print(unico.string(from: dias[0]))
```

```text
um formatador por linha: 29.5 µs
um formatador para todas: 0.6 µs
segunda-feira, 21 de setembro
```

É Swift no Linux (x86_64), e não um iPhone: guarde a proporção, e não os números. O conserto é **chegar pronto** ao `body`. Quem prepara é o [view model](/conceitos/mvvm-com-swiftui), uma vez, quando os dados chegam:

```swift LinhaDaRega.swift
struct RegaNaTela: Identifiable, Equatable {
    let id: UUID
    let dia: String          // "segunda-feira, 28 de dezembro"
    let quantidade: String   // "250 ml"
}

struct LinhaDaRega: View {
    let rega: RegaNaTela

    var body: some View {
        LabeledContent(rega.dia, value: rega.quantidade)
    }
}
```

| Não ponha no `body` | Ponha em |
| --- | --- |
| Criar formatador, ordenar, filtrar listas grandes | View model, quando os dados mudam |
| Ler arquivo, abrir foto | `.task`, fora da thread principal |
| Conta longa no `init` da view | O mesmo: o `init` também roda muitas vezes |

## Defeito 2: o body repetido

Aqui nenhuma faixa fica vermelha. Cada `body` leva um instante, mas são **milhares**. Na tabela *Summary: All Updates*, a coluna de contagem entrega: tocar em uma planta atualizou as 60 linhas.

Passe o mouse sobre a atualização, clique na seta e escolha **Show Causes**. Surge o gráfico de causa e efeito. **Azul** é código seu, cinza é do sistema, e as setas dizem quem provocou quem:

**O gráfico, lido da causa para o efeito**

```fluxo
O toque no coração
A propriedade favoritas mudou
60 vezes LinhaDaPlanta.body, porque cada linha lê a lista inteira
```

A causa está na segunda caixa. Cada linha lia a coleção toda para descobrir se **ela** era favorita. O conserto dessa família de defeitos está em [views redesenhadas à toa](/conceitos/views-redesenhadas-a-toa-em-swift).

## Sem abrir o Instruments

Para uma dúvida rápida, o SwiftUI escreve no console do Xcode o que mudou:

```swift LinhaDaPlanta.swift
var body: some View {
    let _ = Self._printChanges()
    Text(planta.nome)
}
```

O traço baixo no começo do nome é um recado: serve para **investigar**, e não para ficar no código publicado.

> [!sim] Comece pelo número de vezes
>
> Um `body` de 0,1 ms chamado 3 mil vezes custa mais que um de 5 ms chamado uma. Ordene a tabela pela contagem **e** pela duração, e olhe as duas pontas.

> [!nao] Atualizar não é erro
>
> O `body` existe para ser chamado. Só há defeito quando ele roda sem que nada na tela tenha mudado, ou quando demora.

> [!atencao] Uma causa pode esconder outra
>
> O gráfico mostra uma propriedade por seta. Consertou a primeira? Grave de novo. É comum aparecer a segunda, que estava atrás.
