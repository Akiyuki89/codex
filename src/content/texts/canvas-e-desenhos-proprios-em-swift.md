> [!definicao]
>
> Há dois jeitos de desenhar no SwiftUI. Um **`Shape`** é **uma forma**, como um arco ou uma folha, e funciona como uma view. O **`Canvas`** é uma **tela de pintura**: uma view só, onde você pinta quantas coisas quiser.

> [!analogia] O mural pintado no muro
>
> Um quadro na parede é um **objeto**: dá para tirar, girar, trocar de lugar. Um mural pintado direto no muro é **tinta**. Com mil flores, ele custa muito menos do que mil quadros pendurados. Só que ninguém tira uma flor do mural para levar à outra sala, e quem não enxerga não encontra ali mil objetos. Encontra **um muro**.

```animacao
mural-no-muro-sw
```

## Uma forma sua

O anel que mostra a umidade do vaso:

```swift Anel.swift
import SwiftUI

struct Anel: View {
    let umidade: Double

    var body: some View {
        Circle()
            .trim(from: 0, to: umidade)
            .stroke(.blue, style: StrokeStyle(lineWidth: 10, lineCap: .round))
            .rotationEffect(.degrees(-90))
            .animation(.smooth, value: umidade)
            .frame(width: 80, height: 80)
            .accessibilityLabel("Umidade")
            .accessibilityValue(umidade.formatted(.percent))
    }
}
```

`trim` deixa só um pedaço do traço. Como o círculo começa à **direita**, o giro de 90 graus negativos leva o início para o alto.

Para uma forma que não existe pronta, escreva um `Shape`. Ele tem um método só: dado um retângulo, devolva o **caminho**.

```swift Folha.swift
struct Folha: Shape {
    func path(in rect: CGRect) -> Path {
        var risco = Path()
        risco.move(to: CGPoint(x: rect.midX, y: rect.minY))
        risco.addQuadCurve(to: CGPoint(x: rect.midX, y: rect.maxY),
                           control: CGPoint(x: rect.maxX, y: rect.midY))
        risco.addQuadCurve(to: CGPoint(x: rect.midX, y: rect.minY),
                           control: CGPoint(x: rect.minX, y: rect.midY))
        return risco
    }
}
```

Leia como instruções ao lápis: **levante** e vá ao topo, **curve** até embaixo pela direita, **volte** pela esquerda. Escreva sempre em função do `rect`, e a folha cabe em qualquer tamanho: `Folha().fill(.green).frame(width: 40, height: 60)`.

## Dos números aos pontos

Um gráfico pequeno de alturas pede uma conta: levar cada medida para um ponto da tela. O cuidado é que **o `y` cresce para baixo**. Quanto maior a planta, **menor** o `y`:

```swift main.swift
func pontos(_ alturas: [Double], largura: Double, altura: Double) -> [(x: Int, y: Int)] {
    guard let maior = alturas.max(), let menor = alturas.min(), alturas.count > 1 else { return [] }
    let faixa = max(maior - menor, 1)
    let passo = largura / Double(alturas.count - 1)
    return alturas.enumerated().map { i, valor in
        let subiu = (valor - menor) / faixa
        return (Int(Double(i) * passo), Int(altura - subiu * altura))
    }
}

print(pontos([12, 14, 19, 22], largura: 300, altura: 100))
print("sem mudança:", pontos([12, 12], largura: 300, altura: 100))
print("uma medida só:", pontos([12], largura: 300, altura: 100))
```

```text
[(x: 0, y: 100), (x: 100, y: 80), (x: 200, y: 30), (x: 300, y: 0)]
sem mudança: [(x: 0, y: 100), (x: 300, y: 100)]
uma medida só: []
```

Os dois últimos casos são os que derrubam desenhos: altura igual em todos os dias dividiria por zero, e uma medida só não faz linha. Para gráficos com eixos e legendas, use o [Swift Charts](/conceitos/graficos-com-swift-charts), que cuida de tudo isso.

## Muitas coisas de uma vez: Canvas

Chuva sobre a horta. Duzentas gotas seriam duzentas views. No `Canvas`, é uma:

```swift Chuva.swift
struct Chuva: View {
    let gotas: [Gota]

    var body: some View {
        TimelineView(.animation) { linhaDoTempo in
            Canvas { contexto, tamanho in
                let agora = linhaDoTempo.date.timeIntervalSinceReferenceDate
                for gota in gotas {
                    let y = (gota.inicio + agora * gota.velocidade)
                        .truncatingRemainder(dividingBy: 1) * tamanho.height
                    let risco = CGRect(x: gota.x * tamanho.width, y: y, width: 2, height: 12)
                    contexto.fill(Path(roundedRect: risco, cornerRadius: 1),
                                  with: .color(.blue.opacity(0.4)))
                }
            }
        }
        .accessibilityHidden(true)
    }
}
```

- O bloco recebe o **contexto**, que é o pincel, e o **tamanho**.
- A ordem é a da tinta: o que é pintado depois cobre o anterior.
- **`TimelineView(.animation)`** pede um desenho novo a cada quadro.

O contexto também escreve texto, pinta imagens, corta, gira e aplica filtros.

## Shape ou Canvas

| | `Shape` | `Canvas` |
| --- | --- | --- |
| Quantas peças | Poucas | Centenas |
| Toque em uma peça | Sim | Não. Você calcula onde foi |
| Leitor de tela | Cada peça pode ter nome | Só o conjunto |
| [`withAnimation`](/conceitos/animacoes-e-transicoes-em-swift) | Funciona | Você calcula cada quadro |

Para um `Shape` seu ser animado, ele precisa dizer **quais números** podem mudar aos poucos. Com o Xcode 26 ou mais novo, basta a macro **`@Animatable`** antes da struct.

> [!sim] Descreva o desenho
>
> Um `Canvas` é invisível para o leitor de tela. Dê um `accessibilityLabel` com a mensagem, como “Altura: subiu de 12 para 22 centímetros”. Se é só enfeite, esconda com `accessibilityHidden(true)`.

> [!nao] Não desenhe o que já existe
>
> Botão, barra de progresso, estrela e seta estão prontos. O seu botão desenhado não terá destaque, foco nem tamanho de letra adaptável.

> [!atencao] O desenho roda muitas vezes
>
> Com `TimelineView(.animation)`, o bloco é chamado a cada quadro. Não ordene, não leia arquivo e não crie imagem ali. Prepare antes e só pinte. E pare a animação quando ninguém estiver vendo: ela gasta bateria.
