> [!definicao]
>
> Uma **preview** (prévia) é um trecho de código que diz ao Xcode: “desenhe esta tela aqui do lado”. Ela aparece no **canvas**, o painel à direita do editor, e se atualiza enquanto você digita. Quem a declara é a [macro](/conceitos/macros-em-swift) **`#Preview`**.

> [!analogia] O espelho do provador
>
> Para saber se a roupa serve, ninguém precisa ir a um casamento com ela. Você entra no **provador** e olha no espelho. Experimenta com a calça preta, depois com a clara. Levanta o braço para ver se aperta. Em cinco minutos, viu **cinco situações** que levariam meses para acontecer.

```animacao
espelho-do-provador-sw
```

## A primeira

```swift LinhaDaPlanta.swift
struct LinhaDaPlanta: View {
    let nome: String
    let diasSemRega: Int

    var body: some View {
        HStack {
            Text(nome)
            Spacer()
            Text("\(diasSemRega) dias")
                .foregroundStyle(diasSemRega > 3 ? .red : .secondary)
        }
    }
}

#Preview("Em dia") {
    LinhaDaPlanta(nome: "Salsa", diasSemRega: 1)
}

#Preview("Com sede, nome comprido") {
    LinhaDaPlanta(nome: "Manjericão-roxo-italiano da varanda", diasSemRega: 9)
}
```

Cada `#Preview` vira uma aba no canvas. A segunda é a mais útil: nome longo e situação ruim. É ali que o layout quebra.

## Quando a tela precisa de estado

Uma tela que recebe um [`Binding`](/conceitos/state-e-binding-em-swift) precisa de alguém que guarde o valor. **`@Previewable`** cria esse alguém ali mesmo:

```swift Regador.swift
struct Regador: View {
    @Binding var ml: Int
    var body: some View {
        Stepper("\(ml) ml", value: $ml, in: 0...1_000, step: 50)
    }
}

#Preview {
    @Previewable @State var ml = 200
    Regador(ml: $ml)
}
```

A prévia é viva: os botões do `Stepper` funcionam. `#Preview` e `@Previewable` pedem o iOS 17 ou mais novo.

## Situações, e não uma foto só

Os *traits* mudam o jeito de mostrar. Os [modificadores](/conceitos/modificadores-em-swift) de ambiente simulam o aparelho da pessoa:

```swift Situacoes.swift
#Preview("Só a linha", traits: .sizeThatFitsLayout) {
    LinhaDaPlanta(nome: "Salsa", diasSemRega: 1)
}

#Preview("Deitado", traits: .landscapeLeft) {
    TelaDaHorta()
}

#Preview("Escuro e letra enorme") {
    TelaDaHorta()
        .preferredColorScheme(.dark)
        .dynamicTypeSize(.accessibility3)
}
```

O próprio canvas tem um botão de **variantes**, que mostra lado a lado o claro e o escuro, os tamanhos de letra e as orientações, sem código nenhum.

## Dados de exemplo em um lugar só

Copiar a mesma planta falsa em dez previews cansa. Ponha os exemplos em uma extensão:

```swift Exemplos.swift
struct Planta {
    var nome: String
    var diasSemRega: Int
}

#if DEBUG
extension Planta {
    static let exemplo = Planta(nome: "Salsa", diasSemRega: 1)
    static let comSede = Planta(nome: "Manjericão", diasSemRega: 9)
}

extension [Planta] {
    static let exemplo: [Planta] = [.exemplo, .comSede]
}
#endif
```

O `#if DEBUG` deixa os exemplos fora da versão que vai para a loja. A prévia fica curta: `TelaDaHorta(plantas: .exemplo)`.

Quando várias prévias precisam do mesmo preparo caro, como um banco de mentira, o protocolo `PreviewModifier`, do iOS 18, monta tudo uma vez e reaproveita.

## Não apareceu?

| O que você vê | Provável motivo |
| --- | --- |
| O canvas sumiu | Menu **Editor**, opção **Canvas** |
| Parada, com um botão de retomar | Você mudou algo grande, e ela pausou |
| Erro de compilação | **Qualquer** arquivo do alvo com erro derruba a prévia |
| A prévia cai ao abrir | A tela procura algo que só existe no aplicativo real |

O último é um bom sinal disfarçado. Se a tela só funciona com o banco, a rede e o login ligados, ela depende de coisas demais. Passe os **dados prontos** para ela, e a busca fica em outro lugar.

> [!sim] Faça a prévia do pior dia
>
> Lista vazia, sem internet, nome de quarenta letras, letra gigante. O dia bom você já vê o tempo todo.

> [!nao] Não troque o teste pelo olho
>
> A prévia mostra o **desenho**. Se a conta de dias sem rega está errada, a tela fica linda com o número errado. Conta se testa com [Swift Testing](/conceitos/swift-testing).

> [!atencao] Ela não é o iPhone
>
> A prévia roda no Mac, com a força do Mac. Rolagem travada, câmera, vibração e teclado de verdade só aparecem em um [aparelho](/conceitos/simulador-e-iphone-de-verdade-em-swift). O Xcode pode mostrar a prévia **no** iPhone conectado, escolhido no rodapé do canvas.
