> [!definicao]
>
> **Delegate** (delegado) é um objeto a quem outro **passa decisões e avisos**. A lista do UIKit sabe rolar e reaproveitar linhas, mas não sabe o que há em cada uma. Ela **pergunta**. O que se pode perguntar está escrito em um [protocolo](/conceitos/protocolos-em-swift).

> [!analogia] A recepcionista e o gerente
>
> A recepcionista atende, sorri e anota: isso ela sabe fazer em **qualquer** clínica. Quando perguntam “tem desconto?”, ela liga para o ramal do gerente e repete a resposta. No papel dela está escrito só **um ramal**, e não um nome. Mudou o gerente, o ramal continua valendo. Ela não carrega o gerente consigo: se ele saiu, o telefone toca, e a vida segue.

```animacao
ramal-do-gerente-sw
```

## O padrão, do zero

```swift main.swift
protocol RegadorDelegate: AnyObject {
    func regador(_ regador: Regador, deveRegar planta: String) -> Bool
    func regador(_ regador: Regador, regou planta: String)
}

final class Regador {
    weak var delegate: (any RegadorDelegate)?

    func passar(por plantas: [String]) {
        for planta in plantas where delegate?.regador(self, deveRegar: planta) ?? true {
            delegate?.regador(self, regou: planta)
        }
    }
}

final class TelaDaHorta: RegadorDelegate {
    func regador(_ regador: Regador, deveRegar planta: String) -> Bool { planta != "cacto" }
    func regador(_ regador: Regador, regou planta: String) { print("regada:", planta) }
}

let regador = Regador()
let tela = TelaDaHorta()
regador.delegate = tela
regador.passar(por: ["salsa", "cacto", "menta"])
```

```text
regada: salsa
regada: menta
```

- O protocolo é o **ramal**: diz o que se pode perguntar e avisar.
- O `Regador` não conhece a `TelaDaHorta`. Outra tela, ou um teste, poderia atender.
- O primeiro parâmetro é **quem está falando**. Com dois regadores, o delegate sabe qual foi.
- **`?? true`** é a resposta de quando ninguém atende.

## Por que weak

A tela guarda o regador, e o regador guarda a tela. Com as duas pontas fortes, uma segura a outra, e nenhuma sai da memória:

```swift main.swift
protocol Atende: AnyObject {}

final class ComWeak  { weak var delegate: (any Atende)? }
final class SemWeak  { var delegate: (any Atende)? }

final class TelaA: Atende {
    let regador = ComWeak()
    init() { regador.delegate = self }
    deinit { print("a tela com weak saiu da memória") }
}

final class TelaB: Atende {
    let regador = SemWeak()
    init() { regador.delegate = self }
    deinit { print("a tela sem weak saiu da memória") }
}

func abrirEFechar() {
    _ = TelaA()
    _ = TelaB()
}

abrirEFechar()
print("fim")
```

```text
a tela com weak saiu da memória
fim
```

A segunda mensagem **nunca aparece**. É um [ciclo de referência](/conceitos/weak-unowned-e-ciclos-de-referencia-em-swift). `weak` só vale para classes, e por isso o protocolo leva **`AnyObject`**. Sem ele:

```swift main.swift
protocol Atende {}

final class Regador { weak var delegate: (any Atende)? }
```

```text
main.swift:3:32: error: 'weak' must not be applied to non-class-bound 'any Atende'; consider adding a protocol conformance that has a class bound
1 | protocol Atende {}
2 |
3 | final class Regador { weak var delegate: (any Atende)? }
  |                                `- error: 'weak' must not be applied to non-class-bound 'any Atende'; consider adding a protocol conformance that has a class bound
4 |
```

## Os dois papéis em uma lista

| | Data source | Delegate |
| --- | --- | --- |
| Responde | **O que** mostrar | **Como** se comportar |
| Exemplo | “Quantas linhas?”, “Qual é a linha 3?” | “Tocaram na linha 3” |
| Obrigatório | Sim. Sem ela, a lista fica vazia | Não |

```swift ListaViewController.swift
import UIKit

final class ListaViewController: UITableViewController {
    private var plantas = ["Salsa", "Alecrim", "Menta"]

    override func viewDidLoad() {
        super.viewDidLoad()
        tableView.register(UITableViewCell.self, forCellReuseIdentifier: "planta")
    }

    override func tableView(_ tableView: UITableView, numberOfRowsInSection section: Int) -> Int {
        plantas.count
    }

    override func tableView(_ tableView: UITableView,
                            cellForRowAt indexPath: IndexPath) -> UITableViewCell {
        let linha = tableView.dequeueReusableCell(withIdentifier: "planta", for: indexPath)
        var conteudo = linha.defaultContentConfiguration()
        conteudo.text = plantas[indexPath.row]
        linha.contentConfiguration = conteudo
        return linha
    }

    override func tableView(_ tableView: UITableView, didSelectRowAt indexPath: IndexPath) {
        print("tocaram em", plantas[indexPath.row])
    }
}
```

Um `UITableViewController` já nasce como delegate **e** data source da própria tabela. **`dequeueReusableCell`** pega uma linha que saiu da tela e a devolve para ser preenchida de novo: a lista de mil plantas usa poucas linhas.

## Delegate ou bloco

| | Delegate | [Bloco](/conceitos/closures-em-swift) |
| --- | --- | --- |
| Um aviso só | Muita cerimônia | Bom |
| Várias perguntas ligadas | Bom | Vira uma fila de propriedades |
| Onde fica a resposta | Métodos com nome | Perto de quem criou |
| Cuidado com a memória | `weak` na propriedade | `[weak self]` em cada bloco |

Nas telas em SwiftUI, os dois quase somem, porque o estado avisa sozinho. Mas partes do sistema, como a câmera e o Bluetooth, ainda conversam muito por delegate.

> [!sim] Separe em extensions
>
> `extension TelaDaHorta: RegadorDelegate { … }` põe as respostas daquele assunto em um bloco à parte. Um controller que atende a três protocolos fica legível.

> [!nao] Não crie um delegate dentro da função
>
> `lista.dataSource = MinhaFonte()` compila, com um aviso do compilador. Como a referência é `weak`, o objeto **some na mesma hora**, e a lista fica vazia. Guarde-o em uma propriedade.

> [!atencao] O nome precisa ser exato
>
> Muitos métodos dos protocolos do UIKit são **opcionais**. Um nome com uma letra trocada vira um método seu, que ninguém chama. O compilador costuma dar um aviso de “quase igual”. Leia-o.
