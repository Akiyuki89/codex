> [!definicao]
>
> Um **String Catalog** é um arquivo do projeto, o `Localizable.xcstrings`, com **todas as frases** que a pessoa lê e a tradução de cada uma. O Xcode encontra as frases no seu código a cada compilação e mostra quais ainda faltam. Preparar o aplicativo para isso chama-se **internacionalizar**. Traduzir para um lugar é **localizar**.

> [!analogia] A legenda do filme
>
> O filme é **um só**. Para passar em outro país, ninguém filma de novo: troca-se a faixa de legendas. Quem legenda não traduz palavra por palavra. “Chovem cachorros” viraria um absurdo. Traduz a **fala inteira**, sabendo quem disse e em que cena. E sabe que a mesma fala, em alemão, ocupa mais espaço na tela.

```animacao
legenda-do-filme-sw
```

## No código, quase nada muda

```swift Frases.swift
import SwiftUI

struct Resumo: View {
    let plantas: Int
    let nome: String

    var body: some View {
        VStack {
            Text("Bom dia, \(nome)")
            Text("\(plantas) plantas")
            Button("Regar todas") {}
            Text(verbatim: "Ocimum basilicum")       // nome científico: igual em toda língua
        }
    }
}

func tituloDoLembrete() -> String {
    String(localized: "Hora da rega", comment: "Título da notificação da manhã")
}
```

Um texto entre aspas dentro de `Text` ou `Button` já é **traduzível**. Fora de uma view, use **`String(localized:)`**. Crie o arquivo em **File > New > File from Template > String Catalog**, compile, e as frases aparecem lá. Adicione um idioma no **+**.

O **`comment`** é um recado para quem traduz. “Regar” em inglês é *water*. Mas “Rega”, num título, é *Watering*. Sem contexto, ninguém acerta. O Xcode também gera comentários automáticos, a partir do código em volta.

## Plural não é um s

Em inglês, são duas formas: *1 plant*, *2 plants*. Em português, o dia a dia também usa duas, com uma surpresa: na tabela internacional que os sistemas seguem, o **zero** do português do Brasil usa a forma do singular, “0 planta”. Em russo, são quatro formas. Em japonês, uma só. (Para o zero, quase sempre fica melhor outra frase: “Nenhuma planta ainda”.)

Por isso, nunca escreva `n == 1 ? "planta" : "plantas"`. No catálogo, clique com o botão direito na frase e escolha **Vary by Plural**. O Xcode abre as formas que **aquele** idioma pede.

O arquivo é um JSON. Vale conhecer o formato, porque dá para conferi-lo com um programa:

```json Localizable.xcstrings
{
  "sourceLanguage": "pt-BR",
  "version": "1.0",
  "strings": {
    "%lld plantas": {
      "localizations": {
        "pt-BR": { "variations": { "plural": {
          "one":   { "stringUnit": { "state": "translated", "value": "%lld planta" } },
          "other": { "stringUnit": { "state": "translated", "value": "%lld plantas" } }
        } } },
        "en": { "variations": { "plural": {
          "one":   { "stringUnit": { "state": "translated", "value": "%lld plant" } },
          "other": { "stringUnit": { "state": "translated", "value": "%lld plants" } }
        } } }
      }
    }
  }
}
```

`%lld` marca onde entra o número.

## Um fiscal para o catálogo

Duas falhas passam pela revisão: a frase **sem tradução**, que aparece em português no meio do inglês, e a tradução que **perdeu a marca** `%lld` ou `%@`. Um programa pequeno acha as duas:

```swift Catalogo.swift
import Foundation

struct Catalogo: Decodable {
    struct Frase: Decodable { let localizations: [String: Texto]? }
    struct Texto: Decodable { let stringUnit: Unidade?; let variations: Variacoes? }
    struct Variacoes: Decodable { let plural: [String: Texto]? }
    struct Unidade: Decodable { let state: String; let value: String }
    let sourceLanguage: String
    let strings: [String: Frase]
}

extension Catalogo.Texto {
    var unidades: [Catalogo.Unidade] { (stringUnit.map { [$0] } ?? []) + (variations?.plural?.values.flatMap(\.unidades) ?? []) }
}

func marcas(_ texto: String) -> [String] { texto.matches(of: /%(\d+\$)?(lld|@|lf)/).map { String($0.output.2) }.sorted() }

func problemas(_ dados: Data, idiomas: [String]) throws -> [String] {
    let catalogo = try JSONDecoder().decode(Catalogo.self, from: dados)
    return catalogo.strings.sorted { $0.key < $1.key }.flatMap { chave, frase in
        idiomas.flatMap { idioma -> [String] in
            guard let unidades = frase.localizations?[idioma]?.unidades, !unidades.isEmpty else {
                return ["\(idioma): falta “\(chave)”"]
            }
            return unidades.compactMap { unidade in
                if unidade.state != "translated" { return "\(idioma): por revisar “\(unidade.value)”" }
                return marcas(unidade.value) == marcas(chave) ? nil : "\(idioma): marca perdida em “\(unidade.value)”"
            }
        }
    }
}
```

```swift main.swift
let arquivo = Data(#"""
{"sourceLanguage":"pt-BR","version":"1.0","strings":{
 "Regar todas":{"localizations":{"en":{"stringUnit":{"state":"translated","value":"Water all"}}}},
 "Bom dia, %@":{"localizations":{"en":{"stringUnit":{"state":"translated","value":"Good morning"}}}},
 "%@ atrasada":{"localizations":{"en":{"stringUnit":{"state":"needs_review","value":"%@ is overdue"}}}},
 "Hora da rega":{}}}
"""#.utf8)

for problema in try problemas(arquivo, idiomas: ["en"]) { print("-", problema) }
```

```text
- en: por revisar “%@ is overdue”
- en: marca perdida em “Good morning”
- en: falta “Hora da rega”
```

“Good morning” parece perfeito para quem lê só a tradução. Faltou a pessoa.

## Frase inteira, sempre

```text não faça
Text("Regar") + Text(" ") + Text(planta.nome) + Text(" ") + Text("hoje")
```

Isso vira três frases soltas para traduzir, e obriga todas as línguas à **ordem** do português. Escreva uma só, `Text("Regar \(planta.nome) hoje")`. Quem traduz recebe “Regar %@ hoje” e põe o nome onde a língua dele pede.

## Números e datas não se traduzem

Eles se **formatam**, e a regra vem da **região** do aparelho, que pode ser diferente da língua:

```swift main.swift
import Foundation

let data = Date(timeIntervalSince1970: 1_790_000_000)
let fuso = TimeZone(identifier: "America/Sao_Paulo")!

for id in ["pt_BR", "en_US", "de_DE", "ja_JP"] {
    let lugar = Locale(identifier: id)
    var estilo = Date.FormatStyle(date: .long, time: .shortened, locale: lugar)
    estilo.timeZone = fuso
    let litros = 1234.5.formatted(.number.locale(lugar))
    let preco = 19.9.formatted(.currency(code: "BRL").locale(lugar))
    print(id, "|", data.formatted(estilo), "|", litros, "|", preco)
}
```

```text
pt_BR | 21 de setembro de 2026 às 11:13 | 1.234,5 | R$ 19,90
en_US | September 21, 2026 at 11:13 AM | 1,234.5 | R$19.90
de_DE | 21. September 2026 um 11:13 | 1.234,5 | 19,90 R$
ja_JP | 2026年9月21日 11:13 | 1,234.5 | R$19.90
```

O mesmo instante, a mesma quantidade, o mesmo preço. O ponto e a vírgula **trocam de papel** entre o Brasil e os Estados Unidos: quem escreve o formato à mão erra em um dos dois. No aplicativo, `.formatted()` sem `locale` já usa a região da pessoa.

## Testar sem saber a língua

Em **Product > Scheme > Edit Scheme > Run > Options**, o menu **App Language** traz línguas de mentira:

| Pseudolíngua | Mostra |
| --- | --- |
| *Double-Length* | O texto que não cabe quando dobra de tamanho |
| *Right-to-Left* | A tela que não vira ao contrário, como em árabe e hebraico |
| *Accented* | Letras altas cortadas em cima e embaixo |

E a opção **Show non-localized strings**, no mesmo lugar, deixa em MAIÚSCULAS o que escapou do catálogo.

> [!sim] Comece com um idioma e o catálogo ligado
>
> Mesmo que o aplicativo seja só em português. As frases ficam num lugar, revisar fica rápido, e o segundo idioma vira trabalho de tradução, e não de programação.

> [!nao] Não ponha textos dentro das imagens
>
> Eles não entram no catálogo, não crescem com o Dynamic Type e o VoiceOver não os lê.

> [!atencao] O texto falado também se traduz
>
> `accessibilityLabel("Regar")` entra no catálogo como os outros. A frase das notificações que o **servidor** manda, não: envie a chave, e o aparelho traduz.
