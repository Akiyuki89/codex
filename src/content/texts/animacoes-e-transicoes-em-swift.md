> [!definicao]
>
> Uma **animação** é a passagem gradual de um estado a outro. No SwiftUI, você não desenha o meio do caminho. Muda um valor, diz “com animação”, e o sistema calcula os quadros. Uma **transição** é o caso especial de uma view que **entra ou sai** da tela.

> [!analogia] O livrinho de folhear
>
> No canto do caderno, você desenha um boneco em cada página. Ao passar o polegar, ele **corre**. São desenhos **parados**, cada um um pouco diferente do anterior. Agora imagine que você desenha só **o primeiro e o último**, e um ajudante preenche as sessenta páginas do meio. O seu trabalho é dizer onde começa e onde termina.

```animacao
livrinho-de-folhear-sw
```

## O primeiro movimento

```swift CartaoQueAbre.swift
import SwiftUI

struct CartaoQueAbre: View {
    @State private var aberto = false

    var body: some View {
        VStack {
            Button("Cuidados") {
                withAnimation(.snappy) { aberto.toggle() }
            }
            Image(systemName: "chevron.down")
                .rotationEffect(.degrees(aberto ? 180 : 0))

            if aberto {
                Text("Regar a cada 2 dias, no fim da tarde.")
                    .transition(.move(edge: .top).combined(with: .opacity))
            }
        }
    }
}
```

Uma linha do estado mudou, e duas coisas se moveram:

- A **seta** já existia e mudou de ângulo: é uma **animação**.
- O **texto** não existia e passou a existir: é uma **transição**. Ele desce e ganha opacidade ao entrar, e faz o contrário ao sair.

Sem `withAnimation`, as duas mudanças acontecem de uma vez, sem quadros no meio.

## As páginas do meio

O que o ajudante faz é uma conta: em cada instante, **quanto** do caminho já foi andado. A curva decide o ritmo. Este modelo usa a física comum de uma mola:

```swift main.swift
import Foundation

func linear(_ t: Double) -> Double { min(t / 0.4, 1) }

func mola(_ t: Double, duracao: Double = 0.4, quique: Double) -> Double {
    let w = 2 * Double.pi / duracao, z = 1 - quique
    guard z < 1 else { return 1 - exp(-w * t) * (1 + w * t) }
    let wd = w * (1 - z * z).squareRoot()
    return 1 - exp(-z * w * t) * (cos(wd * t) + z * w / wd * sin(wd * t))
}

print("tempo   linear  mola  mola que quica")
for quadro in 0...6 {
    let t = Double(quadro) * 0.08
    let angulos = [linear(t), mola(t, quique: 0), mola(t, quique: 0.4)].map { Int(($0 * 180).rounded()) }
    print(String(format: "%.2f s  %4d°  %4d°  %4d°", t, angulos[0], angulos[1], angulos[2]))
}
```

```text
tempo   linear  mola  mola que quica
0.00 s     0°     0°     0°
0.08 s    36°    64°    81°
0.16 s    72°   129°   170°
0.24 s   108°   160°   197°
0.32 s   144°   173°   191°
0.40 s   180°   178°   182°
0.48 s   180°   179°   178°
```

A linear anda sempre no mesmo passo, como uma máquina. A mola arranca depressa e chega devagar. A que quica **passa** dos 180 graus e volta.

O SwiftUI já traz molas prontas:

| Animação | Sensação |
| --- | --- |
| `.smooth` | Sem quique |
| `.snappy` | Rápida, com um quique pequeno |
| `.bouncy` | Quique maior |
| `.easeInOut(duration: 0.3)` | Acelera e freia, em tempo certo |
| `.linear` | Constante. Boa para algo que gira sem parar |

## Duas formas de pedir

| Forma | Anima | Use quando |
| --- | --- | --- |
| `withAnimation(.snappy) { aberto = true }` | **Tudo** o que mudar por causa daquilo | Uma ação muda várias coisas |
| `.animation(.snappy, value: aberto)` | **Esta view**, quando `aberto` muda | Só um pedaço se move, venha a mudança de onde vier |

A forma antiga, `.animation(.default)` sem `value`, animava até o que você não queria. Use sempre a que tem `value`.

Desde o iOS 17, `withAnimation` aceita um bloco no fim, `completion:`, que roda quando a animação acaba.

## Números e textos

Um texto não “anda” de 9 para 10. Para trocar com graça, use a transição **de conteúdo**:

```swift Contador.swift
Text("\(regas)")
    .contentTransition(.numericText(value: Double(regas)))
    .animation(.snappy, value: regas)
```

Os algarismos rolam, como em um hodômetro. Ela só funciona **dentro** de uma animação.

## Quando a transição não aparece

1. **Faltou a animação.** `.transition` só diz **como** entrar. Quem liga o movimento é `withAnimation` ou `.animation(value:)`.
2. **O modificador está no lugar errado.** Ele vai na view que entra e sai, **dentro** do `if`.
3. **A animação está dentro do `if`.** Um `.animation` preso à view que some vai embora com ela. Ponha-o no recipiente, por fora.
4. **A view não saiu.** Se só o texto mudou, a view é a [mesma](/conceitos/identidade-das-views-em-swift), e não há transição.

Para entrar de um jeito e sair de outro: `.transition(.asymmetric(insertion: .scale, removal: .opacity))`.

## Quem prefere menos movimento

Algumas pessoas ficam enjoadas com telas que deslizam. Elas ligam **Reduzir Movimento** nos Ajustes. O seu código precisa respeitar:

```swift Reduzido.swift
@Environment(\.accessibilityReduceMotion) private var menosMovimento

Text("Rega registrada")
    .transition(menosMovimento ? .opacity : .move(edge: .bottom).combined(with: .opacity))
```

Troque deslocamento por uma mudança de opacidade. A informação continua, e o balanço some. O assunto segue em [Reduzir movimento](/conceitos/reduzir-movimento-em-swift).

> [!sim] Anime a causa
>
> Um movimento bom responde “de onde isto veio?”. A folha sobe de baixo porque vai descer para lá. O item apagado encolhe no lugar dele. Se você não sabe dizer o que o movimento explica, tire.

> [!nao] Não faça ninguém esperar
>
> A Apple pede para não prender a pessoa até a animação acabar, e para evitar movimento em ações repetidas o dia todo. Um efeito de dois segundos em cada rega é lindo uma vez e insuportável na décima.

> [!atencao] Mais de uma mudança de uma vez
>
> `withAnimation` anima **tudo** o que mudou no bloco. Se a lista também foi atualizada ali dentro, as linhas se mexem junto. Deixe no bloco só o que deve se mover.
