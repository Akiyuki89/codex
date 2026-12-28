> [!definicao]
>
> O **AVFoundation** é o framework de áudio e vídeo da Apple. O **`AVPlayer`** toca arquivos e transmissões. O **`AVAudioRecorder`** grava. E a **`AVAudioSession`**, a sessão de áudio, combina com o sistema como o seu som convive com os outros: a música que já toca, a ligação que chega, o botão de silencioso.

> [!analogia] O rádio ligado com visitas em casa
>
> Você ouve rádio na cozinha. Se chega visita, você **abaixa**. Se toca o telefone, **desliga**, atende e liga de novo depois. Se o bebê dorme, usa **fone**. Ninguém faz isso pelo rádio: é você, que sabe o que é importante em cada hora. No iPhone, quem arbitra é o sistema, e a sessão de áudio é o que você diz a ele: “meu som é música de fundo” ou “meu som é o motivo da visita”.

```animacao
radio-com-visitas-sw
```

## Escolher a categoria

| Categoria | Combina com | No silencioso | A música de fora |
| --- | --- | --- | --- |
| `.ambient` | Sons de botão, jogo leve | Cala | Continua junto |
| `.soloAmbient` | O padrão, sem configurar nada | Cala | Para |
| `.playback` | Vídeo, podcast, aula | **Toca** | Para, a menos que você misture |
| `.playAndRecord` | Ligação, gravação com retorno | Toca | Para |
| `.record` | Só gravar | Não toca nada | Para |

A queixa “o som não sai no iPhone do meu amigo” costuma ser a segunda linha: o aparelho dele está no silencioso, e a categoria é a padrão.

## Tocar um vídeo

A Minha Horta tem aulas curtas, como “podar o manjericão”. O `VideoPlayer` traz os controles, o avanço e a tela cheia:

```swift TelaDaAula.swift
import AVKit
import SwiftUI

struct TelaDaAula: View {
    let endereco: URL
    @State private var tocador: AVPlayer?

    var body: some View {
        VideoPlayer(player: tocador)
            .aspectRatio(16 / 9, contentMode: .fit)
            .task {
                try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .moviePlayback)
                tocador = AVPlayer(url: endereco)
            }
            .onDisappear { tocador?.pause() }
    }
}
```

O `AVPlayer` nasce no `.task`, e não no valor inicial do `@State`: assim ele é criado uma vez, quando a tela aparece. O `pause()` no fim evita a voz que continua falando depois que a tela fechou.

## Mostrar o tempo

O tempo do vídeo chega em segundos. Mostrar “65.4” não ajuda, e a conversão tem casos que derrubam: antes de carregar, a duração é **desconhecida**.

```swift main.swift
func relogio(_ segundos: Double) -> String {
    guard segundos.isFinite, segundos >= 0 else { return "--:--" }
    let total = Int(segundos)
    let (h, m, s) = (total / 3600, total / 60 % 60, total % 60)
    func dois(_ n: Int) -> String { n < 10 ? "0\(n)" : "\(n)" }
    return h > 0 ? "\(h):\(dois(m)):\(dois(s))" : "\(m):\(dois(s))"
}

for tempo in [0, 65.4, 3725, .nan] {
    print(tempo, "->", relogio(tempo))
}
```

```text
0.0 -> 0:00
65.4 -> 1:05
3725.0 -> 1:02:05
nan -> --:--
```

Sem o `guard`, `Int(Double.nan)` **encerra** o aplicativo. É uma falha clássica de tocador próprio.

Para acompanhar o tocador, há dois caminhos. O tradicional é `addPeriodicTimeObserver`, que chama você a cada intervalo. E, desde o iOS 26, o `AVPlayer` pode ser **observável**, como um `@Observable`: ligue `AVPlayer.isObservationEnabled = true` uma vez, na abertura do aplicativo, **antes** de criar qualquer tocador. Mudar depois derruba o programa.

## Gravar uma nota de voz

Com a mão suja de terra, falar é mais fácil que digitar.

```swift Gravador.swift
import AVFAudio
import Observation

@MainActor
@Observable
final class Gravador {
    private(set) var gravando = false
    private(set) var negado = false
    @ObservationIgnored private var aparelho: AVAudioRecorder?

    func comecar(em arquivo: URL) async throws {
        guard await AVAudioApplication.requestRecordPermission() else {
            negado = true
            return
        }
        let sessao = AVAudioSession.sharedInstance()
        try sessao.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker])
        try sessao.setActive(true)

        let formato: [String: Any] = [
            AVFormatIDKey: kAudioFormatMPEG4AAC,
            AVSampleRateKey: 44_100,
            AVNumberOfChannelsKey: 1
        ]
        let novo = try AVAudioRecorder(url: arquivo, settings: formato)
        novo.record()
        aparelho = novo
        gravando = true
    }

    func parar() {
        aparelho?.stop()
        aparelho = nil
        gravando = false
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }
}
```

- **Um canal** basta para voz, e o arquivo fica menor que em estéreo.
- **`.notifyOthersOnDeactivation`** avisa o aplicativo de música que ele pode voltar. Sem isso, a pessoa fica no silêncio e culpa você.
- O motivo vai em `NSMicrophoneUsageDescription`, como em toda [permissão](/conceitos/permissoes-e-privacidade-em-swift).

## Quando o telefone toca

O `AVPlayer` já pausa sozinho numa interrupção. Quem precisa de cuidado é o **estado da sua tela** e a volta. No iOS 27 há avisos novos, mais diretos: a sessão ficou **ativa**, ficou **inativa**, e o sistema **recomenda voltar**.

```swift Interrupcoes.swift
import AVFAudio

func ouvirVoltas(_ retomar: @MainActor () -> Void) async {
    let sessao = AVAudioSession.sharedInstance()
    let avisos = NotificationCenter.default.notifications(
        named: AVAudioSession.resumptionRecommendationNotification,
        object: sessao
    )
    for await aviso in avisos {
        let dados = aviso.userInfo?[AVAudioSession.resumptionContextKey]
        guard let contexto = dados as? AVAudioSession.ResumptionContext else { continue }
        if contexto.recommendation == .shouldResume { await retomar() }
    }
}
```

Antes de tocar de novo, o `retomar` reativa a sessão com `setActive(true)`. Quem ainda atende iOS anterior usa `AVAudioSession.interruptionNotification`, com começo e fim. A regra é a mesma nos dois: volte a tocar só se **estava** tocando antes e se o sistema recomendou.

## Continuar com a tela apagada

Para uma aula em áudio, três passos: categoria `.playback`, a capacidade **Background Modes** com **Audio, AirPlay, and Picture in Picture**, e os dados do que está tocando em `MPNowPlayingInfoCenter`, que aparecem na tela bloqueada. Não ligue isso só para manter o aplicativo vivo: a App Store recusa.

> [!sim] Som curto tem ferramenta curta
>
> Para um clique ou um “plim”, use `.sensoryFeedback`, que também vibra, ou o `AVAudioPlayer` com o arquivo já carregado. O `AVPlayer` foi feito para mídia longa e demora mais para começar.

> [!nao] Não troque a categoria à toa
>
> Quem abre a Minha Horta ouvindo música não quer silêncio só porque a tela tem um vídeo parado. Configure a sessão quando o som for **começar**, e não na abertura do aplicativo.

> [!atencao] Fone desconectado é um pedido
>
> Quando a pessoa tira o fone, o esperado é **parar**, e não passar a aula para o alto-falante no ônibus. O `AVPlayer` faz isso sozinho. Num tocador próprio, observe `AVAudioSession.routeChangeNotification`.
