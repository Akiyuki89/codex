> [!definicao]
>
> As duas palavras vão antes de um **protocolo**. **`some Planta`**: “**um** tipo específico que segue `Planta`, e não vou dizer qual”. **`any Planta`**: “uma **caixa** que pode guardar **qualquer** tipo que siga `Planta`, e trocar depois”.

> [!analogia] O prato do dia e a caixa surpresa
>
> O restaurante anuncia **“prato do dia”**. Você não sabe qual é. A cozinha sabe, e é **o mesmo** para todas as mesas. Isso é o `some`. Já na **caixa surpresa**, cada uma pode trazer uma coisa: um livro, uma caneca, um par de meias. Só abrindo cada caixa. Isso é o `any`.

```animacao
prato-e-caixa-sw
```

## O cenário

```swift Regavel.swift
protocol Regavel {
    var nome: String { get }
    func ml() -> Int
}

struct Erva: Regavel {
    let nome: String
    func ml() -> Int { 150 }
}

struct Cacto: Regavel {
    let nome: String
    func ml() -> Int { 20 }
}
```

## some em um parâmetro

```swift main.swift
func regar(_ planta: some Regavel) {
    print("\(planta.nome): \(planta.ml()) ml")
}

regar(Erva(nome: "Salsa"))
regar(Cacto(nome: "Mandacaru"))
```

```text
Salsa: 150 ml
Mandacaru: 20 ml
```

Em **cada chamada**, há um tipo só, e o compilador sabe qual. É a forma curta de um [generic](/conceitos/generics-em-swift): `func regar<P: Regavel>(_ planta: P)`.

## some no retorno

Quem escreve a função escolhe o tipo e não o conta:

```swift main.swift
func sugestao() -> some Regavel {
    Erva(nome: "Manjericão")
}

print(sugestao().nome)
```

```text
Manjericão
```

Amanhã ela pode devolver outro tipo, e ninguém precisa mudar nada. Só não pode devolver tipos **diferentes** conforme o caminho:

```swift main.swift
func sugestao(temSol: Bool) -> some Regavel {
    if temSol {
        return Cacto(nome: "Mandacaru")
    } else {
        return Erva(nome: "Salsa")
    }
}
```

```text
main.swift:1:6: error: function declares an opaque return type 'some Regavel', but the return statements in its body do not have matching underlying types [#OpaqueTypeInference]
1 | func sugestao(temSol: Bool) -> some Regavel {
  |      `- error: function declares an opaque return type 'some Regavel', but the return statements in its body do not have matching underlying types [#OpaqueTypeInference]
2 |     if temSol {
3 |         return Cacto(nome: "Mandacaru")
  |                `- note: return statement has underlying type 'Cacto'
4 |     } else {
5 |         return Erva(nome: "Salsa")
  |                `- note: return statement has underlying type 'Erva'
6 |     }
7 | }

[#OpaqueTypeInference]: <https://docs.swift.org/compiler/documentation/diagnostics/opaque-type-inference>
```

O prato do dia é um só. É por isso que o SwiftUI escreve `var body: some View`. O tipo verdadeiro de uma tela é enorme, porque leva dentro o tipo de cada texto, botão e ajuste. O `some View` evita que você o escreva.

## any: a caixa

Uma horta tem ervas **e** cactos na mesma lista:

```swift main.swift
var horta: [any Regavel] = [Erva(nome: "Salsa"), Cacto(nome: "Mandacaru")]
horta.append(Erva(nome: "Hortelã"))

print(horta.reduce(0) { $0 + $1.ml() })

for planta in horta {
    if let cacto = planta as? Cacto { print("cuidado com", cacto.nome) }
}
```

```text
320
cuidado com Mandacaru
```

Com `[some Regavel]` não daria: a lista toda teria de ser de um tipo.

Uma `any` cabe em uma função que pede `some`. O Swift **abre a caixa** na hora da chamada. Se `regar` do primeiro exemplo recebesse `horta[0]`, funcionaria.

## O preço da caixa

| | `some` | `any` |
| --- | --- | --- |
| Quantos tipos | Um, fixo | Qualquer um, e pode trocar |
| Quem sabe qual é | O compilador | Só com o programa rodando |
| Chamar um método | Direto | Consulta uma tabela |
| Memória | A do próprio tipo | Uma caixa de 40 bytes aqui; valor grande vai para fora dela |
| Comparar dois com `==` | Funciona, se forem `Equatable` | Não compila |

O último item surpreende. Duas caixas podem ter tipos diferentes, e comparar uma erva com um cacto não tem resposta. O compilador recusa.

## Como escolher

1. Um tipo só, que você conhece? Escreva **o tipo**: `Erva`.
2. Um tipo só por vez, que você não quer fixar? **`some`**.
3. Tipos diferentes juntos, ou uma variável que troca de tipo? **`any`**.
4. Os tipos são poucos e todos seus? Talvez um [enum](/conceitos/enums-com-valores-associados-em-swift) seja melhor que os três.

> [!sim] Injeção de dependência aceita os dois
>
> Uma classe que guarda `let fonte: any FonteDeClima` é simples de escrever, e o custo da caixa some perto de uma chamada de rede. Não a transforme em genérica só para fugir do `any`.

> [!nao] Não ponha any em uma lista enorme
>
> Dez mil caixas são dez mil consultas e, se os valores forem grandes, dez mil pedaços espalhados pela memória. Numa conta feita a cada quadro da animação, isso aparece.

> [!atencao] A palavra any é um aviso
>
> Durante anos, `Regavel` sozinho já queria dizer a caixa, e muita gente a usava sem saber. O `any` existe para **mostrar** que há um custo ali. Em código com o Swift 6, protocolos simples ainda aceitam ficar sem a palavra. Escreva-a sempre.
