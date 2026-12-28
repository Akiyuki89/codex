> [!definicao]
>
> Um **gesto** é um movimento do dedo que o SwiftUI reconhece: **tocar, segurar, arrastar, abrir com dois dedos, girar**. Cada um conta duas coisas: **o que está acontecendo** agora e **como terminou**.

> [!analogia] Puxar a cortina
>
> Você pega a cortina e puxa. Ela **vem junto com a mão**, no mesmo instante. Se puxou só um pouquinho e soltou, ela **volta** para onde estava. Se passou da metade, vai até o fim. E, se deu um puxão **rápido**, ela também vai, mesmo tendo andado pouco. A mão largou, e a cortina decidiu pelo jeito como foi puxada.

```animacao
puxar-a-cortina-sw
```

## Arrastar e soltar

```swift CartaoArrastavel.swift
import SwiftUI

struct CartaoArrastavel: View {
    @GestureState private var puxado = CGSize.zero
    let aoDispensar: () -> Void

    var body: some View {
        CartaoDaDica()
            .offset(x: puxado.width)
            .animation(puxado == .zero ? .snappy : nil, value: puxado)
            .gesture(
                DragGesture()
                    .updating($puxado) { valor, puxado, _ in
                        puxado = valor.translation
                    }
                    .onEnded { valor in
                        if deveDispensar(andou: valor.translation.width,
                                         chegaria: valor.predictedEndTranslation.width) {
                            aoDispensar()
                        }
                    }
            )
    }
}
```

- **`updating`** roda a cada movimento. `translation` diz quanto o dedo andou desde o começo.
- **`onEnded`** roda uma vez, quando o dedo sai.
- **`@GestureState`** é um estado que **volta sozinho** ao valor inicial no fim do gesto. É a cortina voltando.
- A **animação** só vale na volta, quando `puxado` é zero. Enquanto o dedo está na tela, o cartão anda **colado** a ele, sem atraso.

## Decidir ao soltar

Olhar só a distância deixa o gesto pesado: um movimento curto e rápido seria ignorado. `predictedEndTranslation` responde “onde o dedo **chegaria** se seguisse nesse embalo”. A decisão é uma função comum:

```swift main.swift
func deveDispensar(andou: Double, chegaria: Double, metade: Double = 150) -> Bool {
    abs(andou) > metade || (abs(chegaria) > metade * 2 && andou * chegaria > 0)
}

let casos = [("puxou pouco, devagar", 40.0, 60.0),
             ("passou da metade", 180, 190),
             ("puxão rápido", 60, 420),
             ("foi e voltou", 50, -400)]
for (nome, andou, chegaria) in casos {
    print(nome, "->", deveDispensar(andou: andou, chegaria: chegaria) ? "dispensa" : "volta")
}
```

```text
puxou pouco, devagar -> volta
passou da metade -> dispensa
puxão rápido -> dispensa
foi e voltou -> volta
```

O último caso é o que se esquece. A pessoa puxou, **se arrependeu** e jogou o dedo de volta. O sinal trocado conta isso.

## State ou GestureState

| | `@GestureState` | `@State` |
| --- | --- | --- |
| No fim do gesto | Volta ao começo | Fica onde parou |
| Se o sistema **interrompe** o gesto | Volta também | Fica preso no meio |
| Serve para | O movimento de agora | A posição final |

A segunda linha é importante. Uma ligação chega, e o gesto acaba **sem** `onEnded`. Com `@State`, o cartão ficaria torto na tela.

Para algo que a pessoa **move e larga**, use os dois: a posição guardada em `@State`, mais o deslocamento do momento em `@GestureState`.

## Os outros gestos

| Gesto | Para | Entrega |
| --- | --- | --- |
| `TapGesture(count: 2)` | Toque duplo | Só o fim |
| `LongPressGesture(minimumDuration: 0.5)` | Segurar | Se está segurando |
| `MagnifyGesture` | Abrir com dois dedos, iOS 17 | A escala, a partir de 1 |
| `RotateGesture` | Girar com dois dedos, iOS 17 | O ângulo |

`MagnificationGesture` é o nome antigo e está obsoleto.

## Dois gestos na mesma peça

```swift Zoom.swift
FotoDaPlanta()
    .scaleEffect(escala)
    .gesture(
        MagnifyGesture()
            .onChanged { escala = $0.magnification }
            .onEnded { _ in withAnimation { escala = 1 } }
    )
    .simultaneousGesture(
        TapGesture(count: 2).onEnded { curtir() }
    )
```

- `.gesture` perde para os gestos das views de **dentro**.
- `.highPriorityGesture` ganha delas.
- `.simultaneousGesture` deixa os dois acontecerem.

Para dizer “primeiro segure, depois arraste”, há `LongPressGesture().sequenced(before: DragGesture())`.

## A área que aceita o toque

Em uma linha com texto, espaço vazio e ícone, tocar no **vazio** pode não fazer nada. O vazio não tem desenho. `.contentShape(.rect)` diz que a caixa inteira vale:

```swift Linha.swift
HStack {
    Text(planta.nome)
    Spacer()
    Image(systemName: "chevron.right")
}
.contentShape(.rect)
.onTapGesture { abrir(planta) }
```

Neste caso exato, um `Button` seria melhor ainda. Ele já vem com destaque ao tocar e aparece como botão para o leitor de tela.

> [!sim] Ofereça o mesmo por outro caminho
>
> Quem usa o leitor de tela, um teclado ou um controle especial não arrasta. `.accessibilityAction(named: "Dispensar") { aoDispensar() }` põe a ação à disposição. Um botão visível ajuda a todos.

> [!nao] Não roube um gesto do sistema
>
> Deslizar da borda esquerda volta de tela, e de baixo para cima sai do aplicativo. Um gesto seu nessas bordas confunde, e a pessoa acha que o iPhone travou.

> [!atencao] Arrastar dentro de uma rolagem
>
> Um `DragGesture` em uma linha da lista disputa com a rolagem. `DragGesture(minimumDistance: 20)` espera o dedo andar antes de valer. Para botões ao arrastar uma linha, use [`swipeActions`](/conceitos/list-e-form-em-swift), que já resolveu essa briga.
