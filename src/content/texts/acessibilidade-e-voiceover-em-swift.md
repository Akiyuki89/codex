> [!definicao]
>
> O **VoiceOver** é o leitor de tela do iPhone. Quem não vê desliza o dedo de um elemento para o outro, e ele **fala** cada um: “Manjericão, botão”. Dois toques ativam. **Acessibilidade** é deixar o aplicativo usável para todos, inclusive assim, sem olhar.

> [!analogia] O futebol pelo rádio
>
> No estádio, você vê. No rádio, alguém **conta**. O bom narrador não diz “um homem de camisa azul mexeu a perna”. Diz “**Marta, livre, na entrada da área**”: quem, como, onde. Não descreve a grama nem lê as placas de anúncio. E, se ele se cala no pênalti, o ouvinte perde o jogo, com o estádio inteiro gritando.

```animacao
narrador-no-radio-sw
```

## O que já vem pronto

`Text`, `Button`, `Toggle`, `List`: tudo isso já fala. O SwiftUI monta para cada tela uma segunda versão, invisível, a **árvore de acessibilidade**. Cada elemento dela tem quatro informações:

| Informação | Responde | Exemplo |
| --- | --- | --- |
| **Rótulo** (*label*) | O que é? | “Umidade” |
| **Valor** (*value*) | Como está? | “40 por cento” |
| **Características** (*traits*) | Que tipo de coisa é? | “botão”, “selecionado”, “cabeçalho” |
| **Dica** (*hint*) | O que acontece se eu tocar? | “Registra uma rega agora” |

O seu trabalho começa onde há desenho no lugar de palavras.

## Uma linha da lista, antes

```swift Antes.swift
import SwiftUI

struct LinhaAntes: View {
    let planta: Planta
    let regar: () -> Void

    var body: some View {
        HStack {
            Image(planta.foto)
            VStack(alignment: .leading) {
                Text(planta.nome)
                Text(planta.lugar)
            }
            Circle().fill(planta.atrasada ? .red : .green).frame(width: 10)
            Image(systemName: "drop.fill").onTapGesture(perform: regar)
        }
    }
}
```

Quem vê entende num relance. Quem ouve recebe: “manjericao_foto_2, imagem”. “Manjericão”. “Varanda”. “Gota, imagem”. Três problemas:

- São **quatro paradas** por planta. Numa lista de trinta, mais de cem.
- A bolinha vermelha, que é a informação mais importante, **não fala nada**.
- A gota não diz que é um botão, porque não é: `onTapGesture` não avisa ninguém.

## A mesma linha, depois

```swift Depois.swift
import SwiftUI

struct LinhaDaPlanta: View {
    let planta: Planta
    let regar: () -> Void

    var body: some View {
        HStack {
            Image(decorative: planta.foto)
            VStack(alignment: .leading) {
                Text(planta.nome)
                Text(planta.lugar)
            }
            Circle().fill(planta.atrasada ? .red : .green).frame(width: 10)
            Button("Regar", systemImage: "drop.fill", action: regar).labelStyle(.iconOnly)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(planta.nome), \(planta.lugar)")
        .accessibilityValue(planta.situacaoFalada)
        .accessibilityAction(named: "Regar", regar)
    }
}
```

- **`accessibilityElement(children: .ignore)`** transforma a linha numa parada só, e a frase passa a ser a que você escreve. Com `.combine`, o SwiftUI junta os textos sozinho, e basta em linhas mais simples.
- **`accessibilityValue`** diz em palavras o que a cor dizia.
- **`accessibilityAction(named:)`** guarda o botão num menu da linha. Com o dedo na planta, a pessoa desliza para cima ou para baixo e ouve “Regar”. É como o VoiceOver oferece ações sem criar mais paradas.
- **`Image(decorative:)`** avisa que a foto é enfeite.

## A frase é uma regra, e se testa

O texto falado merece uma função, fora da tela, com seus casos:

```swift Falada.swift
struct Planta { var nome: String; var lugar: String; var foto = ""; var diasParaRegar: Int }

extension Planta {
    var atrasada: Bool { diasParaRegar < 0 }

    var situacaoFalada: String {
        switch diasParaRegar {
        case ..<(-1): "rega atrasada \(-diasParaRegar) dias"
        case -1: "rega atrasada um dia"
        case 0: "regar hoje"
        case 1: "regar amanhã"
        default: "regar em \(diasParaRegar) dias"
        }
    }
}
```

```swift main.swift
for dias in [-3, -1, 0, 1, 5] {
    let planta = Planta(nome: "Manjericão", lugar: "varanda", diasParaRegar: dias)
    print("\(planta.nome), \(planta.lugar). \(planta.situacaoFalada).")
}
```

```text
Manjericão, varanda. rega atrasada 3 dias.
Manjericão, varanda. rega atrasada um dia.
Manjericão, varanda. regar hoje.
Manjericão, varanda. regar amanhã.
Manjericão, varanda. regar em 5 dias.
```

Leia em voz alta. Se soar como gente falando, está bom. “Status: -3d” ninguém fala.

## Controles desenhados à mão

Um regador que a pessoa arrasta para escolher a quantidade é mudo para o VoiceOver. Diga que ele é **ajustável**, e a pessoa muda o valor deslizando para cima e para baixo:

```swift Regador.swift
import SwiftUI

struct Regador: View {
    @Binding var ml: Int

    var body: some View {
        DesenhoDoRegador(cheio: Double(ml) / 1000)
            .gesture(DragGesture().onChanged { ml = quantidade(em: $0.location) })
            .accessibilityElement()
            .accessibilityLabel("Quantidade de água")
            .accessibilityValue("\(ml) mililitros")
            .accessibilityAdjustableAction { direcao in
                switch direcao {
                case .increment: ml = min(ml + 50, 1000)
                case .decrement: ml = max(ml - 50, 0)
                @unknown default: break
                }
            }
    }
}
```

Se já existe um controle pronto que faz o mesmo, há um atalho: `.accessibilityRepresentation { Slider(…) }`. Para quem ouve, o seu desenho **é** um `Slider`.

## Avisar o que mudou

A pessoa registrou uma rega, e um aviso verde aparece no topo. Quem não olha não sabe. Anuncie:

```swift Anuncio.swift
import Accessibility

func avisarRega(_ planta: Planta) {
    AccessibilityNotification.Announcement("Rega de \(planta.nome) registrada").post()
}
```

E, quando um campo tem erro, leve o foco até ele com `@AccessibilityFocusState`. Senão, a pessoa ouve “erro” e precisa procurar onde.

## Não é só para o VoiceOver

O **Controle por Voz** usa os mesmos rótulos: a pessoa diz “tocar em Regar”. Se o rótulo é “gota.preenchida”, ela não adivinha. O **Controle Assistivo**, para quem usa um botão físico, percorre a mesma árvore. Um trabalho, três públicos.

> [!sim] Teste de olhos fechados
>
> Ajustes > Acessibilidade > VoiceOver. No atalho de acessibilidade, três cliques no botão lateral ligam e desligam. Registre uma rega sem olhar. Os defeitos aparecem no primeiro minuto.

> [!nao] Não escreva “botão” no rótulo
>
> O VoiceOver já diz o tipo. “Botão regar” vira “botão regar, botão”.

> [!atencao] Rótulo não é legenda
>
> Uma descrição de quatro frases em cada linha cansa mais do que ajuda. Diga o que diferencia esta das outras. O detalhe fica para quem entrar.
