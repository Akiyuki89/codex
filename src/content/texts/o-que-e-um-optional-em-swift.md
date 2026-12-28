> [!definicao]
>
> Um **optional** é um valor que **pode faltar**. Escreve-se com uma interrogação depois do tipo: `String?` é “um texto, ou nada”. O nada se chama **`nil`**.

> [!analogia] A caixa de presente
>
> Alguém lhe entrega uma **caixa fechada**. Pode ter uma caneca. Pode estar vazia. Você não toma café na caixa: primeiro **abre e olha**. Se houver caneca, usa a caneca. Se não houver, pensa em outra coisa. O optional é a caixa. O Swift não deixa você beber nela.

```animacao
caixa-de-presente-sw
```

## O problema que ele resolve

A planta nova ainda não foi regada. O que pôr em “última rega”? Zero? Menos um? Um texto vazio? Cada pessoa inventa uma resposta, e um dia alguém faz conta com o -1.

O Swift tem uma resposta só, e ela aparece no tipo:

```swift main.swift
struct Planta {
    let nome: String
    var diaDaUltimaRega: Int?
}

var alecrim = Planta(nome: "Alecrim", diaDaUltimaRega: nil)
print(alecrim.diaDaUltimaRega as Any)

alecrim.diaDaUltimaRega = 14
print(alecrim.diaDaUltimaRega as Any)
```

```text
nil
Optional(14)
```

O segundo não é `14`. É **uma caixa com 14 dentro**, e o `print` mostra a caixa. Se `Optional(...)` aparecer numa tela do seu aplicativo, é sinal de que você mostrou a caixa, e não o conteúdo. (O `as Any` só diz ao compilador que mostrar a caixa é de propósito.)

## Não dá para usar sem abrir

```swift main.swift
let ultima: Int? = 14
let proxima = ultima + 4
```

```text
main.swift:2:15: error: value of optional type 'Int?' must be unwrapped to a value of type 'Int'
1 | let ultima: Int? = 14
2 | let proxima = ultima + 4
  |               |- error: value of optional type 'Int?' must be unwrapped to a value of type 'Int'
  |               |- note: coalesce using '??' to provide a default when the optional value contains 'nil'
  |               `- note: force-unwrap using '!' to abort execution if the optional value contains 'nil'
3 |
```

Leia assim: “o valor do tipo optional `Int?` precisa ser aberto para virar `Int`”. O verbo em inglês é *unwrap*, desembrulhar.

E as duas notas são as duas saídas: escolher um valor reserva com `??`, ou forçar com `!`, que [derruba o programa](/conceitos/o-perigo-da-exclamacao-em-swift) se a caixa estiver vazia. A saída mais usada nem aparece ali, e é o `if let`:

```swift main.swift
let ultima: Int? = 14

if let dia = ultima {
    print("Próxima rega: dia \(dia + 4)")
} else {
    print("Ainda não foi regada")
}
```

```text
Próxima rega: dia 18
```

Dentro das chaves, `dia` é um `Int` comum. A caixa ficou para trás.

## O ganho escondido

O contrário vale ouro: um tipo **sem** interrogação **nunca** está vazio. Se a função devolve `Planta`, vem uma planta. Você não escreve “se não for nulo” por garantia em toda parte.

Em muitas linguagens, qualquer objeto pode ser nulo a qualquer momento, e o esquecimento vira uma queda no celular de alguém. Aqui, o esquecimento vira um erro de compilação na sua mesa.

## Por dentro

A interrogação é um apelido. O tipo de verdade é um [enum](/conceitos/enums-com-valores-associados-em-swift) com dois casos:

```swift main.swift
let a: Int? = 14
let b: Optional<Int> = .some(14)
print(a == b)

switch a {
case .none: print("caixa vazia")
case .some(let valor): print("dentro havia \(valor)")
}
```

```text
true
dentro havia 14
```

`nil` é só um jeito curto de escrever `.none`. Não há mágica nem endereço zero: é um tipo comum, escrito em Swift, que ganhou sintaxe própria por ser muito usado.

## Os caminhos para abrir

| Você quer | Use |
| --- | --- |
| Fazer algo só se houver valor | [`if let`](/conceitos/if-let-e-guard-let-em-swift) |
| Sair da função se não houver | [`guard let`](/conceitos/if-let-e-guard-let-em-swift) |
| Um valor reserva | [`??`](/conceitos/encadeamento-opcional-e-valor-padrao-em-swift) |
| Seguir até onde der | [`?.`](/conceitos/encadeamento-opcional-e-valor-padrao-em-swift) |
| Transformar o que está dentro | [`map`](/conceitos/map-e-flatmap-em-optionals-em-swift) |

> [!sim] Use quando a falta tem significado
>
> “Ainda não foi regada” é informação. “A lista de fotos está vazia” já cabe em uma lista vazia: `[Foto]` basta, sem interrogação.

> [!nao] Não ponha interrogação para calar o compilador
>
> Um `nome: String?` na planta obriga **todas** as telas a decidir o que fazer com uma planta sem nome. Se toda planta tem nome, exija no construtor.

> [!atencao] Vazio e ausente são diferentes
>
> `""` é um texto que existe e não tem letras. `nil` é não ter texto. Num formulário, `""` pode ser “a pessoa apagou o apelido”, e `nil`, “a pessoa nunca mexeu nesse campo”. Ao falar com um servidor, trocar um pelo outro apaga dados.
