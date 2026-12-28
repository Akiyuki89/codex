> [!definicao]
>
> Um **modificador** é um método que você chama em uma view para ajustá-la: `.padding()`, `.font(.title)`, `.background(.green)`. Ele **não muda** a view. Ele devolve uma **nova**, com a antiga dentro.

> [!analogia] A meia antes do sapato
>
> Meia e sapato são os mesmos, e a **ordem** decide se você sai de casa ou vira piada. Cada peça **cobre** o que veio antes. Camisa, colete, casaco: quem olha vê o casaco, e o colete está lá dentro. Trocar o casaco não mexe na camisa.

```animacao
meia-antes-do-sapato-sw
```

## A ordem na prática

```swift Ordem.swift
Text("Salsa")
    .padding()
    .background(.green)

Text("Salsa")
    .background(.green)
    .padding()
```

O primeiro é um texto **com folga** sobre um retângulo verde, como um botão. O segundo tem o verde **colado** nas letras, e a folga, sem cor, por fora.

## Ver os embrulhos

O embrulho é literal, e está no **tipo**. Este modelo em Swift comum faz o mesmo que o SwiftUI:

```swift main.swift
protocol Peca { var largura: Int { get } }

struct Texto: Peca { let largura: Int }
struct ComFolga<Dentro: Peca>: Peca {
    let dentro: Dentro
    var largura: Int { dentro.largura + 32 }
}
struct ComFundo<Dentro: Peca>: Peca {
    let dentro: Dentro
    var largura: Int { dentro.largura }
    var pintado: Int { dentro.largura }
}

extension Peca {
    func folga() -> ComFolga<Self> { ComFolga(dentro: self) }
    func fundo() -> ComFundo<Self> { ComFundo(dentro: self) }
}

let botao = Texto(largura: 40).folga().fundo()
let colado = Texto(largura: 40).fundo().folga()

print(type(of: botao), "pinta", botao.pintado, "de", botao.largura)
print(type(of: colado), "pinta", colado.dentro.pintado, "de", colado.largura)
```

```text
ComFundo<ComFolga<Texto>> pinta 72 de 72
ComFolga<ComFundo<Texto>> pinta 40 de 72
```

As duas peças ocupam 72 pontos. A primeira pinta os 72, e a segunda pinta só os 40 do texto. Leia o código de cima para baixo e pense **de dentro para fora**.

Isso explica também por que `.frame` antes do `.background` faz o fundo crescer, e depois dele, não.

## O frame não estica nada

`.frame(width: 200)` não muda o tamanho do filho. Ele põe em volta uma **caixa invisível** de 200 pontos, com o filho no centro. Um `Text` de 40 continua com 40.

```swift Caixa.swift
Text("Salsa")
    .frame(width: 200, height: 60, alignment: .leading)
    .border(.gray)
```

O `.border` por fora é o melhor jeito de **enxergar** a caixa. Ponha, olhe, tire.

## Os que descem para os filhos

Alguns modificadores valem para tudo o que está dentro:

```swift Heranca.swift
VStack(alignment: .leading) {
    Text("Salsa").font(.title)
    Text("Regada ontem")
    Text("Sol da manhã")
}
.font(.subheadline)
.foregroundStyle(.secondary)
```

O título fica com a **própria** fonte: o ajuste mais perto ganha. Os outros dois recebem o da pilha. `.disabled`, `.tint`, `.buttonStyle` e `.font` funcionam assim. Já `.padding`, `.background` e `.frame` valem para a peça inteira, uma vez.

## Mudar conforme a situação

Prefira trocar **o valor**:

```swift Condicao.swift
LinhaDaPlanta(planta: planta)
    .opacity(planta.arquivada ? 0.4 : 1)
    .background(planta.temSede ? Color.orange.opacity(0.2) : .clear)
```

A alternativa, um `if` com a view modificada de um lado e a view crua do outro, cria **duas views diferentes**. Ao trocar, o SwiftUI apaga uma e cria a outra. A animação pula, e o que estava digitado ali dentro some. O motivo está em [Identidade das views](/conceitos/identidade-das-views-em-swift).

## Nomes que mudaram

Código de alguns anos atrás ainda aparece em buscas. Estes dois estão obsoletos:

| Antes | Hoje |
| --- | --- |
| `.foregroundColor(.red)` | `.foregroundStyle(.red)` |
| `.cornerRadius(12)` | `.clipShape(.rect(cornerRadius: 12))` |

> [!sim] Pinte de borda quando não entender
>
> `.border(.red)` em dois pontos da cadeia mostra, na hora, qual caixa tem qual tamanho. É mais rápido que adivinhar.

> [!nao] Não repita a mesma cadeia em dez telas
>
> Três modificadores iguais em dez lugares viram dez versões diferentes em seis meses. Junte-os em um [modificador próprio](/conceitos/modificadores-proprios-em-swift).

> [!atencao] Dois paddings somam
>
> `.padding(8).padding(8)` dá 16, porque são dois embrulhos. Já com `.font`, o segundo por fora **não** troca nada, porque o de dentro está mais perto. Um soma, o outro perde: depende de o modificador embrulhar ou descer.
