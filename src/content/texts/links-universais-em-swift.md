> [!definicao]
>
> Um **link universal** (*universal link*) é um endereço **https** normal, como `https://minhahorta.example/plantas/7`. No iPhone com o aplicativo instalado, ele abre **o aplicativo**, já na tela certa. Nos outros, abre a **página**. O endereço é um só.

> [!analogia] O sim dos dois no casamento
>
> O juiz pergunta a **um** e depois ao **outro**. Só vale se **os dois** disserem sim. Um sozinho pode jurar o quanto quiser. O aplicativo diz “eu cuido dos endereços deste site”. O site diz “este aplicativo pode falar por mim”. Se faltar uma das respostas, não há casamento, e o link abre no navegador.

```animacao
sim-dos-dois-sw
```

## O sim do site

O site publica um arquivo chamado `apple-app-site-association`, **sem extensão**, nesta pasta:

```text
https://minhahorta.example/.well-known/apple-app-site-association
```

Dentro dele, quais aplicativos e quais endereços:

```json apple-app-site-association
{
  "applinks": {
    "details": [
      {
        "appIDs": ["ABCDE12345.br.example.minhahorta"],
        "components": [
          { "/": "/plantas/*" },
          { "/": "/convite/*" }
        ]
      }
    ]
  }
}
```

`ABCDE12345` é o prefixo da sua conta de desenvolvedor, e o resto é o identificador do aplicativo. O arquivo vai por `https`, com certificado válido e **sem redirecionamento**.

## O sim do aplicativo

No Xcode, no alvo do aplicativo, aba **Signing & Capabilities**, acrescente **Associated Domains** com esta linha:

```text
applinks:minhahorta.example
```

Sem `https://`, sem caminho e sem barra no fim. Cada subdomínio, como `www`, precisa da sua linha e do seu arquivo.

## Do endereço à rota

O SwiftUI entrega o endereço em **`onOpenURL`**. A tradução para uma [rota](/conceitos/navegacao-com-tipos-em-swift) é uma função comum, que se testa sem iPhone:

```swift Rota.swift
import Foundation

enum Rota: Equatable {
    case planta(Int)
    case convite(String)

    init?(_ url: URL) {
        guard url.scheme == "https", url.host() == "minhahorta.example" else { return nil }
        let partes = url.pathComponents.filter { $0 != "/" }
        guard partes.count == 2 else { return nil }

        switch partes[0] {
        case "plantas":
            guard let id = Int(partes[1]), id > 0 else { return nil }
            self = .planta(id)
        case "convite":
            let codigo = partes[1]
            guard codigo.count == 6, codigo.allSatisfy({ $0.isLetter || $0.isNumber })
            else { return nil }
            self = .convite(codigo)
        default:
            return nil
        }
    }
}
```

```swift main.swift
let enderecos = [
    "https://minhahorta.example/plantas/7",
    "https://minhahorta.example/plantas/7?origem=email",
    "https://minhahorta.example/convite/A7K2QX",
    "https://minhahorta.example/plantas/-1",
    "https://minhahorta.example/plantas/7/apagar",
    "https://outrosite.example/plantas/7",
]
for texto in enderecos {
    let rota = URL(string: texto).flatMap(Rota.init)
    print(texto.dropFirst(8), "->", rota.map { "\($0)" } ?? "ignorado")
}
```

```text
minhahorta.example/plantas/7 -> planta(7)
minhahorta.example/plantas/7?origem=email -> planta(7)
minhahorta.example/convite/A7K2QX -> convite("A7K2QX")
minhahorta.example/plantas/-1 -> ignorado
minhahorta.example/plantas/7/apagar -> ignorado
outrosite.example/plantas/7 -> ignorado
```

Metade foi ignorada, e é o que se quer. A tela usa o resultado:

```swift Principal.swift
Principal(caminho: $caminho)
    .onOpenURL { url in
        guard let rota = Rota(url) else { return }
        caminho = [rota]
    }
```

## Por que não abriu?

| Situação | O que acontece |
| --- | --- |
| A pessoa está no Safari, **no mesmo site**, e toca no link | Fica no Safari. É a regra do sistema |
| O aplicativo abre o próprio link com `openURL` | Não volta para ele mesmo |
| O arquivo do site acabou de mudar | Os aparelhos o buscam por uma rede da Apple, que pode levar até 24 horas, e só conferem de novo cerca de uma vez por semana. Reinstalar o aplicativo força uma busca |
| O arquivo redireciona, ou está sem `https` válido | A associação falha |
| O endereço foi digitado na barra do navegador | Nunca abre o aplicativo |

Um bom teste: cole o endereço no aplicativo **Notas** e segure o dedo sobre ele. Se a associação deu certo, aparecem as duas opções, abrir no aplicativo e no navegador.

Durante o desenvolvimento, `applinks:minhahorta.example?mode=developer` pula a rede da Apple. O aparelho precisa estar com as opções de desenvolvedor ligadas para isso.

## E o minhahorta://?

O **esquema próprio** (*custom URL scheme*) é o jeito antigo: `minhahorta://plantas/7`. É mais simples, sem arquivo no site, e tem dois problemas. Quem não tem o aplicativo não vê nada. E **qualquer outro** aplicativo pode registrar o mesmo nome. Nesse caso, a Apple diz que não há como saber qual dos dois abre. Ela recomenda fortemente o link universal.

> [!sim] Faça a página existir
>
> O endereço precisa funcionar também no computador e no Android. Uma página simples, com a foto da planta e o botão da loja, já resolve. Um link que dá erro para metade do grupo não é compartilhado de novo.

> [!nao] Não faça nada perigoso com um link
>
> Um endereço pode vir de qualquer mensagem. Ele pode **mostrar** a planta 7. Não pode apagar, comprar nem aceitar convite sem a pessoa confirmar na tela. É a orientação da própria Apple.

> [!atencao] A pessoa pode não ter entrado na conta
>
> O link chega, e o aplicativo pede login. Guarde a rota, faça o login e **depois** a siga. Esquecer esse passo é o motivo mais comum de “o link só abre a tela inicial”.
