> [!definicao]
>
> Um **teste de imagem** (*snapshot test*) desenha uma tela, transforma em imagem e compara com uma **referência**, a foto que alguém aprovou antes. Se os pontos não batem, ele reprova e mostra a diferença. Ele não sabe o que é bonito. Sabe que **mudou**.

> [!analogia] O papel vegetal
>
> Quem copia um desenho põe **papel vegetal** por cima do original e olha contra a luz. Onde os traços coincidem, há uma linha só. Onde fugiram, aparecem **duas**. Ninguém precisa discutir se a orelha parece maior: está ali. A referência é o original. O teste é a folha contra a luz.

```animacao
papel-vegetal-sw
```

## O que ele pega

Numa quinta-feira, alguém aumenta o espaço de um componente usado em onze telas. Em dez fica ótimo. Em uma, o botão “Regar agora” sai da tela quando a letra está grande. Os testes da regra passam: a regra não mudou. Quem revisa olha a tela que foi alterada, e não as outras dez.

O teste de imagem olha as onze.

## A biblioteca

O Xcode não traz isso pronto. A mais usada é a **swift-snapshot-testing**, da Point-Free, com código aberto. Acrescente-a ao [`Package.swift`](/conceitos/swift-package-manager) ou ao projeto, sempre no **alvo de testes**, e nunca no do aplicativo.

```swift CartaoImagemTests.swift
import SnapshotTesting
import SwiftUI
import Testing
@testable import MinhaHorta

@MainActor @Suite("Cartão da planta") struct CartaoImagemTests {
    let cartao = CartaoDaPlanta(nome: "Manjericão", dias: 2)

    @Test func normal() {
        assertSnapshot(of: cartao, as: .image(layout: .device(config: .iPhone13)))
    }
    @Test func temaEscuro() {
        assertSnapshot(of: cartao, as: .image(
            layout: .device(config: .iPhone13(.portrait)),
            traits: UITraitCollection(userInterfaceStyle: .dark)))
    }
    @Test func letraEnorme() {
        assertSnapshot(of: cartao.dynamicTypeSize(.accessibility3),
                       as: .image(perceptualPrecision: 0.98, layout: .fixed(width: 390, height: 600)))
    }
}
```

Três testes, três fotos do mesmo cartão. O `perceptualPrecision` dá uma folga por ponto: a documentação da biblioteca diz que 98% a 99% equivalem ao que o olho humano distingue. Assim uma sombra levemente diferente não reprova.

## A primeira rodada reprova

Isso assusta e é de propósito. A biblioteca também fotografa **texto**, e assim dá para ver o ciclo inteiro. O cartão, em versão de texto:

```swift Cartao.swift
struct Cartao {
    var planta: String
    var dias: Int
    var texto: String {
        """
        \(planta.uppercased())
        última rega: há \(dias) \(dias == 1 ? "dia" : "dias")
        [ Regar agora ]
        """
    }
}
```

```swift CartaoTests.swift
import Testing
import SnapshotTesting

@Test("um dia, no singular") func umDia() {
    assertSnapshot(of: Cartao(planta: "Hortelã", dias: 1).texto, as: .lines)
}
```

```text
✘ Test "um dia, no singular" recorded an issue at CartaoTests.swift:5:19: Issue recorded
↳ No reference was found on disk. Automatically recorded snapshot: …

  open "file://__Snapshots__/CartaoTests/umDia.1.txt"

  Re-run "umDia" to assert against the newly-recorded snapshot.
✘ Test "um dia, no singular" failed after 0.004 seconds with 1 issue.
✘ Test run with 1 test in 0 suites failed after 0.004 seconds with 1 issue.
```

Ela não achou referência, **gravou uma** e avisou. O arquivo fica em `__Snapshots__`, ao lado do teste. Abra, olhe, e só então guarde no Git: é aqui que você **aprova**. Da segunda rodada em diante, ela compara.

## O dia em que alguém mexe

Um colega simplifica o texto e esquece o singular:

```swift CartaoNovo.swift
struct Cartao {
    var planta: String
    var dias: Int
    var texto: String {
        """
        \(planta.uppercased())
        última rega: há \(dias) dias
        [ Regar agora ]
        """
    }
}
```

```swift CartaoTests.swift
import Testing
import SnapshotTesting

@Test("um dia, no singular") func umDia() {
    assertSnapshot(of: Cartao(planta: "Hortelã", dias: 1).texto, as: .lines)
}
```

```text
✘ Test "um dia, no singular" recorded an issue at CartaoTests.swift:5:19: Issue recorded
↳ Snapshot does not match reference.

  @−
  "file://__Snapshots__/CartaoTests/umDia.1.txt"
  @+
  "file:///tmp/CartaoTests/umDia.1.txt"

  To configure output for a custom diff tool, use 'withSnapshotTesting'. For example:

      withSnapshotTesting(diffTool: .ksdiff) {
        // ...
      }

  @@ −1,3 +1,3 @@
   HORTELÃ
  −última rega: há 1 dia
  +última rega: há 1 dias
   [ Regar agora ]
✘ Test "um dia, no singular" failed after 0.002 seconds with 1 issue.
✘ Test run with 1 test in 0 suites failed after 0.003 seconds with 1 issue.
```

A linha com `−` é a referência; a com `+`, o que saiu agora. “Há 1 dias” está errado, e a revisão não tinha visto. Com imagem, o relatório do Xcode traz **três figuras**: a referência, a nova e a diferença.

Se a mudança era desejada, regrave e mande a foto nova junto com o código:

| Modo | O que faz | Onde usar |
| --- | --- | --- |
| `.missing` | Grava só o que falta. É o padrão | No seu computador |
| `.failed` | Regrava o que reprovou | Depois de uma mudança de propósito |
| `.all` | Regrava tudo | Troca de simulador ou de versão do iOS |
| `.never` | Não grava nada; se faltar, reprova | No servidor |

Use `@Suite(.snapshots(record: .failed))` para uma suíte, ou a variável de ambiente `SNAPSHOT_TESTING_RECORD` para a rodada inteira.

## Como se comparam duas imagens

Por dentro, a imagem é uma grade de pontos. Há duas folgas diferentes, e confundi-las custa caro. O modelo abaixo tem as duas:

```swift main.swift
struct Imagem {
    var largura: Int
    var pontos: [Int]          // 0 é preto, 255 é branco
}

/// `porPonto`: quanto cada ponto pode variar. `iguais`: que parte dos pontos precisa bater.
func confere(_ a: Imagem, _ b: Imagem, porPonto: Int, iguais: Double) -> (passou: Bool, diferentes: Int) {
    guard a.largura == b.largura, a.pontos.count == b.pontos.count else { return (false, -1) }
    let diferentes = zip(a.pontos, b.pontos).count { abs($0 - $1) > porPonto }
    return (1 - Double(diferentes) / Double(a.pontos.count) >= iguais, diferentes)
}

let referencia = Imagem(largura: 100, pontos: Array(repeating: 200, count: 10_000))

var sombra = referencia                       // tudo um tiquinho mais claro
for i in sombra.pontos.indices { sombra.pontos[i] += 2 }

var semIcone = referencia                     // sumiu um ícone de 8 por 8
for y in 10..<18 { for x in 10..<18 { semIcone.pontos[y * 100 + x] = 0 } }

for (nome, imagem) in [("sombra", sombra), ("sem ícone", semIcone)] {
    print(nome)
    print("  exata          ", confere(referencia, imagem, porPonto: 0, iguais: 1))
    print("  folga no ponto ", confere(referencia, imagem, porPonto: 5, iguais: 1))
    print("  folga na soma  ", confere(referencia, imagem, porPonto: 0, iguais: 0.99))
}
```

```text
sombra
  exata           (passou: false, diferentes: 10000)
  folga no ponto  (passou: true, diferentes: 0)
  folga na soma   (passou: false, diferentes: 10000)
sem ícone
  exata           (passou: false, diferentes: 64)
  folga no ponto  (passou: false, diferentes: 64)
  folga na soma   (passou: true, diferentes: 64)
```

A folga **por ponto** (`perceptualPrecision`) perdoou a sombra e pegou o ícone. A folga **na soma** (`precision`) fez o contrário: reprovou a sombra inofensiva e **aprovou o sumiço do ícone**, que ocupa menos de 1% da imagem. Quando a foto reclamar por bobagem, mexa na primeira.

## A foto tem de sair sempre igual

| O que faz variar | O que fazer |
| --- | --- |
| Outro simulador, outra versão do iOS | Combine um só, e use o mesmo no servidor |
| “Há 2 dias”, calculado de hoje | Receba a data de fora |
| Foto que vem da rede | [Dublê](/conceitos/dubles-com-protocolos-em-swift) com imagem do pacote |
| Animação | Fotografe o estado final |
| Idioma e região do computador | Fixe-os no [plano de testes](/conceitos/planos-de-teste-e-cobertura-em-swift) |

A própria biblioteca avisa: comparar em simulador diferente daquele que gravou dá diferença sem ninguém ter mudado nada.

## O que fotografar

- Os componentes que muitas telas usam: o cartão, a linha da lista, o botão.
- Cada um em poucas versões que **quebram calado**: [letra enorme](/conceitos/dynamic-type-e-contraste-em-swift), tema escuro, nome comprido, idioma da direita para a esquerda.
- Os estados difíceis de provocar: erro, lista sem nada, carregando.

Vinte fotos olhadas com cuidado valem mais do que trezentas aprovadas no escuro.

> [!sim] Aproveite as prévias
>
> Os mesmos dados de exemplo das [prévias](/conceitos/previews-em-swift) servem aos testes. O que dá para ver no Xcode dá para fotografar.

> [!sim] Anexe sem comparar
>
> Para só **guardar** uma imagem no relatório, sem referência, o Swift Testing tem `Attachment.record(imagem, named: "cartao")`.

> [!nao] Não regrave para o vermelho sumir
>
> Se todo mundo roda com `.all` quando reprova, a foto aprova qualquer coisa. Quem regrava olha a diferença e explica no pedido de revisão.

> [!atencao] A pasta engorda
>
> Cada regravação guarda uma imagem nova no histórico do Git, para sempre. Prefira componentes a telas inteiras e apague foto de tela que não existe mais.
