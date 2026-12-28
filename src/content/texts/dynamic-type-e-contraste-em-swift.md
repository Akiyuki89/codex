> [!definicao]
>
> ***Dynamic Type*** é o ajuste do iPhone em que a pessoa escolhe o **tamanho da letra** para todos os aplicativos. O texto comum vai de 14 a **53 pontos**. **Contraste** é a diferença de luz entre a letra e o fundo, medida por um número. Os dois decidem se a sua tela **se deixa ler**.

> [!analogia] A calça com elástico na cintura
>
> A calça de tamanho único serve em quem fez o molde. Existe outra, com elástico: a mesma peça **acompanha** quem veste, e continua sendo aquela calça. Repare que o elástico não estraga o desenho para quem usa o tamanho médio. Ninguém nem percebe que ele está lá, até precisar.

```animacao
cintura-de-elastico-sw
```

## Os tamanhos

São doze degraus: sete comuns e cinco de acessibilidade, chamados AX1 a AX5.

| Estilo | Menor | **Padrão** | Maior comum | AX5 |
| --- | --- | --- | --- | --- |
| `.largeTitle` | 31 | **34** | 40 | 60 |
| `.body` | 14 | **17** | 23 | 53 |
| `.footnote` | 12 | **13** | 19 | 44 |
| `.caption2` | 11 | **11** | 17 | 40 |

O título não cresce na mesma proporção, porque já era grande. O texto miúdo quase **quadruplica**, porque era o que mais precisava.

## Obedecer é a parte curta

```swift Fontes.swift
import SwiftUI

struct Fontes: View {
    var body: some View {
        VStack(alignment: .leading) {
            Text("Manjericão").font(.title2)                                   // acompanha
            Text("Regar hoje").font(.body)                                     // acompanha
            Text("Varanda").font(.custom("Lora", size: 15, relativeTo: .subheadline))  // acompanha
            Text("12 folhas").font(.system(size: 15))                          // parada em 15, para sempre
        }
    }
}
```

A terceira linha é para quem usa uma fonte própria. O **`relativeTo`** diz qual estilo ela deve imitar ao crescer.

## A tela é a parte comprida

Letra de 53 pontos não cabe ao lado de uma foto e de um botão. O conserto não é encolher a letra. É **mudar o arranjo**:

```swift Linha.swift
import SwiftUI

struct Linha: View {
    @Environment(\.dynamicTypeSize) private var tamanho
    @ScaledMetric(relativeTo: .body) private var lado = 44
    let planta: Planta

    var body: some View {
        let arranjo = tamanho.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading))
            : AnyLayout(HStackLayout(alignment: .center))

        arranjo {
            Image(systemName: "leaf.fill")
                .resizable().scaledToFit()
                .frame(width: lado, height: lado)
            VStack(alignment: .leading) {
                Text(planta.nome).font(.headline)
                Text(planta.situacaoFalada).font(.subheadline)
            }
        }
    }
}
```

- **`isAccessibilitySize`** é verdadeiro nos cinco degraus grandes. Ali, a linha deitada vira coluna.
- **`AnyLayout`** troca o arranjo **sem** trocar as views de identidade. O estado delas continua.
- **`@ScaledMetric`** faz um número crescer junto com a letra. O ícone de 44 acompanha o texto.

Quando você só quer “o maior que couber”, o **`ViewThatFits`** testa as opções em ordem e fica com a primeira que cabe.

Três hábitos evitam a maioria dos cortes: não fixe **altura** em nada que tenha texto, não use `lineLimit(1)` sem pensar, e ponha a tela dentro de uma rolagem.

## Contraste é uma conta

A norma mais usada, a **WCAG**, mede a luz de cada cor e devolve um número de 1 (iguais) a 21 (preto no branco).

| Texto | Mínimo |
| --- | --- |
| Comum, até 17 pontos | **4,5** para 1 |
| De 18 pontos para cima, ou em negrito | **3** para 1 |

Dá para conferir as cores do aplicativo num teste:

```swift Contraste.swift
import Foundation

struct Cor {
    let r, g, b: Double
    init(_ hex: UInt32) {
        (r, g, b) = (Double(hex >> 16 & 255) / 255, Double(hex >> 8 & 255) / 255, Double(hex & 255) / 255)
    }
    /// Quanto de luz a cor emite, do jeito que o olho percebe: o verde pesa mais, o azul quase nada.
    var luz: Double {
        func linear(_ c: Double) -> Double { c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4) }
        return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
    }
}

func contraste(_ a: Cor, _ b: Cor) -> Double {
    (max(a.luz, b.luz) + 0.05) / (min(a.luz, b.luz) + 0.05)
}
```

```swift main.swift
let branco: UInt32 = 0xFFFFFF, noite: UInt32 = 0x1C1C1E
let pares: [(nome: String, letra: UInt32, fundo: UInt32, grande: Bool)] = [
    ("cinza claro no branco", 0x9E9E9E, branco, false),
    ("cinza escuro no branco", 0x595959, branco, false),
    ("verde da marca no branco", 0x4CAF50, branco, false),
    ("verde da marca, em título", 0x4CAF50, branco, true),
    ("verde da marca no escuro", 0x4CAF50, noite, false),
    ("verde fundo no branco", 0x2E7D32, branco, false),
]
for par in pares {
    let valor = contraste(Cor(par.letra), Cor(par.fundo))
    let passa = valor >= (par.grande ? 3 : 4.5)
    print(String(format: "%.1f", valor), passa ? "passa " : "FALHA ", par.nome)
}
```

```text
2.7 FALHA  cinza claro no branco
7.0 passa  cinza escuro no branco
2.8 FALHA  verde da marca no branco
2.8 FALHA  verde da marca, em título
6.1 passa  verde da marca no escuro
5.1 passa  verde fundo no branco
```

O verde da marca falha no fundo branco, **até** em título. No fundo escuro, passa com folga. Não é preciso trocar a marca: no tema claro, use o verde fundo no que se **lê**, e o da marca no que só enfeita.

## Quem pede mais contraste

Nos Ajustes há **Aumentar Contraste**. As cores do sistema, como `.primary` e `.secondary`, já respondem. As suas também podem: no catálogo de cores, marque **High Contrast** e dê uma segunda versão. O SwiftUI escolhe sozinho.

No material translúcido do [Liquid Glass](/conceitos/liquid-glass-e-o-visual-do-sistema-em-swift), o fundo muda enquanto a pessoa rola. Confira o texto sobre a foto mais clara e sobre a mais escura.

## Cor não basta

Bolinha verde, bolinha vermelha. Para muita gente, são **duas bolinhas iguais**. Acrescente uma forma:

```swift Situacao.swift
import SwiftUI

struct Situacao: View {
    let atrasada: Bool
    var body: some View {
        Label(atrasada ? "Atrasada" : "Em dia", systemImage: atrasada ? "exclamationmark.triangle.fill" : "checkmark.circle.fill")
            .foregroundStyle(atrasada ? .red : .green)
    }
}
```

Fica melhor para todos. Uma palavra se lê mais rápido do que se decifra uma cor.

> [!sim] Olhe a tela no maior tamanho antes de dar por pronta
>
> No Xcode, o botão de variantes do [preview](/conceitos/previews-em-swift) mostra todos os tamanhos de uma vez. Trinta segundos, e o corte aparece.

> [!nao] Não trave o tamanho para proteger o desenho
>
> `.dynamicTypeSize(...DynamicTypeSize.large)` faz o layout parar de quebrar, e tira da pessoa a letra de que ela precisa. Use só em peças pequenas, com o conteúdo repetido em outro lugar.

> [!atencao] O alvo do dedo também conta
>
> A Apple indica botões de **44 por 44** pontos. O desenho pode ser menor, se a área de toque for desse tamanho: `.frame(minWidth: 44, minHeight: 44).contentShape(.rect)`.
