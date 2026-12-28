> [!definicao]
>
> Uma **conversão que pode falhar** tenta criar um valor e, se não der, devolve **`nil`**. Ela aparece em três formas: o construtor **`init?`**, a conversão de tipo **`as?`** e o **`try?`**, que troca um erro por `nil`.

> [!analogia] A moeda estrangeira
>
> Você põe uma moeda na máquina de café. Ela pesa, mede e **decide**. Se for válida, cai no cofre e vale crédito. Se for estrangeira, **volta na gavetinha**, e a máquina segue funcionando. Ninguém explode. A máquina também não explica se o problema foi o peso ou o tamanho: ela só devolve.

```animacao
moeda-estrangeira-sw
```

## As que já vêm prontas

```swift main.swift
import Foundation

print(Int("250") as Any, Int("250 ml") as Any)
print(Double("12.5") as Any, Bool("sim") as Any)
print(URL(string: "") as Any)
print(UInt8(exactly: 300) as Any, Int(exactly: 12.5) as Any)
```

```text
Optional(250) nil
Optional(12.5) nil
nil
nil nil
```

`exactly:` só converte se o valor couber **sem perder nada**. É a versão cuidadosa de `Int(12.5)`, que cortaria a metade.

## A sua: init?

Um tipo pode recusar dados ruins **na porta**. Quem tem um `Umidade` na mão sabe que ele é válido:

```swift Umidade.swift
struct Umidade {
    let porcento: Int

    init?(_ porcento: Int) {
        guard (0...100).contains(porcento) else { return nil }
        self.porcento = porcento
    }

    init?(texto: String) {
        guard let numero = Int(texto.trimmingPrefix(" ").replacing("%", with: "")) else { return nil }
        self.init(numero)
    }
}
```

```swift main.swift
print(Umidade(45)?.porcento as Any)
print(Umidade(140)?.porcento as Any)
print(Umidade(texto: " 62%")?.porcento as Any)
print(Umidade(texto: "úmido")?.porcento as Any)
```

```text
Optional(45)
nil
Optional(62)
nil
```

A conferência mora em **um lugar**. Nenhuma tela precisa lembrar do limite, porque uma `Umidade` de 140 não existe.

## Enums com valor bruto

```swift main.swift
enum Luz: String, CaseIterable {
    case sol, meiaSombra, sombra
}

print(Luz(rawValue: "sol") as Any)
print(Luz(rawValue: "lua") as Any)
print(Luz.allCases.map(\.rawValue))
```

```text
Optional(main.Luz.sol)
nil
["sol", "meiaSombra", "sombra"]
```

O construtor `init?(rawValue:)` vem de graça. Serve para textos que chegam de um arquivo ou do servidor. E o que fazer com o `nil`? Se o servidor pode inventar um caso novo amanhã, um `.desconhecida` seu é melhor do que perder a planta inteira.

## Conversão de tipo: as?

Quando você tem um tipo **geral** e desconfia que é um tipo **específico**:

```swift main.swift
let recebido: [String: Any] = ["nome": "Alecrim", "vasos": 3]

if let nome = recebido["nome"] as? String, let vasos = recebido["vasos"] as? Int {
    print(nome, vasos)
}
print(recebido["vasos"] as? String as Any)
```

```text
Alecrim 3
nil
```

| Forma | Quando | Se não der |
| --- | --- | --- |
| `as` | O compilador já sabe que dá | Não compila |
| `as?` | Pode ser que dê | `nil` |
| `as!` | Você jura que dá | [Derruba o programa](/conceitos/o-perigo-da-exclamacao-em-swift) |

Repare que `as?` não **transforma**: o 3 não virou `"3"`. Ele só reconhece o que já é.

Para dados do servidor, em vez de dicionário de `Any`, use o [Codable](/conceitos/codable-em-swift), que confere tudo de uma vez.

## try?

```swift main.swift
import Foundation

let conteudo = try? String(contentsOfFile: "/nao/existe.txt", encoding: .utf8)
print(conteudo ?? "sem anotações")
```

```text
sem anotações
```

O erro virou `nil`, e o motivo foi para o lixo: faltou permissão, o disco encheu, o arquivo não existe? Use só quando **qualquer** falha tem a mesma resposta.

> [!sim] Escolha pelo que quem chama vai fazer
>
> Se a única reação possível é “não deu”, `nil` serve. Se a pessoa precisa saber o que corrigir, [lance um erro](/conceitos/throws-try-e-catch-em-swift) com o motivo.

> [!nao] Não conserte em silêncio
>
> Um `init(140)` que guarda 100 sem dizer nada esconde um sensor quebrado. Recusar é mais honesto do que ajustar.

> [!atencao] try? pode calar um defeito novo
>
> Você pôs `try?` porque o arquivo podia não existir. Meses depois, a leitura passa a falhar por outro motivo, e ninguém fica sabendo. Se usar, registre o erro antes de descartá-lo, com um `do`, um `catch` e um [registro](/conceitos/registro-de-logs-com-oslog-em-swift).
