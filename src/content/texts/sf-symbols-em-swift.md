> [!definicao]
>
> **SF Symbols** é a coleção de ícones da Apple, com **mais de 7.000** desenhos. Você os usa pelo nome: `Image(systemName: "drop.fill")`. Eles se comportam como **letras**: crescem com a fonte, engrossam com o negrito e se alinham ao texto.

> [!analogia] As placas de trânsito
>
> Você nunca dirigiu naquela cidade e entende todas as placas. **O mesmo desenho** quer dizer a mesma coisa em qualquer rua. Alguém já pensou no tamanho, na cor e em como ler de longe. Se cada prefeitura inventasse a sua placa de “pare”, haveria mais batidas. Um ícone conhecido poupa a pessoa de adivinhar.

```animacao
placas-de-transito-sw
```

## Usar

```swift Icones.swift
Label("Regar", systemImage: "drop.fill")

HStack {
    Image(systemName: "sun.max")
    Text("Sol pleno")
}
.font(.title3.bold())
```

O ícone recebeu a **mesma fonte** do texto, e o negrito também. Por isso, o tamanho se ajusta com `.font`, e não com `.resizable()`. Para um pouco maior ou menor que a letra ao lado, há `.imageScale(.large)`.

Os nomes seguem uma lógica de pontos: `bell`, `bell.fill` (cheio), `bell.slash` (cortado), `bell.circle` (dentro de um círculo). Para achar o nome, baixe o aplicativo **SF Symbols**, gratuito, no site da Apple.

## Nome errado não avisa

O nome é um texto comum, e o compilador não o confere. Um nome que não existe mostra um **espaço vazio**. Junte os que você usa em um lugar:

```swift Icone.swift
enum Icone: String, CaseIterable {
    case regar = "drop.fill"
    case sol = "sun.max"
    case alerta = "exclamationmark.triangle"
}
```

Assim, a tela escreve `Image(systemName: Icone.regar.rawValue)`, e um teste pode passar por `Icone.allCases` e conferir cada um com `UIImage(systemName:)`, que devolve `nil` para nome desconhecido.

Atenção à **idade** do ícone: cada versão do sistema traz novos. Um símbolo do iOS 27 não aparece no iOS 26. O aplicativo SF Symbols mostra desde quando cada um existe.

## Quatro formas de colorir

```swift Cores.swift
Image(systemName: "cloud.sun.rain.fill")
    .symbolRenderingMode(.palette)
    .foregroundStyle(.gray, .yellow, .blue)
```

| Modo | O que faz |
| --- | --- |
| `.monochrome` | Uma cor só |
| `.hierarchical` | Uma cor, mais clara nas partes de trás |
| `.palette` | Uma cor sua para cada camada |
| `.multicolor` | As cores próprias do símbolo |

## Um ícone que mostra quanto

Alguns símbolos têm partes que se acendem conforme um valor, de 0 a 1, desde o iOS 16:

```swift Sinal.swift
Image(systemName: "wifi", variableValue: sensor.sinal)
    .accessibilityLabel("Sinal do sensor")
```

## Ícones que reagem

```swift Efeitos.swift
struct BotaoRegar: View {
    @State private var regas = 0
    @State private var avisar = false

    var body: some View {
        Button("Regar", systemImage: "drop.fill") { regas += 1 }
            .symbolEffect(.bounce, value: regas)

        Button("Avisar", systemImage: avisar ? "bell.fill" : "bell.slash") {
            avisar.toggle()
        }
        .contentTransition(.symbolEffect(.replace))
    }
}
```

- `.symbolEffect(.bounce, value:)` faz o ícone **pular** cada vez que o valor muda.
- `.contentTransition(.symbolEffect(.replace))` troca um desenho pelo outro com movimento.

Os dois são do iOS 17. Movimento sem motivo cansa: use para confirmar um toque ou mostrar uma mudança.

> [!sim] Ponha texto junto quando houver dúvida
>
> Uma gota é clara em um aplicativo de plantas. Uma caixa com uma seta pode ser enviar, exportar ou arquivar. `Label` resolve com uma palavra.

> [!nao] Não use como a sua marca
>
> Os termos da Apple proíbem os símbolos, e desenhos parecidos demais, em **ícone do aplicativo, logotipo** ou marca registrada. No Android ou em um site, eles também não são de uso livre: leia a licença.

> [!atencao] O desenho pode mudar sozinho
>
> O ícone vem **do sistema**, e não do seu aplicativo. Numa versão nova do iOS, a Apple pode redesenhá-lo, e a sua tela muda sem você publicar nada. Quando o desenho precisa ser sempre o mesmo, ponha uma imagem sua no catálogo.
