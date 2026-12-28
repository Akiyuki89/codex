> [!definicao]
>
> Um **projeto do Xcode** é uma pasta com o seu código, as suas imagens e um arquivo que diz **como montar tudo**. Ao criar um aplicativo novo, quatro itens já vêm prontos.

> [!analogia] A pasta da viagem
>
> Antes de viajar, você separa uma pasta. O **roteiro** diz por onde começar. Os **ingressos** são a graça da viagem. As **fotos 3x4** ficam num envelope. E há a **reserva da agência**, cheia de códigos, que você não lê, mas sem a qual ninguém embarca. O projeto é essa pasta: cada papel no seu lugar, e um deles é da agência.

```animacao
pasta-da-viagem-sw
```

## O que nasce com o projeto

No Xcode, **File > New > Project** e depois **App**. Ao salvar com o nome MinhaHorta, a pasta fica assim:

```arvore
MinhaHorta/
├── MinhaHorta.xcodeproj  # configurações, cuidadas pelo Xcode
└── MinhaHorta/
    ├── MinhaHortaApp.swift  # onde o aplicativo começa
    ├── ContentView.swift  # a primeira tela
    └── Assets.xcassets  # ícone, cores e imagens
```

## O começo

```swift MinhaHortaApp.swift
import SwiftUI

@main
struct MinhaHortaApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
```

`@main` marca o ponto de partida. `WindowGroup` é a janela do aplicativo, que no iPhone ocupa a tela inteira. Dentro dela vai a primeira tela. Você mexe pouco aqui.

## A primeira tela

```swift ContentView.swift
import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack {
            Image(systemName: "leaf")
            Text("Minha Horta")
        }
        .padding()
    }
}

#Preview {
    ContentView()
}
```

Um desenho de folha em cima, um texto embaixo. O `#Preview` do fim mostra essa tela ao lado do código. Os detalhes vêm em [o que é o SwiftUI](/conceitos/o-que-e-o-swiftui). O nome `ContentView` não é especial, e é bom trocá-lo por algo como `TelaDaHorta` quando o projeto crescer.

## As palavras do Xcode

| Palavra | O que é | No Minha Horta |
| --- | --- | --- |
| **Projeto** | A pasta e as configurações | `MinhaHorta.xcodeproj` |
| **Target** | Um produto que sai do projeto | O aplicativo. Depois, o widget e os testes |
| **Scheme** | A receita: qual target montar e em que modo rodar | `MinhaHorta`, em modo de desenvolvimento |
| **Destino** | Em qual aparelho rodar | Um iPhone simulado |
| **Bundle identifier** | O nome único do aplicativo | `br.com.exemplo.minhahorta` |

O **bundle identifier** costuma ser um endereço de site ao contrário. É por ele que o iPhone e a loja reconhecem o aplicativo. Depois de publicado, **não dá para trocar**: outro identificador é outro aplicativo.

## O arquivo que você não abre

O `.xcodeproj` parece um arquivo e é uma pasta. Dentro dela mora a lista de tudo: targets, opções e pacotes.

Até o Xcode 27.1, essa lista era o `project.pbxproj`, famoso por dar conflito quando duas pessoas mexiam no projeto ao mesmo tempo. A partir do **27.2**, projeto novo usa um arquivo `.xcproj` em **JSON**, mais curto e mais fácil de comparar. Projeto antigo continua como estava, e pode ser convertido no inspetor do projeto.

Outra ajuda: as pastas que você vê no Xcode são as **pastas de verdade** do disco. Criou um arquivo ali, ele entra no projeto, sem precisar ser anotado na lista.

## E o Info.plist?

É a ficha do aplicativo para o sistema: nome, versão, permissões. Em projeto novo você não encontra o arquivo, porque o Xcode o **gera** a partir da aba **Info** do target. Ele só aparece quando você precisa de algo que a aba não oferece.

Um caso que todo mundo encontra: para usar a câmera, é obrigatório escrever ali **o motivo**, na chave `NSCameraUsageDescription`. Sem o texto, o aplicativo é encerrado na hora em que pede a câmera. Veja [permissões](/conceitos/permissoes-e-privacidade-em-swift).

> [!sim] Organize por assunto desde cedo
>
> Uma pasta `Plantas`, outra `Regas`, cada uma com as suas telas e regras. Pastas `Views` e `Models` com quarenta arquivos cada obrigam a pular de um lado para o outro.

> [!nao] Não edite o .xcodeproj no bloco de notas
>
> Uma vírgula fora do lugar, e o projeto não abre. Se um conflito aparecer, prefira resolver pela tela do Xcode.

> [!atencao] O que mandar para o Git
>
> Vai o `.xcodeproj` e todo o código. Ficam de fora as pastas `xcuserdata`, com as preferências da **sua** janela, e a `DerivedData`, com o resultado das compilações. Apagar a `DerivedData` é seguro e resolve muito erro que parece assombração: o Xcode a recria.
