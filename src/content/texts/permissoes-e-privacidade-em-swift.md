> [!definicao]
>
> O iPhone protege a câmera, o microfone, a localização, as fotos, os contatos e outros dados. Para usá-los, o aplicativo pede **permissão**, e quem mostra a pergunta é o **sistema**. A resposta pode mudar a qualquer momento, nos Ajustes.

> [!analogia] A visita que pede licença no quarto
>
> Uma visita educada não sai abrindo portas. Ela fica na sala, e só quando precisa diz: “posso entrar no quarto para **buscar o casaco**?”. O motivo vem junto. Se alguém tocasse a campainha já perguntando “posso ver o quarto, a gaveta e o cofre?”, você fecharia a porta. E, depois de um **não**, a visita não pergunta de novo a cada cinco minutos: ela pede que você traga o casaco.

```animacao
licenca-no-quarto-sw
```

## O texto do motivo

Antes do código, vem o motivo, em português claro. No Xcode 27, ele é preenchido em **Signing & Capabilities**: botão **+**, escolha do recurso e o texto. Por baixo, vira uma chave no `Info.plist`:

| Recurso | Chave |
| --- | --- |
| Câmera | `NSCameraUsageDescription` |
| Microfone | `NSMicrophoneUsageDescription` |
| Localização com o aplicativo aberto | `NSLocationWhenInUseUsageDescription` |
| Fotos, leitura completa | `NSPhotoLibraryUsageDescription` |
| Face ID | `NSFaceIDUsageDescription` |
| Bluetooth | `NSBluetoothAlwaysUsageDescription` |

**Sem o texto, o acesso falha, e o aplicativo pode fechar na hora.** A loja também recusa o envio. É a causa mais comum de “funciona tudo, menos quando abro a câmera”.

| Texto fraco | Texto bom |
| --- | --- |
| “O app precisa da câmera.” | “Para fotografar suas plantas e acompanhar o crescimento.” |
| “Melhorar sua experiência.” | “Para mostrar a previsão de chuva no seu bairro.” |

## Os quatro estados

Quase todo recurso segue o mesmo desenho:

| Estado | Quer dizer | O que fazer |
| --- | --- | --- |
| Não perguntado | A pessoa nunca viu a pergunta | Pedir, na hora certa |
| Autorizado | Pode usar | Usar |
| Negado | Ela disse não | Explicar e oferecer os Ajustes |
| Restrito | Controle dos pais ou da empresa | Seguir sem o recurso |

A decisão é uma regra, e cabe em Swift comum:

```swift main.swift
enum Permissao { case naoPerguntado, autorizado, limitado, negado, restrito }

enum Passo: Equatable {
    case pedirAoSistema
    case abrir
    case abrirComAviso(String)
    case mostrarAjustes
    case esconder
}

func proximoPasso(_ permissao: Permissao) -> Passo {
    switch permissao {
    case .naoPerguntado: .pedirAoSistema
    case .autorizado: .abrir
    case .limitado: .abrirComAviso("Você liberou só algumas fotos.")
    case .negado: .mostrarAjustes
    case .restrito: .esconder
    }
}

for estado in [Permissao.naoPerguntado, .autorizado, .limitado, .negado, .restrito] {
    print(estado, "->", proximoPasso(estado))
}
```

```text
naoPerguntado -> pedirAoSistema
autorizado -> abrir
limitado -> abrirComAviso("Você liberou só algumas fotos.")
negado -> mostrarAjustes
restrito -> esconder
```

## Com a câmera

```swift BotaoDaCamera.swift
import AVFoundation
import SwiftUI

struct BotaoDaCamera: View {
    @State private var abrindo = false
    @State private var negada = false
    @Environment(\.openURL) private var abrirEndereco

    var body: some View {
        Button("Fotografar", systemImage: "camera") {
            Task { await tentar() }
        }
        .fullScreenCover(isPresented: $abrindo) { TelaDaCamera() }
        .alert("A câmera está desligada para a Minha Horta", isPresented: $negada) {
            Button("Abrir Ajustes") {
                if let ajustes = URL(string: UIApplication.openSettingsURLString) {
                    abrirEndereco(ajustes)
                }
            }
            Button("Agora não", role: .cancel) { }
        } message: {
            Text("Você ainda pode escolher uma foto já tirada.")
        }
    }

    private func tentar() async {
        switch AVCaptureDevice.authorizationStatus(for: .video) {
        case .authorized: abrindo = true
        case .notDetermined: abrindo = await AVCaptureDevice.requestAccess(for: .video)
        default: negada = true
        }
    }
}
```

O pedido só acontece **no toque**. A pessoa quer fotografar, vê a pergunta e entende por quê. Repare também no alerta: ele diz o que houve, dá o caminho e oferece uma **alternativa**.

Uma segunda chamada a `requestAccess`, depois de um não, **não mostra nada**. Ela só devolve `false`.

## Explicar antes de pedir

A pergunta do sistema aparece uma vez. Se o motivo não é óbvio, mostre antes uma tela sua: “Quer que a gente avise no dia da rega?”, com um botão **Continuar**. Só então chame o sistema. Quem não estava pronto adia, e a única chance não se gasta. Um cuidado: essa tela leva **sempre** à pergunta do sistema. A Apple recusa telas que imitam o alerta ou que oferecem um “não” disfarçado.

## Precisa mesmo?

| Quer | Em vez de pedir | Use |
| --- | --- | --- |
| Uma foto da galeria | Acesso a todas as fotos | [`PhotosPicker`](/conceitos/camera-e-fotos-em-swift), sem pergunta |
| Onde a pessoa está, uma vez | Localização contínua | `LocationButton`, que libera uma vez |
| Um documento | Acesso a arquivos | `.fileImporter` |
| Avisar sem barulho | Notificação plena | [Autorização provisória](/conceitos/notificacoes-em-swift) |

O pedido que não existe nunca é negado.

> [!sim] Confira o estado a cada volta
>
> A pessoa pode ir aos Ajustes e mudar tudo. Não guarde a resposta no `UserDefaults`. Pergunte ao sistema quando a tela aparece.

> [!nao] Não peça tudo na primeira abertura
>
> Câmera, localização e avisos em fila, antes de mostrar o que o aplicativo faz, rendem três nãos. E cada não é difícil de desfazer.

> [!atencao] Existe o meio-termo
>
> Nas fotos, a pessoa pode liberar **só algumas**. Na localização, pode dar só a região **aproximada**. Trate os dois como sucesso parcial. Um aplicativo que insiste no acesso completo parece ter algo a esconder.
