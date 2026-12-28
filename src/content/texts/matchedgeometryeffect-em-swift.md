> [!definicao]
>
> **`matchedGeometryEffect`** liga a **posição e o tamanho** de duas views. Quando a pequena sai e a grande entra, o SwiftUI faz a grande **nascer no lugar da pequena** e crescer. Quem olha vê uma peça só. Existe desde o iOS 14.

> [!analogia] O ator criança e o ator adulto
>
> No filme, o menino corre pelo campo, tropeça, some atrás de uma árvore. Do outro lado, sai **um homem**, no mesmo passo, com a mesma camisa. São **dois atores**. Ninguém na plateia pensa nisso, porque um apareceu **exatamente onde** o outro estava, no mesmo movimento. Se o adulto surgisse no canto oposto, a ilusão acabaria.

```animacao
ator-crianca-e-adulto-sw
```

## A marca que escorrega

O uso mais simples: um fundo que desliza até o filtro escolhido.

```swift Filtros.swift
import SwiftUI

struct Filtros: View {
    let nomes = ["Todas", "Com sede", "Em dia"]
    @State private var escolhido = "Todas"
    @Namespace private var marca

    var body: some View {
        HStack {
            ForEach(nomes, id: \.self) { nome in
                Button(nome) {
                    withAnimation(.snappy) { escolhido = nome }
                }
                .padding(10)
                .background {
                    if nome == escolhido {
                        Capsule()
                            .fill(.green.opacity(0.3))
                            .matchedGeometryEffect(id: "marca", in: marca)
                    }
                }
            }
        }
    }
}
```

São três cápsulas possíveis, e só uma existe por vez. Ao trocar, a antiga sai, e a nova entra com o **mesmo `id`**. O SwiftUI entende que são a mesma peça e a faz escorregar.

- **`@Namespace`** cria um grupo só desta tela. Outro `"marca"` em outro lugar não se confunde com este.
- **`id`** diz quem corresponde a quem **dentro** do grupo.

## O que ele calcula

Em cada quadro, um retângulo entre o da saída e o da chegada:

```swift main.swift
struct Caixa { var x, y, largura, altura: Double }

func entre(_ a: Caixa, _ b: Caixa, _ quanto: Double) -> Caixa {
    func mistura(_ de: Double, _ ate: Double) -> Double { de + (ate - de) * quanto }
    return Caixa(x: mistura(a.x, b.x), y: mistura(a.y, b.y),
                 largura: mistura(a.largura, b.largura), altura: mistura(a.altura, b.altura))
}

let miniatura = Caixa(x: 16, y: 420, largura: 110, altura: 110)
let cheia = Caixa(x: 0, y: 60, largura: 390, altura: 300)

for quanto in [0.0, 0.5, 1] {
    let c = entre(miniatura, cheia, quanto)
    print("\(Int(quanto * 100))%: canto (\(Int(c.x)), \(Int(c.y))), \(Int(c.largura)) x \(Int(c.altura))")
}
```

```text
0%: canto (16, 420), 110 x 110
50%: canto (8, 240), 250 x 205
100%: canto (0, 60), 390 x 300
```

Só isso: **posição e tamanho**. Cor, texto e canto arredondado não entram na conta. A documentação é clara nesse ponto: o modificador liga a geometria, e o desenho de cada view continua por conta da transição comum. Por isso as duas costumam se misturar com um esmaecer.

## A miniatura que vira tela

Dentro da mesma tela, com um `if` entre a grade e a foto grande:

```swift Galeria.swift
struct Galeria: View {
    let fotos: [Foto]
    @State private var aberta: Foto?
    @Namespace private var fotosGrupo

    var body: some View {
        ZStack {
            GradeDeFotos(fotos: fotos, escondida: aberta, grupo: fotosGrupo) { foto in
                withAnimation(.smooth) { aberta = foto }
            }
            if let foto = aberta {
                ImagemDaFoto(foto: foto)
                    .matchedGeometryEffect(id: foto.id, in: fotosGrupo)
                    .onTapGesture { withAnimation(.smooth) { aberta = nil } }
            }
        }
    }
}
```

A grade recebe o grupo pelo tipo `Namespace.ID` e **retira** a miniatura cuja foto está aberta. Se as duas ficarem na tela ao mesmo tempo como origem, o resultado é indefinido, avisa a Apple. Quando as duas precisam existir juntas, uma delas leva `isSource: false`.

## Entre telas: a transição de zoom

O `matchedGeometryEffect` não atravessa de uma tela para outra em uma [`NavigationStack`](/conceitos/navigationstack-em-swift). Para isso há um par próprio, do iOS 18:

```swift Zoom.swift
NavigationLink(value: foto) {
    Miniatura(foto: foto)
}
.matchedTransitionSource(id: foto.id, in: grupo)

// na tela de destino
FotoCheia(foto: foto)
    .navigationTransition(.zoom(sourceID: foto.id, in: grupo))
```

A miniatura cresce até virar a tela, e a volta faz o caminho inverso. São duas linhas, sem `ZStack` nem `if`. Para abrir detalhes a partir de uma grade, comece por aqui.

## Não se moveu?

| Sintoma | Provável causa |
| --- | --- |
| Troca seca, sem movimento | Faltou `withAnimation` |
| Some de um lado e aparece do outro | `id` diferente, ou dois `@Namespace` |
| Estica torto | O `frame` está **antes** do modificador. Tente depois |
| Pula para um lugar errado | Duas origens ao mesmo tempo |

> [!sim] Use para mostrar a origem
>
> O movimento diz “esta foto é **aquela** em que você tocou”. É uma informação, e por isso vale a pena. Uma tela em que tudo voa ao mesmo tempo não conta nada.

> [!nao] Não use onde a mesma view serve
>
> Se a peça só muda de tamanho, **não troque de view**. Mude o `frame` dentro de `withAnimation`. Uma view só, com a [identidade](/conceitos/identidade-das-views-em-swift) preservada, já anima e guarda o estado.

> [!atencao] O id precisa ser do dado
>
> Com a posição na grade como `id`, apagar uma foto faz a animação partir da vizinha. Use `foto.id`, que acompanha a foto aonde ela for.
