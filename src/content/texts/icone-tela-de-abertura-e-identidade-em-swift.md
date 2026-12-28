> [!definicao]
>
> A **identidade** do aplicativo no iPhone tem três peças. O **ícone**, que a pessoa toca. A **tela de abertura** (*launch screen*), que o sistema mostra no instante entre o toque e a primeira tela. E a **cor de destaque** (*accent color*), que marca o que se pode tocar. As duas primeiras são desenhadas pelo **sistema**, antes de o seu código rodar.

> [!analogia] A capa na vitrine
>
> Na vitrine da livraria, o livro tem um segundo para ser reconhecido, de longe, entre cinquenta. A capa boa tem **uma ideia**, e não o resumo da história. Ela precisa funcionar grande no cartaz e pequena na lista. E a primeira página, ao abrir, já é o começo do livro: ninguém põe ali um segundo anúncio da capa.

```animacao
capa-na-vitrine-sw
```

## O ícone em camadas

Desde o iOS 26, o ícone é feito de **camadas**: um fundo e uma ou mais formas na frente. O sistema acrescenta brilho, transparência e sombra, o material [Liquid Glass](/conceitos/liquid-glass-e-o-visual-do-sistema-em-swift), e muda esses efeitos conforme a luz e o tamanho.

Quem monta isso é o **Icon Composer**, que vem com o Xcode (*Xcode > Open Developer Tool > Icon Composer*):

1. No seu programa de desenho, faça cada forma numa camada, numa tela de **1024 por 1024** pontos. O folheto da Minha Horta é uma camada; o vaso é outra.
2. Exporte cada camada em **SVG**, sem fundo, sem sombra, sem brilho e com os textos convertidos em contorno.
3. No Icon Composer, arraste os arquivos, organize em **até quatro grupos** e escolha a cor do fundo.
4. Olhe as variações: clara, escura e de uma cor só.
5. Guarde como `AppIcon` e arraste para o projeto.

Um arquivo só serve para iPhone, iPad, Mac, relógio e a página da loja. Para versões antigas do sistema, o Xcode gera as imagens na compilação.

Quem tem só uma **imagem chapada** ainda pode usá-la no catálogo de imagens. O sistema tenta separar a figura do fundo sozinho, e com desenhos cheios de detalhe o resultado é uma loteria.

## Quatro roupas

A pessoa escolhe, na Tela de Início, como quer **todos** os ícones: padrão, escuro, transparente ou tingido. O sistema gera as versões que você não fornecer. O que ele não faz é salvar um desenho que só se entende pela cor:

```swift main.swift
import Foundation

struct Cor { var r, g, b: Double }

/// Claridade percebida, de 0 (preto) a 1 (branco), pela fórmula da WCAG.
func claridade(_ c: Cor) -> Double {
    func linear(_ v: Double) -> Double {
        let x = v / 255
        return x <= 0.04045 ? x / 12.92 : pow((x + 0.055) / 1.055, 2.4)
    }
    return 0.2126 * linear(c.r) + 0.7152 * linear(c.g) + 0.0722 * linear(c.b)
}
func contraste(_ a: Cor, _ b: Cor) -> Double {
    let (x, y) = (claridade(a), claridade(b))
    return (max(x, y) + 0.05) / (min(x, y) + 0.05)
}

let desenhos = [
    ("folha verde em terra vermelha", Cor(r: 60, g: 140, b: 60), Cor(r: 190, g: 80, b: 60)),
    ("folha clara em verde escuro", Cor(r: 210, g: 240, b: 170), Cor(r: 25, g: 80, b: 45)),
]
for (nome, frente, fundo) in desenhos {
    let c = contraste(frente, fundo)
    print("\(nome): \(c.formatted(.number.precision(.fractionLength(1)))) para 1,", c >= 3 ? "aguenta" : "some sem cor")
}
```

```text
folha verde em terra vermelha: 1.1 para 1, some sem cor
folha clara em verde escuro: 7.5 para 1, aguenta
```

Verde e vermelho parecem opostos, e em uma cor só viram **o mesmo cinza**. O jeito rápido de descobrir é tirar a cor do desenho e olhar de longe.

## O que a Apple recomenda

| Faça | Evite |
| --- | --- |
| Uma ideia, com poucas formas | A tela do aplicativo em miniatura |
| Ilustração de contorno firme | Foto |
| O principal no centro, com folga | Linha muito fina e canto afiado |
| Quadrado inteiro, sem cortar | Cantos já arredondados: o sistema recorta |
| A mesma figura em todas as versões | Trocar o desenho na versão escura |
| Texto só se for a marca | “Novo”, “Grátis”, o nome escrito por extenso |

## A tela de abertura

Todo aplicativo de iPhone precisa de uma. O sistema a mostra **no instante do toque**, com o seu código ainda parado. Ela serve para dar a impressão de que já abriu. Por isso deve parecer a primeira tela **sem o conteúdo**: o mesmo fundo, a barra no mesmo lugar.

Configure no `Info.plist`, com a chave `UILaunchScreen`:

```text Info.plist
<key>UILaunchScreen</key>
<dict>
    <key>UIColorName</key>
    <string>FundoDaAbertura</string>
    <key>UINavigationBar</key>
    <dict/>
    <key>UITabBar</key>
    <dict/>
</dict>
```

`FundoDaAbertura` é uma cor do catálogo, com valores para o tema claro **e** o escuro. As outras duas chaves desenham uma barra em cima e uma embaixo. Num projeto novo, o Xcode já gera a chave sem nada dentro, e a abertura sai com a cor de fundo do sistema: para muitos aplicativos, está pronta.

Nada de texto nela: o que está ali não é traduzido. Nada de código também: não dá para escolher a cor em tempo de execução nem mostrar uma animação.

:::nota E a animação com o logotipo?
Isso é outra coisa, a ***splash screen***: uma tela **sua**, em SwiftUI, depois que o aplicativo abriu. A Apple sugere guardá-la para o começo da apresentação inicial. Em toda abertura, ela só atrasa quem veio anotar uma rega.
:::

## A cor de destaque

O catálogo de imagens tem uma cor chamada `AccentColor`. Ela pinta botões, abas e links em todas as telas, sem código:

```swift BotoesDaHorta.swift
import SwiftUI

struct BotoesDaHorta: View {
    var body: some View {
        VStack(spacing: 16) {
            Button("Regar agora") { }
                .buttonStyle(.borderedProminent)     // usa a AccentColor
            Button("Apagar planta", role: .destructive) { }
                .buttonStyle(.bordered)              // o vermelho do sistema
            Label("Folha", systemImage: "leaf")
                .foregroundStyle(.tint)              // a mesma AccentColor
        }
    }
}
```

Use-a **pouco**: no botão principal da tela, na aba escolhida. Se tudo tem a cor da marca, nada parece tocável. E dê a ela um valor para o tema escuro, conferindo o [contraste](/conceitos/dynamic-type-e-contraste-em-swift) nos dois.

## Ícones alternativos

A pessoa pode escolher outro ícone dentro do aplicativo, como o da estação:

```swift EscolhaDeIcone.swift
import SwiftUI

struct EscolhaDeIcone: View {
    @State private var erro: String?

    var body: some View {
        List {
            Button("Vaso") { trocar(para: nil) }               // nil volta ao principal
            Button("Girassol") { trocar(para: "IconeGirassol") }
            if let erro { Text(erro).foregroundStyle(.secondary) }
        }
        .navigationTitle("Ícone")
    }

    private func trocar(para nome: String?) {
        guard UIApplication.shared.supportsAlternateIcons else { return }
        Task {
            do { try await UIApplication.shared.setAlternateIconName(nome) }
            catch { erro = "Não deu para trocar o ícone." }
        }
    }
}
```

O nome precisa estar no ajuste de compilação *Alternate App Icon Sets*. O sistema avisa a pessoa quando o ícone muda: não dá para trocar escondido. E cada alternativa precisa das suas versões escura, transparente e tingida, e passa pela mesma [revisão](/conceitos/app-store-connect-e-a-revisao-em-swift).

> [!sim] Olhe na pior situação
>
> Tamanho das notificações, papel de parede cheio, a um braço de distância. Se você demora para achar o seu, os outros nem acham.

> [!sim] Marque a versão de teste
>
> Um ícone de outra cor na [homologação](/conceitos/ambientes-e-arquivos-de-configuracao-em-swift) evita apagar a horta errada.

> [!nao] Não ponha logotipo na abertura
>
> As orientações da Apple são diretas: ela não é espaço de marca. E o logotipo ainda pisca quando a tela de verdade entra com outro desenho.

> [!atencao] A abertura fica guardada
>
> O sistema guarda uma imagem dela no aparelho. Se você mudou a cor e nada mudou, apague o aplicativo e instale de novo antes de procurar defeito.
