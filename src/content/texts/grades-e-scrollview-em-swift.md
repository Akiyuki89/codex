> [!definicao]
>
> **`ScrollView`** faz **rolar** um conteúdo maior que a tela. Dentro dela, uma pilha ou uma **grade** arruma as peças. As versões com **`Lazy`** (preguiçosa) no nome só **criam** cada peça quando ela está para aparecer.

> [!analogia] O álbum de figurinhas
>
> As figurinhas ficam em **colunas**, todas do mesmo tamanho. Num álbum grande cabem quatro por linha, e num de bolso, duas. A figurinha é a mesma. E você não cola as quinhentas de uma vez para poder olhar a página três: **abre a página** e cola as daquela.

```animacao
album-de-figurinhas-sw
```

## A grade de fotos

```swift GradeDeFotos.swift
struct GradeDeFotos: View {
    let fotos: [Foto]
    private let colunas = [GridItem(.adaptive(minimum: 110), spacing: 8)]

    var body: some View {
        ScrollView {
            LazyVGrid(columns: colunas, spacing: 8) {
                ForEach(fotos) { foto in
                    MiniaturaDaFoto(foto: foto)
                        .aspectRatio(1, contentMode: .fit)
                }
            }
            .padding()
        }
    }
}
```

`columns` descreve as colunas. `.adaptive(minimum: 110)` diz: “ponha **quantas couberem**, com 110 pontos no mínimo”. No iPhone em pé cabem três. Deitado ou no iPad, mais, sem mudar o código.

A conta que decide é esta:

```swift main.swift
func colunas(largura: Double, minimo: Double, espaco: Double) -> (quantas: Int, tamanho: Double) {
    let quantas = max(1, Int((largura + espaco) / (minimo + espaco)))
    let tamanho = (largura - espaco * Double(quantas - 1)) / Double(quantas)
    return (quantas, tamanho.rounded())
}

for largura in [361.0, 700, 988] {
    let c = colunas(largura: largura, minimo: 110, espaco: 8)
    print("\(Int(largura)) pontos: \(c.quantas) colunas de \(Int(c.tamanho))")
}
```

```text
361 pontos: 3 colunas de 115
700 pontos: 6 colunas de 110
988 pontos: 8 colunas de 117
```

O que sobra é repartido, e a grade vai de ponta a ponta. Os outros jeitos de descrever uma coluna são `.fixed(80)`, com largura certa, e `.flexible()`, que divide o espaço igualmente. Dois `.flexible()` dão sempre duas colunas.

## Preguiçosa ou não?

| | `VStack` | `LazyVStack` e `LazyVGrid` |
| --- | --- | --- |
| Cria as peças | Todas, logo | Perto da hora de aparecer |
| Sabe o tamanho total | Com certeza | Por estimativa |
| `onAppear` de cada peça | Todas de uma vez | Conforme aparecem |
| Boa para | Dezenas | Centenas ou mais |

A Apple recomenda **começar pela pilha comum** e trocar quando a medida mostrar lentidão. A preguiçosa tem um preço: o sistema calcula a posição do que ainda não viu, e a barra de rolagem pode dar pulos.

## Grid, a tabela

`Grid`, do iOS 16, não é preguiçosa nem rola. Ela **alinha colunas** de uma tabela pequena:

```swift Resumo.swift
Grid(alignment: .leading, horizontalSpacing: 16, verticalSpacing: 8) {
    GridRow {
        Text("Planta")
        Text("Regas").gridColumnAlignment(.trailing)
    }
    .font(.headline)
    Divider()
    ForEach(resumo) { linha in
        GridRow {
            Text(linha.nome)
            Text("\(linha.regas)")
        }
    }
}
```

Cada coluna fica com a largura do item mais largo dela, coisa que várias `HStack` empilhadas não conseguem.

## Um carrossel que para no lugar

A `ScrollView` também rola para o lado. Desde o iOS 17, dá para fazer cada cartão **encaixar**:

```swift Carrossel.swift
struct Carrossel: View {
    let dicas: [Dica]
    @State private var atual: Dica.ID?

    var body: some View {
        ScrollView(.horizontal) {
            LazyHStack(spacing: 12) {
                ForEach(dicas) { dica in
                    CartaoDaDica(dica: dica)
                        .containerRelativeFrame(.horizontal)
                }
            }
            .scrollTargetLayout()
        }
        .scrollTargetBehavior(.viewAligned)
        .scrollPosition(id: $atual)
        .contentMargins(.horizontal, 24, for: .scrollContent)
        .scrollIndicators(.hidden)
    }
}
```

- `scrollTargetLayout` marca **quem** são os pontos de parada.
- `scrollTargetBehavior(.viewAligned)` faz a rolagem terminar em um deles. `.paging` para de tela em tela.
- `containerRelativeFrame` dá a cada cartão a largura visível.
- `scrollPosition(id:)` conta qual está à vista. Mudar `atual` no código **rola até ele**.

> [!sim] Dê às fotos um tamanho antes de carregar
>
> Com `.aspectRatio(1, …)` ou uma altura fixa, a grade já sabe quanto cada peça ocupa. Sem isso, tudo pula quando as [imagens chegam](/conceitos/imagens-remotas-em-swift).

> [!nao] Não ponha uma rolagem vertical dentro de outra
>
> O dedo não sabe qual das duas você quer mover. Vertical com uma faixa horizontal dentro funciona bem. Vertical com vertical, não.

> [!atencao] Preguiçosa não quer dizer que esquece
>
> Você pode notar que peças que saíram da tela continuam na memória. A promessa é criar **quando precisar**, e não apagar logo em seguida. Com fotos grandes, o que pesa é a imagem: guarde [miniaturas no tamanho certo](/conceitos/imagens-no-tamanho-certo-em-swift).
