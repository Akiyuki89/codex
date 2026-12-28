> [!definicao]
>
> O protocolo **`Layout`**, do iOS 16, deixa você criar uma **arrumação própria**, no mesmo nível de `VStack` e `HStack`. Você escreve dois métodos: um diz **quanto espaço** o conjunto ocupa, e outro diz **onde** cada peça fica.

> [!analogia] O cerimonialista do casamento
>
> Antes da festa, ele **pergunta a cada família** de quantas cadeiras precisa. Com a planta do salão na mão, faz a conta: cabem quatro mesas nesta parede, a quinta vai para a **fileira de baixo**. Só depois leva cada um ao seu lugar. Ele não escolhe quantas pessoas a família tem. Ele escolhe **onde** ela senta.

```animacao
cerimonialista-sw
```

## O caso que pede um

As etiquetas de uma planta: “sol”, “comestível”, “perfumada”. Elas têm larguras diferentes, e quando a linha acaba devem **passar para a de baixo**. Nenhuma pilha faz isso.

A parte que decide é só conta. Ela não precisa de tela:

```swift Linhas.swift
struct Caixa: Equatable { var x, y, largura, altura: Double }

func quebrarEmLinhas(_ tamanhos: [(Double, Double)], largura: Double, espaco: Double)
    -> (caixas: [Caixa], altura: Double) {
    var caixas: [Caixa] = []
    var x = 0.0, y = 0.0, alturaDaLinha = 0.0
    for (l, a) in tamanhos {
        if x > 0, x + l > largura {
            x = 0
            y += alturaDaLinha + espaco
            alturaDaLinha = 0
        }
        caixas.append(Caixa(x: x, y: y, largura: l, altura: a))
        x += l + espaco
        alturaDaLinha = max(alturaDaLinha, a)
    }
    return (caixas, y + alturaDaLinha)
}
```

E dá para experimentá-la com quatro etiquetas em 200 pontos:

```swift main.swift
let etiquetas = [("sol", 50.0), ("comestível", 100.0), ("perfumada", 96.0), ("anual", 60.0)]
let r = quebrarEmLinhas(etiquetas.map { ($0.1, 28) }, largura: 200, espaco: 8)

for (nome, caixa) in zip(etiquetas.map(\.0), r.caixas) {
    print(nome, "x:", Int(caixa.x), "y:", Int(caixa.y))
}
print("altura total:", Int(r.altura))
```

```text
sol x: 0 y: 0
comestível x: 58 y: 0
perfumada x: 0 y: 36
anual x: 104 y: 36
altura total: 64
```

“Perfumada” não coube depois de “comestível” e desceu.

## Ligar ao SwiftUI

```swift EmLinhas.swift
struct EmLinhas: Layout {
    var espaco: CGFloat = 8

    private func conta(_ proposta: ProposedViewSize, _ pecas: Subviews) -> (caixas: [Caixa], altura: Double) {
        let tamanhos = pecas.map { peca in
            let t = peca.sizeThatFits(.unspecified)
            return (Double(t.width), Double(t.height))
        }
        return quebrarEmLinhas(tamanhos, largura: proposta.width ?? .infinity, espaco: espaco)
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let r = conta(proposal, subviews)
        let largura = r.caixas.map { $0.x + $0.largura }.max() ?? 0
        return CGSize(width: largura, height: r.altura)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let r = conta(ProposedViewSize(width: bounds.width, height: nil), subviews)
        for (peca, caixa) in zip(subviews, r.caixas) {
            peca.place(at: CGPoint(x: bounds.minX + caixa.x, y: bounds.minY + caixa.y),
                       proposal: .unspecified)
        }
    }
}
```

O uso é igual ao de uma pilha: `EmLinhas { ForEach(etiquetas) { … } }`.

Três cuidados que evitam horas de confusão:

- **Some `bounds.minX` e `minY`.** O espaço que você recebe raramente começa no zero.
- **As duas contas têm de concordar.** Se `sizeThatFits` diz 64 de altura e `placeSubviews` usa 100, as peças invadem a vizinha. Por isso, há uma função só.
- **`proposal.width` pode ser `nil`.** Quer dizer “qual é o seu tamanho ideal?”.

## Trocar de arrumação com movimento

`AnyLayout` guarda uma arrumação escolhida na hora. As peças são **as mesmas**, e por isso deslizam de um lugar para o outro:

```swift Troca.swift
let arrumacao = emLista ? AnyLayout(VStackLayout(spacing: 8)) : AnyLayout(HStackLayout(spacing: 8))

arrumacao {
    ForEach(plantas) { MiniaturaDaPlanta(planta: $0) }
}
.animation(.snappy, value: emLista)
```

Com um `if` entre `VStack` e `HStack`, elas seriam apagadas e criadas de novo.

## E o GeometryReader?

`GeometryReader` entrega o tamanho do espaço oferecido. Ele é mais antigo e tem um efeito colateral: **ocupa todo o espaço** que recebe, e isso empurra o resto. Antes de usá-lo, veja se um destes serve:

| Você quer | Use |
| --- | --- |
| Um terço da largura visível | [`containerRelativeFrame`](/conceitos/grades-e-scrollview-em-swift), iOS 17 |
| Trocar quando não cabe | `ViewThatFits` |
| **Saber** o tamanho que uma view teve | `onGeometryChange`, iOS 16 |
| Desenhar conforme a posição na rolagem | [`visualEffect`](/conceitos/efeitos-de-rolagem-em-swift) |

> [!sim] Separe a conta da view
>
> A função `quebrarEmLinhas` se testa em milésimos de segundo, sem abrir o simulador. O `Layout` só a liga às peças.

> [!nao] Não faça um Layout para o que uma grade resolve
>
> Colunas iguais são `LazyVGrid`. Além disso, um `Layout` seu mede **todos** os filhos, e não é preguiçoso. Com mil itens, isso pesa.

> [!atencao] Ele é chamado mais vezes do que você imagina
>
> O pai pode perguntar o tamanho com várias propostas antes de decidir. Se a conta for cara, guarde o resultado no parâmetro `cache`, que o protocolo oferece para isso.
