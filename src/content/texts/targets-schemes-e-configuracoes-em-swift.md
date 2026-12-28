> [!definicao]
>
> No Xcode, três palavras se confundem. O **target** (alvo) diz **o que** construir: o aplicativo, o widget, os testes. A **configuração** (*build configuration*) diz **de que jeito**: com informações para depurar ou otimizado para a loja. O **scheme** (esquema) é a receita que junta os dois para cada ação: rodar, testar, medir, publicar.

> [!analogia] A massa, a forma e o forno
>
> A mesma **massa** serve para bolo e para muffin: o que muda é a **forma**, e ela decide o que vai sair. O **forno** tem ajustes: mais baixo para o teste da manhã, no ponto certo para a encomenda. E a **ficha na parede** junta tudo: “encomenda: forma grande, 180 graus, 40 minutos”. O ajudante não decide nada, ele escolhe a ficha. Ninguém faz **outra massa** só porque mudou a temperatura.

```animacao
massa-forma-e-forno-sw
```

## Os três juntos

| | Responde | Na Minha Horta |
| --- | --- | --- |
| **Target** | O que sai? | `MinhaHorta`, `WidgetDaHorta`, `MinhaHortaTests` |
| **Configuração** | Como se constrói? | `Debug`, `Homologacao`, `Release` |
| **Scheme** | Para esta ação, qual target e qual configuração? | “Minha Horta (teste)”, “Minha Horta” |

Dentro de um scheme, cada **ação** tem a sua configuração. No padrão, **Run** usa Debug, e **Profile** e **Archive** usam Release. É por isso que um aplicativo pode ser lento ao rodar pelo Xcode e rápido na loja.

## Debug e Release

A diferença não é só velocidade. Em `Debug`, o código sem otimização mantém informações para o depurador. E o compilador liga a condição `DEBUG`, que corta trechos **antes** de compilar:

```swift Sources/ambiente/main.swift
#if DEBUG
let modo = "Debug"
#else
let modo = "Release"
#endif

func conferir() -> Bool {
    print("  o assert foi avaliado")
    return true
}

print("modo:", modo)
assert(conferir())
print("fim")
```

Rodamos esse programa num pacote, das duas formas:

```bash
swift run
swift run -c release
```

```text
modo: Debug
  o assert foi avaliado
fim
```

```text
modo: Release
fim
```

Na segunda, o [`assert`](/conceitos/precondition-assert-e-fatalerror-em-swift) **sumiu**, com o que havia dentro dele. Nunca ponha trabalho de verdade num `assert`.

O código cortado por `#if` nem é conferido. Um erro ali só aparece quando alguém compilar daquele jeito, e às vezes esse alguém é o servidor que publica.

## Dois ambientes, um target

A Minha Horta precisa de duas versões no mesmo iPhone: a da loja e a de **homologação**, que fala com o servidor de testes. O caminho que parece fácil é duplicar o target. Seis meses depois, metade dos arquivos novos só entrou em um deles.

O caminho que dura é uma **configuração** a mais:

1. No projeto, aba **Info**, em Configurations, duplique a Release com o nome `Homologacao`.
2. Escreva um arquivo de ajustes para cada uma, em texto, com a extensão `.xcconfig`: File > New File > Configuration Settings File. Não marque nenhum target ao criar.
3. Na mesma aba, escolha o arquivo de cada configuração.
4. Crie um scheme para cada ambiente, apontando para a sua configuração.

```text Comum.xcconfig
MARKETING_VERSION = 2.4
IPHONEOS_DEPLOYMENT_TARGET = 18.0
```

```text Homologacao.xcconfig
#include "Comum.xcconfig"

PRODUCT_BUNDLE_IDENTIFIER = br.minhahorta.homologacao
NOME_NA_TELA = Horta teste
ASSETCATALOG_COMPILER_APPICON_NAME = IconeDeTeste
API_HOST = homologacao.minhahorta.example
SWIFT_ACTIVE_COMPILATION_CONDITIONS = $(inherited) HOMOLOGACAO
```

```text Loja.xcconfig
#include "Comum.xcconfig"

PRODUCT_BUNDLE_IDENTIFIER = br.minhahorta
NOME_NA_TELA = Minha Horta
ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon
API_HOST = api.minhahorta.example
```

- O **identificador** diferente faz o iPhone tratar as duas como aplicativos separados, lado a lado, com dados separados.
- **`$(inherited)`** soma ao que já havia. Sem ele, você apagaria as condições que vêm de cima.
- **`API_HOST`** é um nome inventado por nós. Guarde só o **domínio**: num `.xcconfig`, duas barras começam um comentário, e `https://…` seria cortado em `https:`.

## Do arquivo até o Swift

O ajuste de compilação não chega sozinho ao código. Ele passa pelo `Info.plist`, que aceita `$(NOME)`:

```xml Info.plist
<key>CFBundleDisplayName</key>
<string>$(NOME_NA_TELA)</string>
<key>APIHost</key>
<string>$(API_HOST)</string>
```

E o código lê **uma vez**, na abertura, num tipo próprio. Ele recebe um dicionário, e por isso se testa sem aplicativo:

```swift main.swift
import Foundation

struct Ambiente: Equatable {
    enum Falta: Error, Equatable { case chave(String), hostInvalido(String) }
    let api: URL

    init(_ info: [String: Any]) throws(Falta) {
        guard let host = info["APIHost"] as? String, !host.isEmpty else { throw .chave("APIHost") }
        guard host.wholeMatch(of: /[a-z0-9.-]+/) != nil, let url = URL(string: "https://\(host)") else {
            throw .hostInvalido(host)
        }
        api = url
    }
}

let casos: [[String: Any]] = [
    ["APIHost": "homologacao.minhahorta.example"],
    [:],
    ["APIHost": ""],
    ["APIHost": "https:"]
]
for info in casos {
    do { print(try Ambiente(info).api) } catch { print("erro:", error) }
}
```

```text
https://homologacao.minhahorta.example
erro: chave("APIHost")
erro: chave("APIHost")
erro: hostInvalido("https:")
```

No aplicativo, passe `Bundle.main.infoDictionary ?? [:]`. O terceiro caso é o sintoma de ter esquecido de ligar o arquivo à configuração: um ajuste que não existe vira texto vazio, e o Xcode não reclama. O quarto é o das duas barras: sobrou `https:`, e a conferência não deixa passar.

## Quem ganha quando há dois valores

O mesmo ajuste pode estar em quatro lugares. Do que perde para o que ganha:

| Ordem | Lugar |
| --- | --- |
| 1 | Padrões do Xcode |
| 2 | Projeto: arquivo `.xcconfig`, depois a aba Build Settings |
| 3 | Target: arquivo `.xcconfig` |
| 4 | Target: aba **Build Settings** |

A pegadinha: um valor escrito na aba do target **vence** o seu arquivo. Se o `.xcconfig` parece ignorado, procure o ajuste em negrito na aba e apague-o de lá. A opção **Levels** mostra as camadas lado a lado.

## Quando criar um target novo

| Preciso de | Crie |
| --- | --- |
| Widget, relógio, extensão, App Clip | Target |
| Testes | Target |
| Outro servidor, outro ícone, outro nome | Configuração |
| Ligar uma função para poucos | [Feature flag](/conceitos/feature-flags-em-swift) |
| Código dividido por assunto | [Pacote](/conceitos/pacotes-por-funcionalidade-em-swift) |
| Um segundo aplicativo de verdade, com telas próprias | Target |

## Os extras do scheme

Em **Edit Scheme**, a ação Run guarda coisas que só valem ao rodar pelo Xcode: argumentos e variáveis de ambiente, idioma e região de teste, o arquivo do StoreKit, os detectores de memória e de threads. Trocar o idioma ali é muito mais rápido que mudar o do simulador.

> [!sim] Nomes que não enganam
>
> Ponha “teste” no nome da tela **e** uma cor diferente no ícone. Cedo ou tarde alguém apaga a horta de verdade achando que estava na de mentira.

> [!nao] Não é lugar de segredo
>
> Tudo do `Info.plist` vai para dentro do aplicativo, e qualquer um abre e lê. Endereço do servidor pode. Chave de pagamento, [não pode](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-em-swift).

> [!atencao] Compile a configuração da loja toda semana
>
> Um `#if` esquecido ou um arquivo fora do target só aparece no Archive, e quase sempre na sexta à noite. O servidor de integração deve construir a Release junto com os testes.
