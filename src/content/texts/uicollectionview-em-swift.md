> [!definicao]
>
> **`UICollectionView`** é a view do UIKit que mostra **muitos itens** em lista, em grade ou no arranjo que você quiser. Ela separa três coisas: **os dados** (a fonte), **a aparência** de um item (a célula) e **o lugar** de cada um (o layout).

> [!analogia] As bandejas do refeitório
>
> O refeitório serve **mil** pessoas com **oitenta** bandejas. Quem termina devolve a sua, ela é lavada, e outra pessoa a usa. Ninguém fabrica mil bandejas. Mas há uma condição: **limpar antes de servir**. Se a bandeja volta com o resto do feijão do anterior, o próximo leva um prato que não pediu.

```animacao
bandejas-do-refeitorio-sw
```

## Poucas células, muitos itens

Uma conta pequena mostra o ganho e o perigo. A célula é um objeto, e só recebe o que você lhe der:

```swift main.swift
final class Celula {
    var nome = "", selo: String?
}

func rolar(_ plantas: [(nome: String, sede: Bool)], visiveis: Int, limpando: Bool) -> (Int, [String]) {
    var livres: [Celula] = [], naTela: [Celula] = [], criadas = 0
    for planta in plantas {
        if naTela.count == visiveis { livres.append(naTela.removeFirst()) }
        let celula = livres.popLast() ?? { criadas += 1; return Celula() }()
        celula.nome = planta.nome
        if planta.sede { celula.selo = "sede" } else if limpando { celula.selo = nil }
        naTela.append(celula)
    }
    return (criadas, naTela.map { $0.nome + ($0.selo.map { " [\($0)]" } ?? "") })
}

let horta = (1...1000).map { (nome: "planta \($0)", sede: $0 == 2) }
print("esquecendo de limpar:", rolar(horta, visiveis: 3, limpando: false))
print("limpando:", rolar(horta, visiveis: 3, limpando: true))
```

```text
esquecendo de limpar: (3, ["planta 998 [sede]", "planta 999", "planta 1000"])
limpando: (3, ["planta 998", "planta 999", "planta 1000"])
```

Três células para mil plantas. Na primeira linha, uma planta que **não** tem sede mostra o selo. Ele é da planta 2, a única que tinha. Esse defeito, o “dado errado ao rolar”, já confundiu muita gente no UIKit.

O remédio é uma regra: ao preencher, **dê valor a tudo**, também quando o valor é “nada”.

## Uma lista

```swift HortaViewController.swift
import UIKit

final class HortaViewController: UIViewController {
    private var colecao: UICollectionView!

    override func viewDidLoad() {
        super.viewDidLoad()
        let aparencia = UICollectionLayoutListConfiguration(appearance: .insetGrouped)
        let layout = UICollectionViewCompositionalLayout.list(using: aparencia)
        colecao = UICollectionView(frame: view.bounds, collectionViewLayout: layout)
        colecao.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(colecao)
    }

    private let registro = UICollectionView.CellRegistration<UICollectionViewListCell, Planta> {
        celula, _, planta in
        var conteudo = celula.defaultContentConfiguration()
        conteudo.text = planta.nome
        conteudo.secondaryText = planta.local
        conteudo.image = UIImage(systemName: "leaf")
        celula.contentConfiguration = conteudo
        celula.accessories = [.disclosureIndicator()]
    }
}
```

- **`CellRegistration`** (iOS 14) diz: “esta célula, com este dado, se preenche assim”. Os tipos ficam entre `< >`, e o compilador confere.
- **`defaultContentConfiguration()`** devolve um conteúdo **novo**, já no estilo do sistema. Como ele nasce limpo, não carrega nada do item anterior.
- Quem pede a célula é a [fonte de dados](/conceitos/fontes-de-dados-com-snapshot-em-swift), assunto do próximo passo.

Crie o registro **uma vez**, fora do bloco que entrega as células. Dentro dele, cada célula criaria um registro novo, nada seria reaproveitado, e o sistema encerra o aplicativo com erro a partir do iOS 15.

## Uma grade que se adapta

O layout se monta de dentro para fora: **item**, **grupo**, **seção**.

```swift Grade.swift
func grade() -> UICollectionViewLayout {
    UICollectionViewCompositionalLayout { _, ambiente in
        let largura = ambiente.container.effectiveContentSize.width
        let colunas = max(2, Int(largura / 180))

        let item = NSCollectionLayoutItem(layoutSize: .init(
            widthDimension: .fractionalWidth(1 / CGFloat(colunas)),
            heightDimension: .fractionalHeight(1)))
        item.contentInsets = .init(top: 6, leading: 6, bottom: 6, trailing: 6)

        let grupo = NSCollectionLayoutGroup.horizontal(
            layoutSize: .init(widthDimension: .fractionalWidth(1), heightDimension: .absolute(160)),
            repeatingSubitem: item, count: colunas)

        return NSCollectionLayoutSection(group: grupo)
    }
}
```

A largura de cada item é **uma parte** do grupo: metade, se são duas colunas. A documentação deixa essa conta com você. Por isso o espaço entre as fotos vem de **dentro** do item (`contentInsets`). Um espaço posto **entre** eles não caberia:

```swift main.swift
for (aparelho, largura) in [("iPhone", 402.0), ("iPhone deitado", 874), ("iPad", 1032)] {
    let colunas = max(2, Int(largura / 180))
    let item = largura / Double(colunas)
    let comVaos = item * Double(colunas) + 12 * Double(colunas - 1)
    print("\(aparelho): \(colunas) colunas, foto de \(Int(item - 12)). Com vãos por fora, estoura em \(Int(comVaos - largura))")
}
```

```text
iPhone: 2 colunas, foto de 189. Com vãos por fora, estoura em 12
iPhone deitado: 4 colunas, foto de 206. Com vãos por fora, estoura em 36
iPad: 5 colunas, foto de 194. Com vãos por fora, estoura em 48
```

O bloco recebe o número da seção. Com um `switch` nele, a mesma tela tem uma fileira que rola de lado em cima (`orthogonalScrollingBehavior`) e uma lista embaixo. É o que o layout por composição faz melhor.

## Coleção ou tabela

`UITableView` é a mais antiga: uma coluna, rolando para baixo. A coleção faz tudo o que ela faz, desde que ganhou o layout de lista no iOS 14. Para código novo em UIKit, comece pela coleção. A tabela você vai **encontrar**, e ela segue as mesmas ideias.

> [!sim] Ponha SwiftUI dentro da célula
>
> `celula.contentConfiguration = UIHostingConfiguration { LinhaDaPlanta(planta: planta) }`, do iOS 16, deixa você desenhar a linha em SwiftUI e manter a coleção em UIKit. É um ótimo começo de [mistura](/conceitos/uikit-e-swiftui-juntos).

> [!nao] Não busque a imagem sem conferir
>
> A foto chega depois de um segundo, e a célula já é de **outra** planta. Antes de pôr a imagem, veja se a célula ainda mostra o mesmo id. Ou cancele o pedido em `prepareForReuse()`.

> [!atencao] O sistema prepara células antes da hora
>
> Para rolar sem engasgo, a coleção pede células que ainda não apareceram. “A célula foi criada” não quer dizer “a pessoa viu”. Se você conta visualizações, use `collectionView(_:willDisplay:forItemAt:)`, do delegate.
