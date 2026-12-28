> [!definicao]
>
> Todo aplicativo da Apple carrega dois números. A **versão** (`CFBundleShortVersionString`) aparece na loja: 2.4.0. O **número de build** (`CFBundleVersion`) identifica **qual montagem** daquela versão é esta: 57. Juntos, eles dizem exatamente qual arquivo está no aparelho de alguém.

> [!analogia] A safra e a garrafa
>
> O rótulo diz **safra 2024**: é o que o cliente procura na prateleira. Embaixo, em letra miúda, há o **número do lote**. Quem bebe não liga para ele. Mas, se uma garrafa der problema, é o lote que diz de qual tanque ela saiu e quais outras recolher. A versão é a safra. O build é o lote.

```animacao
safra-e-lote-sw
```

## Onde ficam

No Xcode, em **General > Identity**: *Version* e *Build*. Por trás, são dois ajustes de compilação:

| No Xcode | Ajuste | No `Info.plist` | Exemplo |
| --- | --- | --- | --- |
| Version | `MARKETING_VERSION` | `CFBundleShortVersionString` | `2.4.0` |
| Build | `CURRENT_PROJECT_VERSION` | `CFBundleVersion` | `57` |

O widget, o relógio e as outras [extensões](/conceitos/extensoes-do-aplicativo-em-swift) precisam ter **os mesmos** números do aplicativo. O jeito de nunca errar é escrever os dois uma vez só, no projeto ou num [`.xcconfig`](/conceitos/targets-schemes-e-configuracoes-em-swift), e apagar os que estiverem nos targets.

## As regras

- Só números e pontos. Nada de `2.4.0-beta`.
- De um a três números. O que vier depois do terceiro, no build, o sistema ignora.
- A versão enviada à loja tem de ser **maior** que a anterior, e não se repete.
- Dentro da mesma versão, cada build enviado tem de ser maior que o último.
- No iOS, ao mudar a versão, o build **pode recomeçar** do 1. No Mac, não: ele cresce sempre.

O conjunto de builds de uma versão se chama ***train***, “trem”: a versão é a locomotiva, e os builds são os vagões.

## Quando subir qual

O costume é o **versionamento semântico**: três números, `maior.menor.correção`. A Apple exige o formato, e não o significado.

| Mudou | De | Para |
| --- | --- | --- |
| Consertou um defeito | 2.4.0 | 2.4.1 |
| Função nova | 2.4.1 | 2.5.0 |
| Outro aplicativo, praticamente | 2.5.0 | 3.0.0 |
| Reenviou a mesma versão, com um ajuste | 2.5.0 (57) | 2.5.0 (58) |

## Comparar versões

O texto engana. Em ordem alfabética, `"1.10"` vem **antes** de `"1.9"`, porque o caractere 1 vem antes do 9. Compare as partes, como números:

```swift Versao.swift
struct Versao: Comparable, CustomStringConvertible {
    let partes: [Int]

    init?(_ texto: String) {
        let pedacos = texto.split(separator: ".", omittingEmptySubsequences: false)
        let numeros = pedacos.compactMap { Int($0) }
        guard (1...3).contains(pedacos.count), numeros.count == pedacos.count,
              numeros.allSatisfy({ $0 >= 0 }) else { return nil }
        partes = numeros + Array(repeating: 0, count: 3 - numeros.count)
    }
    static func < (a: Self, b: Self) -> Bool { a.partes.lexicographicallyPrecedes(b.partes) }
    var description: String { partes.map(String.init).joined(separator: ".") }
}
```

```swift main.swift
print("como texto: ", "1.10" < "1.9")
print("como versão:", Versao("1.10")! < Versao("1.9")!)
print("2.4 e 2.4.0 são iguais:", Versao("2.4") == Versao("2.4.0"))

for texto in ["2.4.0", "2.4.0-beta", "2..4", "v2", "2.4.0.1"] {
    print(texto, "→", Versao(texto).map(String.init(describing:)) ?? "inválida")
}
```

```text
como texto:  true
como versão: false
2.4 e 2.4.0 são iguais: true
2.4.0 → 2.4.0
2.4.0-beta → inválida
2..4 → inválida
v2 → inválida
2.4.0.1 → inválida
```

O `lexicographicallyPrecedes` parece nome de ordem alfabética, e é: só que de uma lista de **números**. Ele compara o primeiro com o primeiro, e só passa ao seguinte se empatar.

## O fiscal antes do envio

O erro clássico aparece depois de vinte minutos de envio: *The build version must be higher than…*. A mesma regra cabe num teste ou num passo do servidor:

```swift main.swift
struct Envio { var versao: Versao; var build: Int }

func recusa(_ novo: Envio, depoisDe envios: [Envio], naLoja: Versao) -> String? {
    if novo.versao <= naLoja { return "a versão \(novo.versao) não é maior que a \(naLoja), que já está na loja" }
    let ultimo = envios.filter { $0.versao == novo.versao }.map(\.build).max()
    if let ultimo, novo.build <= ultimo { return "o build \(novo.build) precisa ser maior que \(ultimo)" }
    return nil
}

let v240 = Versao("2.4.0")!, v250 = Versao("2.5.0")!
let envios = [Envio(versao: v240, build: 57), Envio(versao: v250, build: 1), Envio(versao: v250, build: 2)]

for novo in [Envio(versao: v240, build: 58), Envio(versao: v250, build: 2), Envio(versao: v250, build: 3)] {
    print(novo.versao, "(\(novo.build)):", recusa(novo, depoisDe: envios, naLoja: v240) ?? "pode enviar")
}
```

```text
2.4.0 (58): a versão 2.4.0 não é maior que a 2.4.0, que já está na loja
2.5.0 (2): o build 2 precisa ser maior que 2
2.5.0 (3): pode enviar
```

## Quem aumenta o build

Ninguém à mão. Três caminhos:

- **O Xcode**, no envio. A opção *Manage version and build number* acerta o build sozinha.
- **O Xcode Cloud**, que tem um contador próprio e o entrega na variável `CI_BUILD_NUMBER`.
- **O seu servidor**, passando o ajuste na linha de comando:

```bash
xcodebuild archive -scheme MinhaHorta \
  -archivePath MinhaHorta.xcarchive \
  CURRENT_PROJECT_VERSION="$(git rev-list --count HEAD)"
```

O `git rev-list --count HEAD` dá o número de *commits* até ali. Ele só cresce na linha principal, e o mesmo código sempre dá o mesmo número. Num servidor que baixa só o último *commit*, a conta dá 1: mande baixar o histórico inteiro.

## Mostrar no aplicativo

Uma linha no fim dos Ajustes poupa dez mensagens com o suporte:

```swift RodapeDaVersao.swift
import SwiftUI

struct RodapeDaVersao: View {
    private var texto: String {
        let info = Bundle.main.infoDictionary
        let versao = info?["CFBundleShortVersionString"] as? String ?? "?"
        let build = info?["CFBundleVersion"] as? String ?? "?"
        return "Minha Horta \(versao) (\(build))"
    }
    var body: some View {
        Text(texto)
            .font(.footnote)
            .foregroundStyle(.secondary)
            .textSelection(.enabled)
    }
}
```

O `textSelection` deixa copiar com um toque longo.

## Aposentar uma versão antiga

Um dia a API muda, e a versão 1 deixa de funcionar. Prepare isso **antes**: o servidor informa a versão mínima, e o aplicativo compara na abertura.

```swift main.swift
enum Aviso { case nenhum, sugerir, exigir }

func aviso(instalada: Versao, minima: Versao, atual: Versao) -> Aviso {
    if instalada < minima { return .exigir }
    return instalada < atual ? .sugerir : .nenhum
}

let minima = Versao("2.0")!, atual = Versao("2.5")!
for texto in ["1.9.3", "2.4.1", "2.5.0"] {
    print(texto, aviso(instalada: Versao(texto)!, minima: minima, atual: atual))
}
```

```text
1.9.3 exigir
2.4.1 sugerir
2.5.0 nenhum
```

O `exigir` mostra uma tela que só leva à loja. Reserve-o para falha de segurança e fim de serviço: quem está com o iOS antigo talvez **não consiga** atualizar, e a tela fechada trava a horta dele.

> [!sim] Marque no Git o que foi para a loja
>
> `git tag 2.5.0-58` no mesmo passo do envio. Quando chegar a falha de três meses atrás, você volta ao código exato.

> [!nao] Não ponha a data na versão
>
> `2026.12.28` funciona nas regras, e não diz a ninguém se a atualização é grande ou pequena. Use datas no build, se quiser.

> [!atencao] A versão da loja não volta
>
> Publicou a 3.0 por engano? A próxima precisa ser maior que ela. Por isso o fiscal vem antes do envio.
