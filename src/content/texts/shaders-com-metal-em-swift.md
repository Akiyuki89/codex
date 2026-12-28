> [!definicao]
>
> Um **shader** é uma função que recebe a **posição de um ponto** da tela e devolve a **cor** dele. A placa de vídeo (GPU) chama essa função para **todos os pontos**, muitos ao mesmo tempo. **Metal** é o sistema da Apple para programar essa placa. Desde o iOS 17, dá para usar um shader direto em uma view do SwiftUI.

> [!analogia] O mosaico na arquibancada
>
> No estádio, cada torcedor recebe um cartão e **uma regra**: “se você está na fileira 12 e a sua cadeira é par, levante o amarelo”. Ninguém vê o desenho inteiro. Ninguém pergunta ao vizinho. Todos levantam **no mesmo segundo**, e, visto de longe, aparece uma bandeira. O shader é a regra. Os torcedores são os pontos.

```animacao
mosaico-na-arquibancada-sw
```

## A regra, em Swift comum

Antes da linguagem nova, a ideia. Esta função recebe uma posição e responde claro ou escuro. Um laço faz o papel da placa de vídeo:

```swift main.swift
import Foundation

func regra(x: Double, y: Double, tempo: Double) -> Character {
    let onda = sin(x * 0.45 + tempo) * 2
    return y > 3 + onda ? "#" : "."
}

for tempo in [0.0, 1.5] {
    print("tempo \(tempo)")
    for y in 0..<7 {
        print(String((0..<36).map { x in regra(x: Double(x), y: Double(y), tempo: tempo) }))
    }
}
```

```text
tempo 0.0
....................................
....................................
.........####..........####.........
.......#######.......#######.......#
##....##########....##########....##
####################################
####################################
tempo 1.5
....................................
....................................
.....#####.........#####.........###
....#######.......#######.......####
...#########.....#########.....#####
####################################
####################################
```

Água em um vaso. Nenhum ponto sabe que existe uma onda. Cada um fez a **sua** conta. Com outro `tempo`, a onda andou, e é assim que um shader se anima.

## O mesmo, em Metal

O shader mora em um arquivo **`.metal`** do projeto. A linguagem se parece com C++:

```cpp Agua.metal
#include <metal_stdlib>
using namespace metal;

[[ stitchable ]] half4 agua(float2 ponto, half4 cor, float2 tamanho, float tempo) {
    float onda = sin(ponto.x * 0.05 + tempo) * 6;
    float nivel = tamanho.y * 0.5 + onda;
    if (ponto.y > nivel) {
        half3 azul = half3(0.1, 0.5, 0.9) * cor.a;
        return half4(mix(cor.rgb, azul, 0.5h), cor.a);
    }
    return cor;
}
```

- **`[[ stitchable ]]`** é a marca que o SwiftUI exige.
- **`ponto`** e **`cor`** chegam sozinhos: onde está e a cor que já tinha.
- **`tamanho`** e **`tempo`** são valores que você manda.
- `float2` são dois números, e `half4` são quatro: vermelho, verde, azul e opacidade, de 0 a 1.
- **`cor.a`** é a opacidade. A cor chega já multiplicada por ela, e tem de voltar assim. Por isso o azul também é multiplicado: onde a figura é transparente, a água não aparece.

Do lado do SwiftUI, a função aparece dentro de `ShaderLibrary`, pelo nome:

```swift VasoComAgua.swift
import SwiftUI

struct VasoComAgua: View {
    private let comeco = Date.now

    var body: some View {
        TimelineView(.animation) { linhaDoTempo in
            let tempo = linhaDoTempo.date.timeIntervalSince(comeco)
            Image("vaso")
                .visualEffect { vaso, geometria in
                    vaso.colorEffect(
                        ShaderLibrary.agua(.float2(geometria.size), .float(tempo))
                    )
                }
        }
    }
}
```

A ordem dos valores é a da função, **depois** dos que chegam sozinhos. O nome é procurado só ao rodar: errar uma letra não dá erro de compilação.

## Três portas de entrada

| Modificador | A função recebe | Devolve | Serve para |
| --- | --- | --- | --- |
| `colorEffect` | Posição e cor | A cor nova | Tingir, brilhar, granular |
| `distortionEffect` | Posição | **De onde** buscar o ponto | Ondular, torcer |
| `layerEffect` | Posição e a imagem inteira | A cor nova | Borrar, pixelar, lente |

O segundo confunde. Ele não diz “mande este ponto para lá”. Diz “**aqui**, mostre o que estava **ali**”. É a pergunta ao contrário:

```swift main.swift
let imagem = Array("salsa alecrim tomate")

func deOnde(_ x: Int) -> Int { x - 3 }

let resultado = imagem.indices.map { x -> Character in
    let origem = deOnde(x)
    return imagem.indices.contains(origem) ? imagem[origem] : "_"
}
print(String(imagem))
print(String(resultado))
```

```text
salsa alecrim tomate
___salsa alecrim tom
```

A função **subtraiu** 3, e o desenho andou 3 para a **direita**. Quem espera o contrário passa uma tarde procurando o erro.

`distortionEffect` e `layerEffect` pedem também o `maxSampleOffset`: a maior distância de onde você vai buscar um ponto. Se for pequeno demais, o efeito pode sair cortado nas bordas.

## Um shader pode ser uma tinta

`Shader` também serve de preenchimento: `Text("Minha Horta").foregroundStyle(ShaderLibrary.brilho(.float(tempo)))`. Nesse caso, a função recebe só a posição, mais os seus valores.

## Antes de escrever um

| Você quer | Já existe |
| --- | --- |
| Borrar, tirar a cor, mudar o contraste | `.blur`, `.grayscale`, `.contrast` |
| Um degradê com muitas cores | `MeshGradient`, iOS 18 |
| Vidro | [`glassEffect`](/conceitos/liquid-glass-e-o-visual-do-sistema-em-swift) |
| Muitas formas em movimento | [`Canvas`](/conceitos/canvas-e-desenhos-proprios-em-swift) |

> [!sim] Prepare antes do primeiro uso
>
> A primeira vez de um shader pode engasgar, porque ele ainda será compilado para aquele aparelho. A partir do iOS 18, `try await ShaderLibrary.agua(…).compile(as: .colorEffect)` faz isso com antecedência.

> [!nao] Não faça conta pesada por ponto
>
> Uma foto de tela cheia tem milhões de pontos, e a regra roda para cada um, a cada quadro. Um laço de cem voltas dentro dela vira centenas de milhões de contas. O aparelho esquenta, e a bateria some.

> [!atencao] Nem toda view aceita
>
> A Apple avisa: views feitas com UIKit por baixo podem não entrar no efeito. No lugar delas aparece uma imagem de aviso, e uma mensagem sai no console. Teste com o conteúdo de verdade, e não só com um retângulo.
