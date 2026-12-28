> [!definicao]
>
> **`Text`** mostra texto. **`Image`** mostra uma figura. **`Button`** faz algo ao ser tocado. São *views*, os pedaços com que se monta uma tela no [SwiftUI](/conceitos/o-que-e-o-swiftui).

> [!analogia] A frente da loja
>
> Toda loja tem a **placa** com o nome, a **vitrine** com uma foto bonita e a **campainha** na porta. A placa só informa. A vitrine tem uma **moldura**: um pôster grande demais precisa ser ajustado para caber. E a campainha pode ter a cara que você quiser, um botão, um sino, uma corda. O que importa é **o que acontece** quando alguém a toca.

```animacao
frente-da-loja-sw
```

## Text

```swift Textos.swift
VStack(alignment: .leading) {
    Text("Manjericão")
        .font(.title2)
        .bold()
    Text("Gosta de **sol pleno** e solo úmido.")
    Text("\(altura) cm")
        .monospacedDigit()
        .foregroundStyle(.secondary)
}
```

- `.font(.title2)` usa um **estilo**, e não um tamanho fixo. A letra cresce se a pessoa [aumentou o texto](/conceitos/dynamic-type-e-contraste-em-swift) no aparelho.
- Um texto escrito direto no código aceita Markdown: o `**` vira negrito.
- `monospacedDigit` dá a mesma largura a todos os números. Sem ele, um contador treme ao mudar.

Texto que não cabe **quebra a linha**. Para limitar, use `.lineLimit(2)`, e o resto vira reticências.

## Image

A imagem pode vir do catálogo do projeto ou dos [símbolos do sistema](/conceitos/sf-symbols-em-swift):

```swift Imagens.swift
Image("horta-na-varanda")
    .resizable()
    .scaledToFill()
    .frame(height: 180)
    .clipShape(.rect(cornerRadius: 16))

Image(systemName: "leaf.fill")
    .font(.title)
    .foregroundStyle(.green)
```

O tropeço de todo mundo: sem **`resizable()`**, a foto aparece **no tamanho original**, ignora o `frame` e transborda. Depois dele, escolha:

| Modificador | A foto |
| --- | --- |
| `scaledToFit()` | Aparece inteira, com sobra dos lados |
| `scaledToFill()` | Enche tudo, com corte. Peça `clipShape` depois |
| Nenhum dos dois | Estica e deforma |

A conta por trás dos dois primeiros é a mesma, e só muda quem ganha:

```swift main.swift
let foto = (largura: 4000.0, altura: 3000.0)
let espaco = (largura: 360.0, altura: 180.0)

let porLargura = espaco.largura / foto.largura
let porAltura = espaco.altura / foto.altura

for (nome, escala) in [("fit", min(porLargura, porAltura)), ("fill", max(porLargura, porAltura))] {
    print(nome, Int(foto.largura * escala), "x", Int(foto.altura * escala))
}
```

```text
fit 240 x 180
fill 360 x 270
```

No `fit`, a foto fica dentro dos 180 de altura e sobra largura. No `fill`, ela passa de 180, e o resto é cortado.

## Button

```swift Botoes.swift
Button("Regar agora") { regar() }
    .buttonStyle(.borderedProminent)

Button("Apagar planta", role: .destructive) { apagar() }

Button {
    regar()
} label: {
    Label("Regar", systemImage: "drop.fill")
        .padding(12)
}
```

A segunda forma aceita **qualquer view** no `label`. O `role` diz a **função** do botão. O sistema escolhe a cor e a posição que as pessoas já conhecem.

`Label` guarda texto e ícone juntos. Numa barra, o sistema pode mostrar só o ícone, e o texto continua sendo lido em voz alta para quem não enxerga.

## Estilos prontos

`.plain`, `.bordered`, `.borderedProminent` e, a partir do iOS 26, `.glass` e `.glassProminent`, no visual [Liquid Glass](/conceitos/liquid-glass-e-o-visual-do-sistema-em-swift). Use **um** destaque por tela. Dois botões gritando não dizem qual é o principal.

> [!sim] Deixe a área de toque com 44 por 44 pontos
>
> É a recomendação da Apple. Um ícone de 20 pontos precisa de respiro em volta: `padding` **dentro** do `label`, para a folga também aceitar o toque.

> [!nao] Não use onTapGesture para fazer um botão
>
> Um `Text` com toque parece um botão e não é. Ele não afunda, não é anunciado como botão pelo leitor de tela e não responde ao teclado. Use `Button` com `.buttonStyle(.plain)`.

> [!atencao] Texto de variável não é traduzido
>
> `Text("Regar")` procura a tradução. `Text(nome)`, com uma `String` sua, mostra o texto **como está**, e nem o `**` vira negrito. É o certo para dados. Se o conteúdo é da interface, veja [String Catalogs](/conceitos/traducao-com-string-catalogs-em-swift).
