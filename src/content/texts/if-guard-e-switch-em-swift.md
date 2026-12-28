> [!definicao]
>
> Decidir é fazer uma **pergunta de sim ou não** e seguir por um caminho. **`if`** faz uma coisa ou outra. **`guard`** confere uma exigência e **sai** se ela não for cumprida. **`switch`** compara um valor com uma lista de casos.

> [!analogia] O porteiro do cinema
>
> Na porta da sala, o porteiro confere: tem ingresso? É desta sala? É deste horário? Quem não passa, **volta dali mesmo**. Quem passa não ouve mais pergunta nenhuma e assiste ao filme em paz. Seria estranho ele deixar todos entrarem e perguntar pelo ingresso no meio da sessão. O `guard` é esse porteiro.

```animacao
porteiro-do-cinema-sw
```

## if: um caminho ou outro

```swift main.swift
let diasSemRega = 3
var choveu = false

if choveu {
    print("Hoje não precisa.")
} else if diasSemRega >= 3 {
    print("Regue agora.")
} else {
    print("Pode esperar.")
}
```

```text
Regue agora.
```

Não há parênteses em volta da pergunta, e as chaves são **obrigatórias**, até para uma linha só. A pergunta tem de dar `true` ou `false`.

Para juntar perguntas: `&&` é “e”, `||` é “ou”, `!` é “não”. O Swift para na primeira que decide: em `a && b`, se `a` é falso, `b` nem é calculado.

## guard: resolver na porta

Uma função com três exigências, escrita com `if`, vira uma escada:

```swift Escada.swift
func regarEscada(planta: String, ml: Int, regador: Int) -> String {
    if !planta.isEmpty {
        if ml > 0 {
            if ml <= regador {
                return "Reguei \(planta) com \(ml) ml"
            } else {
                return "Falta água no regador"
            }
        } else {
            return "Quantidade inválida"
        }
    } else {
        return "Qual planta?"
    }
}
```

O que interessa está no degrau mais fundo, e cada recusa ficou longe da pergunta que a causou. Com `guard`:

```swift main.swift
func regar(planta: String, ml: Int, regador: Int) -> String {
    guard !planta.isEmpty else { return "Qual planta?" }
    guard ml > 0 else { return "Quantidade inválida" }
    guard ml <= regador else { return "Falta água no regador" }

    return "Reguei \(planta) com \(ml) ml"
}

print(regar(planta: "Alecrim", ml: 200, regador: 1000))
print(regar(planta: "Alecrim", ml: 2000, regador: 1000))
print(regar(planta: "", ml: 200, regador: 1000))
```

```text
Reguei Alecrim com 200 ml
Falta água no regador
Qual planta?
```

Lê-se “garanta que… senão, saia”. A saída é **obrigatória**. Esqueceu, não compila:

```swift main.swift
func regar(ml: Int) {
    guard ml > 0 else {
        print("Quantidade inválida")
    }
    print("Regando \(ml) ml")
}
```

```text
main.swift:4:5: error: 'guard' body must not fall through, consider using a 'return' or 'throw' to exit the scope
2 |     guard ml > 0 else {
3 |         print("Quantidade inválida")
4 |     }
  |     `- error: 'guard' body must not fall through, consider using a 'return' or 'throw' to exit the scope
5 |     print("Regando \(ml) ml")
6 | }
```

Essa cobrança é a graça do `guard`: depois dele, o compilador e quem lê têm **certeza** de que `ml` é maior que zero.

## switch: um valor, vários casos

```swift main.swift
enum Luz { case sol, meiaSombra, sombra }

func lugar(para luz: Luz) -> String {
    switch luz {
    case .sol:
        return "Parapeito"
    case .meiaSombra, .sombra:
        return "Mesa da sala"
    }
}

print(lugar(para: .sol), "/", lugar(para: .sombra))
```

```text
Parapeito / Mesa da sala
```

Duas diferenças para quem vem de C, Java ou JavaScript:

- **Não há `break`.** Cada caso termina sozinho e não escorrega para o de baixo.
- **Todos os casos precisam de resposta.** Se faltar um, não compila.

```swift main.swift
enum Luz { case sol, meiaSombra, sombra }

func lugar(para luz: Luz) -> String {
    switch luz {
    case .sol: return "Parapeito"
    case .sombra: return "Mesa da sala"
    }
}
```

```text
main.swift:4:5: error: switch must be exhaustive
2 |
3 | func lugar(para luz: Luz) -> String {
4 |     switch luz {
  |     |- error: switch must be exhaustive
  |     `- note: add missing case: '.meiaSombra'
5 |     case .sol: return "Parapeito"
6 |     case .sombra: return "Mesa da sala"
```

Isso parece rigidez, e é um presente. No dia em que você criar o caso `.estufa`, o compilador lista **todas** as telas que ainda não sabem o que fazer com ele.

O `switch` também aceita números, textos, intervalos e formatos. É o assunto de [casamento de padrões](/conceitos/casamento-de-padroes-em-swift).

## Qual usar

| Situação | Use |
| --- | --- |
| Fazer algo só quando for verdade | `if` |
| Conferir exigências no começo de uma função | `guard` |
| Três ou mais respostas possíveis para o mesmo valor | `switch` |
| Abrir um valor que pode faltar | [`if let` ou `guard let`](/conceitos/if-let-e-guard-let-em-swift) |

> [!nao] Não ponha default por preguiça
>
> Num enum seu, o `default` cala o compilador. O caso novo cai nele em silêncio, e a tela mostra a coisa errada. Reserve o `default` para números e textos, que têm valores sem fim.

> [!atencao] Enum dos outros pode crescer
>
> Um enum da Apple pode ganhar caso em uma versão futura do iOS. Para eles existe `@unknown default`: ele trata o que ainda não foi inventado **e** continua avisando quando faltar um caso que você já poderia tratar.
