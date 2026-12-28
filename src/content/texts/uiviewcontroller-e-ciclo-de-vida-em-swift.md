> [!definicao]
>
> Um **`UIViewController`** é o objeto que **cuida de uma tela** no UIKit. Ele cria as views, recebe os toques e atualiza o que se vê. O sistema o avisa em cada momento da vida da tela, chamando métodos com nome fixo. Esse conjunto é o **ciclo de vida**.

> [!analogia] A loja que abre e fecha
>
> Montar a loja acontece **uma vez**: pintar, pôr as prateleiras. Isso é o `viewDidLoad`. Abrir as portas acontece **todo dia**, e o que se faz ali é conferir o estoque e acender a luz. À noite, apaga-se tudo. Quem só confere o estoque no dia da inauguração passa o mês vendendo o que não tem.

```animacao
loja-que-abre-sw
```

## A ordem dos avisos

**Da criação até sumir**

```fluxo
viewDidLoad | As views existem. Uma vez só
viewWillAppear | Vai aparecer. O tamanho ainda não é confiável
viewIsAppearing | Está aparecendo. O tamanho e o ambiente estão certos
viewDidLayoutSubviews | Terminou de arrumar. Pode repetir muitas vezes
viewDidAppear | A animação de chegada terminou
viewWillDisappear | Vai sair
viewDidDisappear | Saiu
```

Quando a pessoa volta para a tela, o ciclo recomeça em **`viewWillAppear`**. O `viewDidLoad` não roda de novo.

## O que fazer em cada um

```swift DetalheViewController.swift
import UIKit

final class DetalheViewController: UIViewController {
    private let armario: Armario
    private let id: Planta.ID
    private let nome = UILabel()
    private var relogio: Timer?

    init(id: Planta.ID, armario: Armario) {
        self.id = id
        self.armario = armario
        super.init(nibName: nil, bundle: nil)
    }

    required init?(coder: NSCoder) { fatalError("esta tela só é criada por código") }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
        view.addSubview(nome)
        posicionar()
    }

    override func viewIsAppearing(_ animated: Bool) {
        super.viewIsAppearing(animated)
        nome.text = armario.planta(id)?.nome
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        relogio = Timer.scheduledTimer(withTimeInterval: 60, repeats: true) { [weak self] _ in
            Task { @MainActor in self?.atualizarTempo() }
        }
    }

    override func viewDidDisappear(_ animated: Bool) {
        super.viewDidDisappear(animated)
        relogio?.invalidate()
        relogio = nil
    }
}
```

| Método | Bom lugar para |
| --- | --- |
| `viewDidLoad` | Criar e posicionar as views |
| `viewIsAppearing` | Pôr os dados na tela, rolar até um item |
| `viewWillAppear` | Animar **junto** com a transição, ou ligar algo que não dependa de tamanho |
| `viewDidAppear` | Começar um vídeo, um relógio |
| `viewDidDisappear` | Parar o que começou |

**`viewIsAppearing`** é o mais novo dos nomes, e funciona a partir do iOS 13. A Apple recomenda preferi-lo ao `viewWillAppear` para atualizar views. Nos dois, a mudança aparece ao mesmo tempo para a pessoa. A diferença é que, no `viewWillAppear`, a tela ainda não sabe o próprio tamanho.

## Ligar sem desligar

O erro mais comum desse ciclo cabe em código comum. Uma tela passa a escutar os avisos de rega ao aparecer, e ninguém a desliga ao sumir:

```swift main.swift
final class Avisos {
    private var ouvintes: [Int: () -> Void] = [:]
    private var proximo = 0

    func escutar(_ acao: @escaping () -> Void) -> Int {
        proximo += 1
        ouvintes[proximo] = acao
        return proximo
    }
    func parar(_ ficha: Int) { ouvintes[ficha] = nil }
    func avisar() { ouvintes.values.forEach { $0() } }
}

func visitar(_ vezes: Int, desligando: Bool) -> Int {
    let avisos = Avisos()
    var atualizacoes = 0
    for visita in 1...vezes {
        let ficha = avisos.escutar { atualizacoes += 1 }
        if desligando && visita < vezes { avisos.parar(ficha) }
    }
    avisos.avisar()
    return atualizacoes
}

print("sem desligar:", visitar(4, desligando: false), "atualizações para uma rega")
print("desligando:", visitar(4, desligando: true))
```

```text
sem desligar: 4 atualizações para uma rega
desligando: 1
```

Na quarta visita, uma rega atualiza a tela quatro vezes. O sintoma é “fica lento depois de usar um tempo”.

A regra é o **par**: o que começa em `viewWillAppear` ou `viewDidAppear` termina em `viewDidDisappear`. O que começa em `viewDidLoad` dura a vida inteira do objeto.

## Comparando com o SwiftUI

| UIKit | SwiftUI |
| --- | --- |
| `viewDidLoad` | Não há igual. `@State` guarda o que se cria uma vez |
| `viewIsAppearing` | `onAppear`, ou nada: o `body` já mostra o estado |
| `viewDidDisappear` | `onDisappear` |
| Relógio ligado e desligado à mão | [`.task`](/conceitos/task-onappear-e-onchange-em-swift), que cancela sozinho |

> [!sim] Escreva pequeno
>
> O controller é o lugar para onde tudo escorre: rede, banco, regras, formatação. Deixe nele só a tela. O resto vai para objetos que se testam sem abrir nada.

> [!nao] Não esqueça o super
>
> `super.viewDidLoad()` e os irmãos deixam o UIKit fazer a parte dele. Sem a linha, o código compila, e algo estranho acontece longe dali.

> [!atencao] Nem toda volta passa por viewWillAppear
>
> A documentação avisa: se a tela abriu outra dentro de um **popover**, esse método não é chamado quando o popover fecha. Se os dados podem ter mudado, avise a tela diretamente, com um [delegate](/conceitos/delegates-e-data-sources-em-swift) ou um objeto observável.
