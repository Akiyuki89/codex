> [!definicao]
>
> **`UINavigationController`** é um controller que **guarda outros controllers** em uma **pilha**. A de cima é a que se vê. Ele cuida da animação, da barra no alto e do gesto de voltar. É o antecessor do [`NavigationStack`](/conceitos/navigationstack-em-swift).

> [!analogia] As cartas sobre a mesa
>
> Você põe uma carta virada para cima. Depois, **outra por cima** dela. Só a última se vê, mas as de baixo continuam ali, na ordem. Para rever a primeira, tire as de cima, uma por uma, ou **pegue todas de uma vez**. Ninguém tira a do meio sem mexer nas outras.

```animacao
cartas-na-mesa-sw
```

## Montar

```swift SceneDelegate.swift
import UIKit

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
               options: UIScene.ConnectionOptions) {
        guard let cena = scene as? UIWindowScene else { return }
        let navegacao = UINavigationController(rootViewController: ListaViewController())
        navegacao.navigationBar.prefersLargeTitles = true

        let janela = UIWindow(windowScene: cena)
        janela.rootViewController = navegacao
        janela.makeKeyAndVisible()
        window = janela
    }
}
```

O **`SceneDelegate`** é o objeto que cuida de uma janela do aplicativo. A lista é a **raiz**: a carta de baixo, que não sai.

## Ir e voltar

```swift Lista.swift
func abrir(_ planta: Planta) {
    let detalhe = DetalheViewController(id: planta.id, armario: armario)
    detalhe.aoRemover = { [weak self] id in
        self?.remover(id)
        self?.navigationController?.popViewController(animated: true)
    }
    navigationController?.pushViewController(detalhe, animated: true)
}
```

- Todo controller dentro da pilha alcança a pilha pela propriedade **`navigationController`**.
- **O que vai** entra pelo `init`. Assim, a tela não existe sem os dados.
- **O que volta** vem por um bloco (`aoRemover`) ou por um [delegate](/conceitos/delegates-e-data-sources-em-swift). O `[weak self]` evita que a tela de cima [segure a de baixo](/conceitos/closures-que-prendem-objetos-em-swift).

| Chamada | Efeito |
| --- | --- |
| `pushViewController` | Uma por cima |
| `popViewController` | Tira a de cima |
| `popToRootViewController` | Fica só a raiz |
| `setViewControllers` | Troca a pilha inteira |

## A pilha inteira de uma vez

`setViewControllers` serve para abrir por um link, já com o caminho de volta pronto. A documentação descreve qual animação acontece: olha-se a **última** tela da lista nova. A regra, em código comum:

```swift main.swift
enum Transicao { case nenhuma, avanca, volta }

func transicao(de atual: [String], para nova: [String]) -> Transicao {
    guard let topo = nova.last, topo != atual.last else { return .nenhuma }
    return atual.contains(topo) ? .volta : .avanca
}

let agora = ["lista", "salsa", "foto"]
print(transicao(de: agora, para: ["lista", "menta"]))
print(transicao(de: agora, para: ["lista"]))
print(transicao(de: agora, para: ["lista", "foto"]))
```

```text
avanca
volta
nenhuma
```

No último caso, a tela da salsa sai do meio sem ninguém ver. É útil depois de um cadastro: some o formulário, e “voltar” leva direto à lista.

## A barra

Cada tela descreve a **sua** parte da barra, no `navigationItem`:

```swift Barra.swift
override func viewDidLoad() {
    super.viewDidLoad()
    title = "Salsa"
    navigationItem.largeTitleDisplayMode = .never
    navigationItem.rightBarButtonItem = UIBarButtonItem(
        systemItem: .edit,
        primaryAction: UIAction { [weak self] _ in self?.editar() }
    )
}
```

A barra é uma só, do `UINavigationController`. Ao trocar de tela, ela lê o `navigationItem` da que chegou. Por isso não se põe um botão direto em `navigationBar`: ele não pertence a tela nenhuma.

O iOS 26 trouxe também `navigationItem.subtitle`, uma segunda linha embaixo do título.

## O gesto de voltar

A pessoa volta arrastando da borda da tela (`interactivePopGestureRecognizer`). No iOS 26, existe um segundo gesto, que começa em **qualquer ponto** do conteúdo (`interactiveContentPopGestureRecognizer`). Se a sua tela tem um arrasto na horizontal, os dois podem disputar. O artigo sobre [gestos no UIKit](/conceitos/gestos-no-uikit) mostra como decidir quem ganha.

> [!sim] Tire a navegação das telas
>
> Uma lista que cria o detalhe só serve naquele caminho. Em projetos maiores, um objeto à parte, o *coordinator*, recebe “escolheram a salsa” e decide o que abrir.

> [!nao] Não monte a volta com push
>
> Abrir a lista de novo por cima, para “voltar”, deixa duas listas na pilha. A pessoa toca em Voltar e cai onde não espera. Use `pop`.

> [!atencao] Um valor nil que não reclama
>
> `navigationController` é um opcional. Em uma tela que não está em pilha nenhuma, `navigationController?.pushViewController(…)` não faz **nada**, sem erro e sem aviso. Se o toque não abre a tela, confira isso primeiro.
