> [!definicao]
>
> Uma **fonte de dados com snapshot** (*diffable data source*) recebe uma **foto** de como a lista deve estar: quais seções, quais itens, em que ordem. Ela compara com a foto que está na tela, descobre **o que entrou, saiu e mudou de lugar**, e anima. Existe desde o iOS 13.

> [!analogia] O jogo dos sete erros
>
> Duas figuras lado a lado. Você não recebe uma lista de instruções, do tipo “apague o chapéu, mude o gato”. Recebe **a figura pronta**, compara com a anterior e acha as diferenças. Para isso funcionar, é preciso saber **quem é quem**: aquele gato é o mesmo de antes, em outro lugar, ou é outro gato?

```animacao
jogo-dos-sete-erros-sw
```

## O problema antigo

Antes, você mudava os dados **e** dizia à lista o que tinha mudado: insira na posição 2, apague a 5. Se as contas não batessem, o aplicativo caía com uma mensagem sobre número inválido de itens. Quem calcula a diferença agora é o sistema.

A biblioteca padrão do Swift faz a mesma comparação com listas comuns, e dá para ver:

```swift main.swift
let antes = ["salsa", "alecrim", "menta", "cacto"]
let agora = ["menta", "salsa", "alecrim", "sálvia"]

for mudanca in agora.difference(from: antes).inferringMoves() {
    switch mudanca {
    case .remove(let de, let planta, let para):
        print("sai   \(planta) da posição \(de)" + (para.map { ", vai para \($0)" } ?? ""))
    case .insert(let em, let planta, let de):
        print("entra \(planta) na posição \(em)" + (de.map { ", veio de \($0)" } ?? ""))
    }
}
```

```text
sai   cacto da posição 3
sai   menta da posição 2, vai para 0
entra menta na posição 0, veio de 2
entra sálvia na posição 3
```

O cacto saiu, a sálvia entrou, e a menta **andou**. Ninguém disse isso: saiu da comparação de duas listas.

## No UIKit

```swift HortaViewController.swift
import UIKit

enum Local: Hashable, Sendable { case varanda, cozinha }

final class HortaViewController: UIViewController {
    private var fonte: UICollectionViewDiffableDataSource<Local, Planta.ID>!
    private var plantas: [Planta.ID: Planta] = [:]

    private func montarFonte(_ colecao: UICollectionView) {
        let registro = UICollectionView.CellRegistration<UICollectionViewListCell, Planta.ID> {
            [weak self] celula, _, id in
            var conteudo = celula.defaultContentConfiguration()
            conteudo.text = self?.plantas[id]?.nome
            celula.contentConfiguration = conteudo
        }
        fonte = UICollectionViewDiffableDataSource(collectionView: colecao) {
            colecao, indice, id in
            colecao.dequeueConfiguredReusableCell(using: registro, for: indice, item: id)
        }
    }

    private func mostrar(varanda: [Planta.ID], cozinha: [Planta.ID]) {
        var foto = NSDiffableDataSourceSnapshot<Local, Planta.ID>()
        foto.appendSections([.varanda, .cozinha])
        foto.appendItems(varanda, toSection: .varanda)
        foto.appendItems(cozinha, toSection: .cozinha)
        fonte.apply(foto, animatingDifferences: true)
    }
}
```

- Os dois tipos entre `< >` são o da **seção** e o do **item**.
- O primeiro bloco preenche uma célula. O segundo entrega a célula pedida.
- `mostrar` não sabe o que havia antes. Diz só como deve ficar, e serve para a primeira vez e para todas as outras.

Os ids não podem se repetir **na foto inteira**, nem em seções diferentes. A mesma planta na varanda e na cozinha é um erro.

## Id, e não o objeto

É tentador pôr a `Planta` inteira como item. Veja a conta que o sistema faria:

```swift main.swift
struct Planta: Hashable { let id: Int; var nome: String; var regas: Int }

let antes = [Planta(id: 1, nome: "salsa", regas: 3), Planta(id: 2, nome: "menta", regas: 1)]
var agora = antes
agora[0].regas = 4

print("com o objeto:", agora.difference(from: antes).count, "mudanças")
print("com o id:", agora.map(\.id).difference(from: antes.map(\.id)).count, "mudanças")
```

```text
com o objeto: 2 mudanças
com o id: 0 mudanças
```

Com o objeto, regar a salsa vira “saiu uma planta e entrou outra”. A linha sai e volta com animação, como se fosse outra planta. Com o id, a lista entende que é a **mesma** salsa.

Só que zero mudanças quer dizer que a tela **não atualiza**. O número novo de regas fica de fora.

## Mesma planta, conteúdo novo

Diga quais itens devem ser preenchidos de novo:

```swift Reconfigurar.swift
func regou(_ id: Planta.ID) {
    plantas[id]?.regas += 1
    var foto = fonte.snapshot()
    foto.reconfigureItems([id])
    fonte.apply(foto)
}
```

| Método | Faz | Use |
| --- | --- | --- |
| `reconfigureItems`, iOS 15 | Preenche de novo a célula que já existe | Quase sempre |
| `reloadItems` | Troca a célula por outra | Se o **tipo** de célula mudou |

No iOS 26, há um terceiro caminho: um modelo `@Observable` lido no `configurationUpdateHandler` da célula. A célula visível se atualiza sozinha.

## Do toque ao dado

O delegate entrega uma posição (`indexPath`). Troque-a pelo id, em vez de usá-la no seu array:

```swift Toque.swift
func collectionView(_ colecao: UICollectionView, didSelectItemAt indice: IndexPath) {
    guard let id = fonte.itemIdentifier(for: indice) else { return }
    abrir(id)
}
```

> [!sim] Uma função só que monta a foto
>
> Tudo que muda a lista, seja busca, filtro ou item novo, termina na mesma função, que olha o estado e aplica. É o raciocínio do SwiftUI dentro do UIKit.

> [!nao] Não use um UUID criado na hora
>
> `UUID()` calculado a cada leitura faz de cada item um desconhecido. A lista inteira sai e entra de novo, a cada `apply`. É o mesmo cuidado da [identidade no SwiftUI](/conceitos/identidade-das-views-em-swift).

> [!atencao] Escolha uma fila e fique nela
>
> `apply` pode ser chamado fora da fila principal, para listas muito grandes. A documentação exige constância: ou **sempre** da principal, ou **sempre** da mesma fila de fundo. Para listas comuns, fique na principal.
