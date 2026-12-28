> [!definicao]
>
> Um **tipo associado** é um **espaço em branco dentro de um protocolo**. O protocolo diz “há um tipo aqui, chamado `Item`”, e cada tipo que o segue **decide qual é**. A palavra é `associatedtype`.

> [!analogia] Cada bicho com a sua casa
>
> O guia do zoológico diz: “todo animal tem uma **casa** e sabe voltar para ela”. Não diz qual. Para o peixe, é o aquário. Para o macaco, a árvore. A regra é uma, e a casa **muda com o bicho**. Só não vale o peixe voltar para a árvore: a casa dele, uma vez escolhida, é sempre a mesma.

```animacao
bicho-e-casa-sw
```

## O problema

Uma tela quer carregar uma lista. Às vezes de plantas, às vezes de regas. O protocolo não pode fixar `[Planta]`, e `[Any]` perderia a informação. O espaço em branco resolve:

```swift Fonte.swift
protocol Fonte<Item> {
    associatedtype Item
    func carregar() -> [Item]
}

struct FonteDeNomes: Fonte {
    func carregar() -> [String] { ["Salsa", "Alecrim"] }
}

struct FonteDeAlturas: Fonte {
    func carregar() -> [Double] { [15, 40.5] }
}
```

Nenhuma das duas escreveu “`Item` é `String`”. O compilador viu o retorno de `carregar` e concluiu. Se quiser deixar por escrito, dentro do tipo vai `typealias Item = String`.

## Usar

```swift main.swift
func mostrar<F: Fonte>(_ fonte: F) where F.Item: CustomStringConvertible {
    let itens = fonte.carregar()
    print(itens.count, "itens:", itens.map(\.description).joined(separator: " | "))
}

mostrar(FonteDeNomes())
mostrar(FonteDeAlturas())
```

```text
2 itens: Salsa | Alecrim
2 itens: 15.0 | 40.5
```

`F.Item` é “o `Item` **desta** fonte”. O `where` exige que ele saiba virar texto.

## Pedir um tipo certo

O `<Item>` depois do nome do protocolo, na primeira linha, permite dizer **qual** você quer. O nome técnico é *primary associated type*:

```swift main.swift
func somar(_ fonte: some Fonte<Double>) -> Double {
    fonte.carregar().reduce(0, +)
}

print(somar(FonteDeAlturas()))
```

```text
55.5
```

Entregar a fonte errada é barrado:

```swift main.swift
func somar(_ fonte: some Fonte<Double>) -> Double {
    fonte.carregar().reduce(0, +)
}

print(somar(FonteDeNomes()))
```

```text
main.swift:5:7: error: global function 'somar' requires the types 'String' and 'Double' be equivalent
1 | func somar(_ fonte: some Fonte<Double>) -> Double {
  |      `- note: where '(some Fonte<Double>).Item' = 'String'
2 |     fonte.carregar().reduce(0, +)
3 | }
4 |
5 | print(somar(FonteDeNomes()))
  |       `- error: global function 'somar' requires the types 'String' and 'Double' be equivalent
6 |
```

É a mesma notação de `some Collection<Int>` e `some Sequence<String>`.

## Guardar em uma variável

Uma variável que aceite **qualquer** fonte de textos usa [`any`](/conceitos/some-e-any-em-swift):

```swift main.swift
struct FonteFixa: Fonte {
    let lista: [String]
    func carregar() -> [String] { lista }
}

var fonte: any Fonte<String> = FonteDeNomes()
print(fonte.carregar().first ?? "-")

fonte = FonteFixa(lista: ["Cacto"])
print(fonte.carregar().first ?? "-")
```

```text
Salsa
Cacto
```

Se o tipo associado **entra** em um método, como em `func salvar(_ item: Item)`, uma variável `any Fonte`, sem dizer o item, não deixa chamar: o Swift não sabe o que caberia ali. Com `any Fonte<String>`, deixa.

Em livros e respostas antigas, você vai achar a mensagem `protocol can only be used as a generic constraint because it has Self or associated type requirements`. Era assim até o Swift 5.6. As duas saídas de hoje são as de cima.

## Protocolo com tipo associado ou tipo genérico

| | Tipo genérico: `Historico<Item>` | Protocolo com `associatedtype` |
| --- | --- | --- |
| Quem preenche | Quem **usa** | Quem **segue** |
| Quantas versões por tipo | Muitas: `<String>`, `<Double>` | Uma só |
| Responde | “De que é este histórico?” | “O que esta fonte entrega?” |

> [!sim] Declare o tipo principal no nome
>
> Escreva `protocol Fonte<Item>` desde o começo. Não custa nada e evita cláusulas `where` compridas em quem usa.

> [!nao] Não use onde um tipo comum basta
>
> Se toda fonte do aplicativo entrega `Planta`, escreva `[Planta]` no protocolo. Um espaço em branco com uma única resposta só dificulta a leitura.

> [!atencao] Uma escolha por tipo
>
> Um tipo segue `Fonte` **uma vez**. Não dá para a mesma struct ser fonte de `String` e de `Double`. Se precisar dos dois, faça duas structs, ou uma struct genérica `FonteDe<Item>`.
