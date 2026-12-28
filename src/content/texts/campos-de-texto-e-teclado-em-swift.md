> [!definicao]
>
> Um **`TextField`** é o campo onde a pessoa digita. Ele recebe um **caminho até o seu estado** (`$nome`): cada letra digitada vai direto para lá. O **foco** diz qual campo está recebendo o teclado agora.

> [!analogia] O nome no copo do café
>
> A atendente pergunta o nome, com a caneta já na mão, e **escreve no copo enquanto você fala**. Se pergunta o telefone, ela espera **números**. Se você é cliente antigo, ela arrisca: “é Joana, não é?”. Terminou uma pergunta, já faz a próxima, sem você precisar apontar para o copo.

```animacao
nome-no-copo-sw
```

## Três campos, um depois do outro

```swift NovaPlanta.swift
struct NovaPlanta: View {
    enum Campo: Hashable { case nome, email, notas }

    @State private var nome = ""
    @State private var email = ""
    @State private var notas = ""
    @FocusState private var campo: Campo?

    var body: some View {
        Form {
            TextField("Nome da planta", text: $nome)
                .focused($campo, equals: .nome)
                .submitLabel(.next)
            TextField("E-mail para lembretes", text: $email)
                .focused($campo, equals: .email)
                .keyboardType(.emailAddress)
                .textContentType(.emailAddress)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .submitLabel(.next)
            TextField("Anotações", text: $notas, axis: .vertical)
                .focused($campo, equals: .notas)
                .lineLimit(3...6)
        }
        .onSubmit {
            campo = campo == .nome ? .email : .notas
        }
        .onAppear { campo = .nome }
        .scrollDismissesKeyboard(.interactively)
    }
}
```

O que cada parte faz:

- **`@FocusState`** guarda o campo ativo. Escrever nele **move** o cursor. Pôr `nil` fecha o teclado.
- **`submitLabel`** troca o texto da tecla de confirmar, e **`onSubmit`** roda quando ela é tocada.
- **`axis: .vertical`** (iOS 16) deixa o campo crescer com o texto, até 6 linhas aqui.
- **`scrollDismissesKeyboard`** (iOS 16) fecha o teclado quando a pessoa rola a tela.

Para textos longos, há o `TextEditor`. Para senhas, o `SecureField`, que mostra bolinhas.

## O teclado que ajuda

| O campo pede | `keyboardType` | `textContentType` |
| --- | --- | --- |
| E-mail | `.emailAddress` | `.emailAddress` |
| Senha já existente | | `.password` |
| Senha nova | | `.newPassword` |
| Código do SMS | `.numberPad` | `.oneTimeCode` |
| Quantidade em litros | `.decimalPad` | |

`textContentType` é o que faz o iPhone oferecer a senha guardada e o código que acabou de chegar. É pouco código e poupa muita digitação.

O teclado numérico não tem tecla de confirmar. Ponha um botão acima dele:

```swift Pronto.swift
.toolbar {
    ToolbarItemGroup(placement: .keyboard) {
        Spacer()
        Button("Pronto") { campo = nil }
    }
}
```

## O número com vírgula

O campo aceita outros tipos, com um formato:

```swift Litros.swift
@State private var litros = 0.5

TextField("Litros", value: $litros, format: .number)
    .keyboardType(.decimalPad)
```

Aqui há uma diferença: o valor só muda quando a pessoa **termina** de editar, e não a cada letra. O formato usa o idioma do aparelho, e isso importa muito:

```swift main.swift
import Foundation

let brasil = FloatingPointFormatStyle<Double>.number.locale(Locale(identifier: "pt_BR"))

for digitado in ["1,5", "1.5", "um"] {
    let lido = try? Double(digitado, format: brasil)
    print(digitado, "->", lido.map { "\($0)" } ?? "não é número")
}
```

```text
1,5 -> 1.5
1.5 -> 1.0
um -> não é número
```

Veja o segundo: em português, o ponto não separa decimais. No nosso ensaio, `1.5` virou **1**, sem erro nenhum. Já `Double("1,5")`, sem formato, devolve `nil` para o jeito brasileiro. Leia sempre com o idioma da pessoa e mostre de volta o que foi entendido.

## Conferir o que chegou

O teclado numérico **não garante** números: dá para colar qualquer texto. A regra fica em uma função comum, fora da tela, onde se testa:

```swift main.swift
import Foundation

func problema(noNome texto: String) -> String? {
    let nome = texto.trimmingCharacters(in: .whitespacesAndNewlines)
    if nome.isEmpty { return "Dê um nome à planta." }
    if nome.count > 40 { return "Use até 40 letras." }
    return nil
}

for texto in ["   ", "Salsa ", String(repeating: "a", count: 41)] {
    print(problema(noNome: texto) ?? "ok")
}
```

```text
Dê um nome à planta.
ok
Use até 40 letras.
```

Mostre o problema **perto do campo**, e depois que a pessoa saiu dele. Reclamar na primeira letra digitada irrita.

> [!sim] Ponha o foco no primeiro campo
>
> Se a tela existe para digitar, abra o teclado sozinha com `@FocusState`. É um toque a menos em cada uso.

> [!nao] Não limite apagando o que a pessoa digita
>
> Cortar o texto no meio atrapalha quem usa acentos, ditado e teclados de outros idiomas. Deixe digitar, avise do limite e desligue o botão de salvar.

> [!atencao] O rótulo some
>
> O texto “Nome da planta” dentro do campo desaparece na primeira letra. Numa ficha com oito campos cheios, ninguém sabe mais qual é qual. Em formulários longos, use `LabeledContent("Nome") { TextField(…) }`, que mantém o nome ao lado.
