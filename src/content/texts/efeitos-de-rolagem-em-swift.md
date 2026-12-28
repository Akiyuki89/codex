> [!definicao]
>
> Um **efeito de rolagem** muda a **aparência** de uma peça conforme **onde ela está** na área visível: ela esmaece ao sair, cresce ao chegar ao centro, anda mais devagar que o resto. O tamanho e o lugar dela no layout **não mudam**.

> [!analogia] A paisagem na janela do carro
>
> Da janela, os postes passam **voando**. As casas vão mais devagar. A montanha, lá no fundo, quase **não sai do lugar**. Tudo anda por causa do mesmo carro, e cada coisa responde de um jeito. O cérebro lê essa diferença como **distância**. É o truque que os desenhos animados e as telas copiam.

```animacao
janela-do-carro-sw
```

## Entrar e sair com graça

```swift Dicas.swift
import SwiftUI

struct Dicas: View {
    let dicas: [Dica]

    var body: some View {
        ScrollView {
            LazyVStack(spacing: 16) {
                ForEach(dicas) { dica in
                    CartaoDaDica(dica: dica)
                        .scrollTransition { cartao, fase in
                            cartao
                                .opacity(fase.isIdentity ? 1 : 0.4)
                                .scaleEffect(fase.isIdentity ? 1 : 0.92)
                        }
                }
            }
        }
    }
}
```

**`scrollTransition`** (iOS 17) divide a vida da peça em três fases:

| Fase | A peça está | `fase.value` |
| --- | --- | --- |
| `.topLeading` | Saindo ou entrando pelo começo | -1 |
| `.identity` | À vista | 0 |
| `.bottomTrailing` | Saindo ou entrando pelo fim | 1 |

Você descreve cada fase, e o SwiftUI anima entre elas enquanto o dedo rola. Em `.identity`, a peça deve estar **normal**.

O `value` serve para efeitos com direção: `.offset(x: fase.value * 40)` faz a peça vir de um lado e sair pelo outro.

## Conforme a posição exata

Para o efeito acompanhar cada ponto rolado, use **`visualEffect`** (iOS 17). Ele entrega a peça e a **geometria** dela:

```swift FotoDoTopo.swift
Image("horta-na-varanda")
    .resizable()
    .scaledToFill()
    .visualEffect { foto, geometria in
        let y = geometria.frame(in: .scrollView).minY
        return foto
            .offset(y: y > 0 ? 0 : -y * 0.5)
            .blur(radius: min(max(-y / 40, 0), 8))
    }
```

A conta é o que dá a sensação de profundidade. Em números:

```swift main.swift
func efeito(minY: Double) -> (desloca: Double, some: Double, borrao: Double) {
    let desloca = minY > 0 ? 0 : -minY * 0.5
    return (desloca, minY + desloca, min(max(-minY / 40, 0), 8))
}

print("rolou   a foto subiu   borrão")
for rolado in [0.0, 100, 200, 400] {
    let e = efeito(minY: -rolado)
    print("\(Int(rolado))".padded(8) + "\(Int(-e.some))".padded(15) + "\(e.borrao)")
}

extension String {
    func padded(_ n: Int) -> String { self + String(repeating: " ", count: max(0, n - count)) }
}
```

```text
rolou   a foto subiu   borrão
0       0              0.0
100     50             2.5
200     100            5.0
400     200            8.0
```

A lista rolou 200 pontos, e a foto subiu só 100. É a montanha na janela. O borrão tem um **teto** de 8, para não crescer sem fim.

Dentro do `visualEffect` só cabem mudanças de **aparência**: escala, giro, deslocamento, borrão, cor, opacidade. `padding` e `frame` não existem ali. É de propósito: se o efeito mudasse o layout, o layout mudaria a posição, e a posição mudaria o efeito.

## Saber quanto rolou

Um botão “voltar ao topo” só interessa depois de descer um pouco. **`onScrollGeometryChange`** (iOS 18) observa a rolagem e avisa quando a **sua resposta** muda:

```swift VoltarAoTopo.swift
struct ListaComBotao: View {
    @State private var posicao = ScrollPosition()
    @State private var desceu = false

    var body: some View {
        ScrollView {
            ConteudoComprido()
        }
        .scrollPosition($posicao)
        .onScrollGeometryChange(for: Bool.self) { rolagem in
            rolagem.contentOffset.y > 600
        } action: { _, agora in
            withAnimation { desceu = agora }
        }
        .overlay(alignment: .bottomTrailing) {
            if desceu {
                Button("Voltar ao topo", systemImage: "arrow.up") {
                    withAnimation { posicao.scrollTo(edge: .top) }
                }
            }
        }
    }
}
```

O primeiro bloco devolve um **`Bool`**, e não a posição. A diferença é grande:

```swift main.swift
func avisos<R: Equatable>(_ transformar: (Int) -> R) -> Int {
    var ultimo = transformar(0), quantos = 0
    for y in stride(from: 1, through: 1200, by: 1) {
        let agora = transformar(y)
        if agora != ultimo { quantos += 1; ultimo = agora }
    }
    return quantos
}

print("guardando a posição:", avisos { $0 }, "mudanças de estado")
print("guardando sim ou não:", avisos { $0 > 600 })
```

```text
guardando a posição: 1200 mudanças de estado
guardando sim ou não: 1
```

Cada mudança de estado refaz a tela que o leu. Com a posição exata em um `@State`, a rolagem carrega esse peso o tempo todo.

## O que o sistema já faz

- O conteúdo que passa **por baixo das barras** já ganha uma transição suave na borda. Desde o iOS 26, `.scrollEdgeEffectStyle(.hard, for: .top)` troca o estilo.
- A barra de abas encolhe ao rolar com [`tabBarMinimizeBehavior`](/conceitos/tabview-em-swift).
- Os cartões que [param no lugar certo](/conceitos/grades-e-scrollview-em-swift) usam `scrollTargetBehavior`.

> [!sim] Comece pelo scrollTransition
>
> Ele resolve quase tudo com poucas linhas, e só fala em fases. Deixe o `visualEffect` para quando o efeito precisa seguir o dedo ponto a ponto.

> [!nao] Não use um GeometryReader por linha
>
> Era o caminho antes do iOS 17. Ele muda o layout da linha e refaz a view a cada movimento. O `visualEffect` lê a posição sem nada disso.

> [!atencao] Efeito é tempero
>
> Uma lista em que as linhas giram, encolhem e esmaecem é difícil de **ler**. Respeite também [Reduzir Movimento](/conceitos/reduzir-movimento-em-swift): o deslocamento em velocidades diferentes é dos efeitos que mais causam enjoo.
