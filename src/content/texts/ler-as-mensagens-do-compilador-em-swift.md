> [!definicao]
>
> Quando o texto não faz sentido para o **compilador**, ele para e explica por quê. Uma mensagem tem sempre **onde** (arquivo, linha, coluna) e **o quê**. As linhas `note:` dão o motivo.

> [!analogia] O amigo que revisa a carta
>
> Você entrega uma carta para um amigo revisar. Ele devolve com um círculo na terceira linha: “aqui você cita a Marta, e ela não foi apresentada”. Ele não está bravo. Está **poupando você** de mandar a carta errada. Às vezes, o círculo está na linha 3 e o esquecimento foi na linha 1. Mesmo assim, foi ele quem fez você olhar.

```animacao
amigo-que-revisa-sw
```

## A anatomia

```swift main.swift
let planta = "Alecrim"
print(plnta)
```

```text
main.swift:2:7: error: cannot find 'plnta' in scope
1 | let planta = "Alecrim"
2 | print(plnta)
  |       `- error: cannot find 'plnta' in scope
3 |
```

- `main.swift:2:7` é o endereço: arquivo, linha 2, coluna 7.
- `error:` é o tipo de recado.
- `cannot find 'plnta' in scope` é a frase. *Scope*, ou escopo, é a região em que um nome vale.
- O desenho embaixo aponta a palavra. No Xcode, a frase aparece ao lado da linha.

## As cinco frases mais comuns

| Mensagem | Quer dizer | Confira |
| --- | --- | --- |
| `cannot find 'x' in scope` | Não conheço esse nome aqui | Erro de digitação, `import` que falta, nome criado dentro de outra chave |
| `cannot convert value of type 'A' to ... 'B'` | Você me deu uma coisa, e ali cabe outra | O tipo de cada lado |
| `value of optional type 'X?' must be unwrapped` | Isso pode estar vazio | [if let ou guard let](/conceitos/if-let-e-guard-let-em-swift) |
| `cannot assign to value: 'x' is a 'let' constant` | Você mandou não mudar | Trocar `let` por `var`, ou repensar |
| `missing argument for parameter 'x'` | Faltou entregar algo | A lista de parâmetros da função |

Repare em como a segunda e a quarta aparecem com a sugestão junto:

```swift main.swift
let copos = 2
copos = 3

let total: Int = "dois"
```

```text
main.swift:2:1: error: cannot assign to value: 'copos' is a 'let' constant
1 | let copos = 2
  | `- note: change 'let' to 'var' to make it mutable
2 | copos = 3
  | `- error: cannot assign to value: 'copos' is a 'let' constant
3 |
4 | let total: Int = "dois"

main.swift:4:18: error: cannot convert value of type 'String' to specified type 'Int'
2 | copos = 3
3 |
4 | let total: Int = "dois"
  |                  `- error: cannot convert value of type 'String' to specified type 'Int'
5 |
```

A `note:` disse o que fazer: trocar `let` por `var`. No Xcode, isso vira um botão **Fix**, o *fix-it*. Leia antes de apertar: ele conserta a **frase**, e não sabe o que você queria.

## Comece pelo primeiro

Um erro só pode virar vários. Aqui, o único engano está na linha 1:

```swift main.swift
struct Planta {
    var nome: Strng
}

let horta = [Planta(nome: "Salsa"), Planta(nome: "Sálvia")]
print(horta.map(\.nome))
```

```text
main.swift:2:15: error: cannot find type 'Strng' in scope
1 | struct Planta {
2 |     var nome: Strng
  |               `- error: cannot find type 'Strng' in scope
3 | }
4 |

main.swift:6:17: error: cannot infer key path type from context; consider explicitly specifying a root type
4 |
5 | let horta = [Planta(nome: "Salsa"), Planta(nome: "Sálvia")]
6 | print(horta.map(\.nome))
  |                 `- error: cannot infer key path type from context; consider explicitly specifying a root type
7 |
```

Conserte o de cima, compile de novo e veja o que sobrou.

## Avisos

`warning:` não impede o programa de rodar. É o amigo dizendo “funciona, mas é isso mesmo?”:

```swift main.swift
func regar(copos: Int) {
    var regador = "azul"

    if copos > 2 {
        print("Bastante água")
    }
}

regar(copos: 3)
```

```text
main.swift:2:9: warning: initialization of variable 'regador' was never used; consider replacing with assignment to '_' or removing it [#NoUsage]
 1 | func regar(copos: Int) {
 2 |     var regador = "azul"
   |         `- warning: initialization of variable 'regador' was never used; consider replacing with assignment to '_' or removing it [#NoUsage]
 3 |
 4 |     if copos > 2 {

[#NoUsage]: <https://docs.swift.org/compiler/documentation/diagnostics/no-usage>
```

O compilador notou que ninguém usa `regador`. Muitas vezes um aviso desses é o primeiro sinal de que você esqueceu uma linha. O `[#NoUsage]` do fim é o nome da **família** do aviso, bom para procurar a explicação na documentação.

## A mensagem que não ajuda

De vez em quando aparece esta:

```text
the compiler is unable to type-check this expression in reasonable time;
try breaking up the expression into distinct sub-expressions
```

O Swift tentou descobrir os tipos de uma conta comprida, eram combinações demais, e ele desistiu. No SwiftUI, a causa mais comum é outra: um **erro bobo dentro da tela**, que o compilador não conseguiu localizar. Duas saídas: quebre a expressão em partes com `let`, ou comente metade da tela até a mensagem mudar.

## Compilou e caiu

Erro de compilação acontece na sua mesa. **Queda** acontece com o programa rodando:

```swift main.swift
let plantas = ["Salsa", "Hortelã"]
print(plantas[5])
```

```text
Swift/ContiguousArrayBuffer.swift:695: Fatal error: Index out of range
```

`Index out of range` quer dizer que a lista não tem aquela posição. O compilador não tinha como saber. Repare no arquivo citado: ele é da **biblioteca do Swift**, e não seu, porque foi lá que a conferência falhou. Rodando pelo Xcode, o editor para na **sua** linha.

> [!sim] Leia em voz alta
>
> “Não consigo converter um texto em um inteiro, na linha 4.” Dita em português, a frase costuma mostrar o conserto.

> [!nao] Não saia pondo interrogação e exclamação
>
> Trocar sinais até o vermelho sumir é a forma mais rápida de trocar um erro na sua mesa por uma [queda no celular](/conceitos/o-perigo-da-exclamacao-em-swift) de alguém.

> [!atencao] Avisos viram ruído
>
> Com duzentos avisos na tela, ninguém vê o que importa. Mantenha em **zero**. Se um deles não se aplica, desde o Swift 6.4 dá para silenciar só naquela função com `@diagnose`, dizendo o motivo no próprio código.
