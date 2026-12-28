> [!definicao]
>
> Um **App Clip** é uma parte pequena do seu aplicativo que abre **na hora**, sem passar pela App Store. A pessoa aponta a câmera para um código, toca num cartão e já está usando. Depois de um tempo sem uso, o sistema o apaga sozinho. Ele não aparece na Tela de Início.

> [!analogia] A amostra grátis no mercado
>
> No corredor do mercado, a moça oferece um **cubinho de queijo** no palito. Você não precisa de carrinho nem de cadastro. Prova, gosta ou não, e segue. A amostra tem o **mesmo gosto** do queijo inteiro, que está ali na prateleira para quem quiser levar. Ninguém oferece uma fatia de um quilo como amostra, e ninguém pede o seu CPF pelo cubinho.

```animacao
amostra-no-corredor-sw
```

## A tarefa certa

A horta comunitária do bairro tem uma etiqueta em cada canteiro. Quem passa quer uma coisa: **avisar que regou**.

| Boa tarefa para o Clip | Fica no aplicativo completo |
| --- | --- |
| Marcar a rega deste canteiro | Cadastrar plantas |
| Ver o que é esta planta | Histórico e gráficos |
| Pagar uma muda na feira | Conta, ajustes, assinatura |

Se a tarefa precisa de uma tela de boas-vindas, ela não é de App Clip.

## Como ele abre

Tudo começa num **endereço**, como `https://minhahorta.example/canteiros/12`:

| Porta | Observação |
| --- | --- |
| Código de App Clip | O desenho redondo da Apple, que a câmera lê. Alguns também têm NFC |
| [QR Code ou etiqueta NFC](/conceitos/nfc-e-qr-code-em-swift) | Qualquer etiqueta com o endereço |
| Faixa no Safari e cartão no Mensagens | No seu site |
| Ficha do lugar no Mapas | Para lojas e pontos físicos |

O endereço é cadastrado no App Store Connect, com título, foto e o texto do botão. O App Clip precisa entender **o endereço**, e a função certa é a mesma dos dois lados:

```swift main.swift
import Foundation

enum Destino: Equatable {
    case canteiro(Int)
    case inicio
}

func destino(de endereco: URL) -> Destino? {
    guard endereco.host() == "minhahorta.example" else { return nil }
    let partes = endereco.pathComponents.filter { $0 != "/" }
    switch (partes.first, partes.dropFirst().first.flatMap { Int($0) }) {
    case ("canteiros", let numero?) where numero > 0: return .canteiro(numero)
    default: return .inicio
    }
}

for texto in ["canteiros/12", "canteiros/12?origem=placa", "canteiros/abc", ""] {
    let endereco = URL(string: "https://minhahorta.example/" + texto)!
    print(texto.isEmpty ? "(só o site)" : texto, "->", destino(de: endereco).map { "\($0)" } ?? "nada")
}
```

```text
canteiros/12 -> canteiro(12)
canteiros/12?origem=placa -> canteiro(12)
canteiros/abc -> inicio
(só o site) -> inicio
```

O último caso é obrigatório: o Clip pode ser aberto só com o domínio. Mostre algo útil, como a lista de canteiros próximos, e nunca uma tela de erro.

## O alvo

No Xcode, crie um alvo **App Clip**. É um aplicativo como outro qualquer, com o seu `@main`:

```swift ClipDaHorta.swift
import SwiftUI

@main
struct ClipDaHorta: App {
    @State private var canteiro: Int?

    var body: some Scene {
        WindowGroup {
            Group {
                if let canteiro {
                    MarcarRegaDoCanteiro(numero: canteiro)
                } else {
                    CanteirosProximos()
                }
            }
            .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { atividade in
                guard let endereco = atividade.webpageURL else { return }
                if case .canteiro(let numero) = destino(de: endereco) { canteiro = numero }
            }
        }
    }
}
```

O código em comum, como `destino(de:)` e a tela de marcar rega, fica num pacote usado pelos dois alvos. Isso é mais que organização: quando a pessoa instala o completo, **ele** passa a receber os endereços no lugar do Clip, e precisa fazer pelo menos o mesmo.

## O tamanho

O limite é do arquivo **descomprimido**, e varia com a versão mínima:

| O Clip atende | Limite |
| --- | --- |
| iOS 15 ou anterior | 10 MB |
| iOS 16 | 15 MB |
| Só iOS 27.3 em diante | 25 MB |
| iOS 17 em diante, só com abertura **digital**, como site e busca | 100 MB |

Um Clip de etiqueta na rua fica com os limites menores, porque ali a rede costuma ser ruim. Para medir, exporte o Clip pelo Xcode com **App Thinning** e leia o arquivo `App Thinning Size Report.txt`. As suspeitas de sempre: imagens grandes e uma biblioteca inteira usada por uma função.

## O que não funciona lá dentro

| Falta | Alternativa |
| --- | --- |
| HealthKit, Core Motion, App Intents, tarefas em segundo plano | Deixe para o completo |
| Face ID | O código do aparelho ou o Touch ID |
| Localização contínua | Só durante o uso, e a permissão se apaga de madrugada |
| Gravar no CloudKit | Lê o banco público, do iOS 16 em diante. Para gravar, a sua API |
| Rastrear a pessoa | Não é permitido |

Cuidado: a maioria desses **compila** sem reclamar e só devolve vazio na hora de usar.

Se precisar saber que a pessoa está **mesmo** no canteiro, e não com uma foto da etiqueta em casa, `APActivationPayload` responde se o aparelho está na região esperada, sem pedir a localização dela.

## A passagem para o completo

A pessoa gostou. O Clip oferece o aplicativo, **depois** da tarefa feita:

```swift Agradecer.swift
import StoreKit
import SwiftUI

struct Agradecer: View {
    let canteiro: Int
    @State private var oferecer = false

    var body: some View {
        ContentUnavailableView("Canteiro \(canteiro) regado", systemImage: "checkmark.circle",
                               description: Text("Obrigado por cuidar da horta do bairro."))
            .task {
                UserDefaults(suiteName: "group.br.minhahorta")?.set(canteiro, forKey: "ultimoCanteiro")
                try? await Task.sleep(for: .seconds(1))
                oferecer = true
            }
            .appStoreOverlay(isPresented: $oferecer) {
                SKOverlay.AppClipConfiguration(position: .bottom)
            }
    }
}
```

Ao instalar, o completo **substitui** o Clip. O que estava no App Group continua lá, e o completo abre já com o canteiro 12 na tela. Um token de login pode ir pelo Keychain, e quem entrou com a [conta da Apple](/conceitos/entrar-com-a-apple-em-swift) não precisa entrar de novo.

> [!sim] Pague sem cadastro
>
> Numa feira, o Clip com [Apple Pay](/conceitos/apple-pay-em-swift) resolve tudo: a etiqueta abre o produto, o rosto confirma, e o endereço já vem junto. Nenhum formulário.

> [!nao] Não é um anúncio
>
> Um Clip que só mostra “instale o aplicativo” é recusado, e publicidade dentro dele também. Ele entrega algo completo, mesmo para quem nunca vai instalar.

> [!atencao] Teste sem publicar
>
> No esquema do alvo, preencha a variável `_XCAppClipURL` com o endereço, e o Xcode abre o Clip como se a etiqueta tivesse sido lida. No aparelho, os ajustes de desenvolvedor têm **experiências locais**, que ligam um endereço a um Clip ainda não publicado.
