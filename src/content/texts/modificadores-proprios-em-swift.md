> [!definicao]
>
> Um **modificador próprio** é um conjunto de [modificadores](/conceitos/modificadores-em-swift) com um **nome seu**. Ele é um tipo que segue o protocolo **`ViewModifier`**, com um método que recebe o conteúdo e devolve o conteúdo arrumado.

> [!analogia] O uniforme do time
>
> Camisa azul, calção branco, meião azul, número nas costas. Ninguém explica isso a cada jogador, a cada jogo. Diz-se “**ponha o uniforme**”, e todos saem iguais. Se o time muda a cor, muda-se **o uniforme**, e no domingo os onze já aparecem com a nova. O jogador, por baixo, continua o mesmo.

```animacao
uniforme-do-time-sw
```

## Dar nome ao que se repete

Três telas têm o mesmo cartão. Em vez de copiar, nomeie:

```swift Cartao.swift
struct Cartao: ViewModifier {
    var destaque = false

    func body(content: Content) -> some View {
        content
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(.background.secondary, in: .rect(cornerRadius: 16))
            .overlay {
                if destaque {
                    RoundedRectangle(cornerRadius: 16).stroke(.green, lineWidth: 2)
                }
            }
    }
}

extension View {
    func cartao(destaque: Bool = false) -> some View {
        modifier(Cartao(destaque: destaque))
    }
}
```

O uso fica com cara de coisa pronta:

```swift Uso.swift
Text("Regar a salsa").cartao(destaque: true)
ResumoDaSemana().cartao()
```

`content` é a view que recebeu o modificador. Ela chega **fechada**: você a embrulha, mas não mexe por dentro.

## Quando ele guarda estado

A diferença entre um `ViewModifier` e uma simples função é esta: ele pode ter **`@State`** e ouvir eventos.

```swift AparecerSuave.swift
struct AparecerSuave: ViewModifier {
    @State private var visivel = false

    func body(content: Content) -> some View {
        content
            .opacity(visivel ? 1 : 0)
            .offset(y: visivel ? 0 : 12)
            .onAppear {
                withAnimation(.easeOut(duration: 0.3)) { visivel = true }
            }
    }
}
```

Cada view que o usa ganha o **seu próprio** `visivel`.

## Qual ferramenta

| Você quer | Use |
| --- | --- |
| Juntar ajustes, sem estado | Uma `extension View` direta |
| Juntar ajustes, com estado ou eventos | `ViewModifier` |
| Mudar a cara dos botões | `ButtonStyle` |
| Uma peça com conteúdo próprio | Uma struct `View` comum |

## Botões: use o estilo certo

Um `ViewModifier` em volta de um botão não sabe se ele está **sendo apertado**. O `ButtonStyle` sabe:

```swift BotaoDaHorta.swift
struct BotaoDaHorta: ButtonStyle {
    @Environment(\.isEnabled) private var ligado

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .padding(.horizontal, 20)
            .frame(minHeight: 44)
            .background(ligado ? .green : .gray, in: .capsule)
            .foregroundStyle(.white)
            .opacity(configuration.isPressed ? 0.7 : 1)
    }
}

extension ButtonStyle where Self == BotaoDaHorta {
    static var horta: BotaoDaHorta { BotaoDaHorta() }
}
```

Agora `Button("Regar") { }.buttonStyle(.horta)` funciona. O toque, o teclado e o leitor de tela continuam por conta do sistema. A [extension com condição](/conceitos/extensoes-com-condicoes-em-swift) é o que permite escrever `.horta`, com o ponto.

O mesmo vale para `ToggleStyle`, `LabelStyle`, `ProgressViewStyle` e outros.

> [!sim] Aplique o estilo no alto
>
> `.buttonStyle(.horta)` em uma pilha ou na tela inteira vale para **todos** os botões ali dentro. Um lugar para mudar, em vez de vinte.

> [!nao] Não crie um modificador com dez opções
>
> `.cartao(destaque:sombra:canto:borda:fundo:)` virou outra linguagem. Se cada tela usa uma combinação, elas não são o mesmo uniforme. Faça dois, com nomes diferentes.

> [!atencao] O modificador com if
>
> Circula na internet uma extensão `.if(condicao) { … }`. Ela parece elegante e troca a **identidade** da view a cada mudança: a animação pula, e o estado de dentro se perde. Prefira trocar o valor, como em `.opacity(x ? 1 : 0)`. O motivo está em [Identidade das views](/conceitos/identidade-das-views-em-swift).
