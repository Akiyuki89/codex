> [!definicao]
>
> **`UserDefaults`** é um pequeno guarda-preferências que todo aplicativo tem. Cada item é um **nome** e um **valor** simples: um texto, um número, um sim ou não, uma data. Ele continua lá depois de fechar o aplicativo e reiniciar o aparelho.

> [!analogia] O banco do carro na posição certa
>
> Você ajusta o banco, o espelho e a rádio **uma vez**. No dia seguinte, está tudo como deixou. O carro novo também não vem com o banco solto: há uma **posição de fábrica**, até você mexer. Mas ninguém guarda a mudança inteira debaixo do banco, e muito menos **a chave de casa**: qualquer um que abre a porta encontra.

```animacao
banco-do-carro-sw
```

## Na tela: @AppStorage

```swift Ajustes.swift
import SwiftUI

struct Ajustes: View {
    @AppStorage("horaDoLembrete") private var hora = 8
    @AppStorage("mostrarFotos") private var mostrarFotos = true

    var body: some View {
        Form {
            Stepper("Lembrar às \(hora)h", value: $hora, in: 5...22)
            Toggle("Mostrar fotos na lista", isOn: $mostrarFotos)
        }
    }
}
```

Funciona como o [`@State`](/conceitos/state-e-binding-em-swift), com uma diferença: o valor é lido e gravado no `UserDefaults`, com o nome entre aspas. Outra tela que use `@AppStorage("horaDoLembrete")` muda junto.

O `= 8` é o valor de quem **nunca mexeu**. Ele não é gravado.

## Fora da tela

```swift main.swift
import Foundation

let caixa = UserDefaults(suiteName: "ensaio-do-codex")!
caixa.removePersistentDomain(forName: "ensaio-do-codex")

print("sem nada:", caixa.integer(forKey: "horaDoLembrete"), caixa.bool(forKey: "mostrarFotos"))

caixa.register(defaults: ["horaDoLembrete": 8, "mostrarFotos": true])
print("de fábrica:", caixa.integer(forKey: "horaDoLembrete"), caixa.bool(forKey: "mostrarFotos"))

caixa.set(19, forKey: "horaDoLembrete")
print("ajustado:", caixa.integer(forKey: "horaDoLembrete"))

caixa.removeObject(forKey: "horaDoLembrete")
print("apagado, volta ao de fábrica:", caixa.integer(forKey: "horaDoLembrete"))
```

```text
sem nada: 0 false
de fábrica: 8 true
ajustado: 19
apagado, volta ao de fábrica: 8
```

Veja a primeira linha. Sem nada guardado, `integer` devolve **0** e `bool` devolve **false**, sem reclamar. Um lembrete à meia-noite não era a ideia. O **`register`** define a posição de fábrica. Ela mora só na memória: chame-o **toda vez** que o aplicativo abre, logo no começo.

## Nomes em um lugar só

O defeito mais comum aqui é um nome digitado diferente em dois arquivos. Um grava em `"horaDoLembrete"`, o outro lê `"horaLembrete"`, e o compilador não vê nada. Junte tudo em um tipo:

```swift main.swift
import Foundation

enum Tema: String { case claro, escuro, sistema }

struct Preferencias {
    let caixa: UserDefaults

    var hora: Int {
        get { caixa.object(forKey: "horaDoLembrete") as? Int ?? 8 }
        nonmutating set { caixa.set(min(max(newValue, 5), 22), forKey: "horaDoLembrete") }
    }
    var tema: Tema {
        get { caixa.string(forKey: "tema").flatMap(Tema.init) ?? .sistema }
        nonmutating set { caixa.set(newValue.rawValue, forKey: "tema") }
    }
}

let caixa = UserDefaults(suiteName: "ensaio-do-codex")!
caixa.removePersistentDomain(forName: "ensaio-do-codex")
let preferencias = Preferencias(caixa: caixa)

print(preferencias.hora, preferencias.tema)
preferencias.hora = 40
preferencias.tema = .escuro
print(preferencias.hora, preferencias.tema)

caixa.set("roxo", forKey: "tema")
print("valor estranho vira:", preferencias.tema)
```

```text
8 sistema
22 escuro
valor estranho vira: sistema
```

O tipo dá mais do que nomes certos: ele **corrige** o que não faz sentido. A hora 40 virou 22, e um tema que não existe virou `sistema`. Como a `caixa` vem de fora, o teste usa uma separada, sem sujar a de verdade.

## O que cabe aqui

| Guardar | Onde |
| --- | --- |
| Tema, hora do lembrete, ordem da lista | `UserDefaults` |
| Já viu a apresentação? | `UserDefaults` |
| Senha, token, dado pessoal | [Keychain](/conceitos/keychain-em-swift) |
| Plantas, regas, anotações | [SwiftData](/conceitos/swiftdata) |
| Fotos | [Arquivos](/conceitos/arquivos-e-filemanager-em-swift) |
| Onde a pessoa parou, em cada janela | [`@SceneStorage`](/conceitos/guardar-e-restaurar-a-navegacao-em-swift) |

A documentação da Apple é direta: os dados ficam no disco **sem cifra**, e por isso nada sensível entra aqui. Eles também vão para o backup do aparelho.

## Dividir com o widget

Um [widget](/conceitos/widgets-e-live-activities-em-swift) é outro programa e tem a própria caixa. Para os dois lerem a mesma, crie um **App Group** no Xcode e use o nome dele:

```swift Grupo.swift
let compartilhada = UserDefaults(suiteName: "group.br.com.exemplo.horta")

struct ResumoDaHorta: View {
    @AppStorage("regasDeHoje", store: compartilhada) private var regas = 0
    var body: some View { Text("\(regas) regas hoje") }
}
```

> [!sim] Grave tipos simples
>
> Um enum com `rawValue` de texto é fácil de ler daqui a três anos. Um objeto inteiro convertido em `Data` quebra quando o tipo muda, e ninguém percebe.

> [!nao] Não use como banco de dados
>
> Uma lista de 2.000 regas até entra, mas é lida e gravada **inteira** a cada mudança. Não há busca, nem ordem, nem relação.

> [!atencao] Você precisa declarar o uso
>
> O `UserDefaults` está entre as APIs de **motivo obrigatório**. O arquivo de [manifesto de privacidade](/conceitos/manifesto-de-privacidade-em-swift) do projeto precisa dizer por que você o usa, ou a loja avisa e pode recusar o envio.
