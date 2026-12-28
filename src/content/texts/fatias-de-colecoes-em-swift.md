> [!definicao]
>
> Uma **fatia** é um **pedaço de uma coleção visto no lugar**, sem copiar. Numa lista, o tipo é `ArraySlice`. Num texto, é `Substring`.

> [!analogia] A moldura sobre a foto
>
> Você tem uma foto grande da turma e quer mostrar só a segunda fila. Em vez de recortar, põe uma **moldura de papelão** por cima. A foto é a mesma, nada foi copiado. E o aluno que era o sétimo continua sendo **o sétimo da foto**, mesmo sendo o primeiro que aparece na moldura.

```animacao
moldura-na-foto-sw
```

## Tirar um pedaço

```swift main.swift
let horta = ["Salsa", "Hortelã", "Alecrim", "Coentro", "Sálvia"]

print(horta[1...2])
print(horta.prefix(2), horta.suffix(2))
print(horta.dropFirst(), horta.dropLast(4))
print(type(of: horta[1...2]))
```

```text
["Hortelã", "Alecrim"]
["Salsa", "Hortelã"] ["Coentro", "Sálvia"]
["Hortelã", "Alecrim", "Coentro", "Sálvia"] ["Salsa"]
ArraySlice<String>
```

Para “os próximos três”, sem se preocupar com o tamanho da lista, `prefix(3)` é o caminho.

## A numeração não recomeça

```swift main.swift
let horta = ["Salsa", "Hortelã", "Alecrim", "Coentro", "Sálvia"]
let meio = horta[2...3]

print(meio.startIndex, meio[2], meio.first!)
print(meio[0])
```

```text
2 Alecrim Alecrim
Swift/SliceBuffer.swift:317: Fatal error: Index out of bounds
```

O item que era o 2 **continua sendo o 2**. O zero não existe na moldura, e pedi-lo derruba o programa. Três jeitos de não cair nessa:

- `meio.first` no lugar de `meio[0]`.
- `meio[meio.startIndex]` quando precisar da posição.
- `Array(meio)` para recomeçar do zero.

Por que o Swift faz assim? Porque uma posição achada na fatia **vale na lista inteira**. Achou o vaso seco no pedaço, pode regar na original com o mesmo número.

## Passar do limite

```swift main.swift
let poucas = ["Salsa", "Hortelã"]

print(poucas.prefix(10))
print(poucas.dropFirst(5))
```

```text
["Salsa", "Hortelã"]
[]
```

`prefix` e companhia aceitam mais do que existe e entregam o que há. Já `poucas[0..<10]` **derruba** o programa. Para tamanho que vem de fora, use `prefix`.

## Percorrer em blocos

Mostrar fotos de três em três é cortar várias fatias:

```swift main.swift
extension Array {
    func emBlocos(de tamanho: Int) -> [ArraySlice<Element>] {
        stride(from: 0, to: count, by: tamanho).map { inicio in
            self[inicio..<Swift.min(inicio + tamanho, count)]
        }
    }
}

let fotos = Array(1...7)
print(fotos.emBlocos(de: 3))
```

```text
[ArraySlice([1, 2, 3]), ArraySlice([4, 5, 6]), ArraySlice([7])]
```

O pacote `swift-algorithms`, da Apple, traz isso pronto com o nome `chunks(ofCount:)`.

## Texto: Substring

```swift main.swift
let linha = "Alecrim: varanda, sol pleno"
let nome = linha.prefix { $0 != ":" }

print(nome, type(of: nome))

func guardar(_ nome: String) { print("guardei", nome) }
guardar(String(nome))
```

```text
Alecrim Substring
guardei Alecrim
```

O `prefix`, com uma pergunta, pega enquanto a resposta for sim. O resultado é `Substring`, e uma função que pede `String` não o aceita: é preciso converter. É proposital, pelo motivo a seguir.

## A fatia segura a coleção inteira

A moldura precisa da foto. Uma `Substring` de dez letras tirada de um texto de 5 MB mantém os **5 MB na memória** enquanto ela existir. Vale o mesmo para `ArraySlice`.

| Situação | Faça |
| --- | --- |
| Usar agora, dentro da função | Fique com a fatia: é de graça |
| Guardar numa propriedade ou devolver | `Array(fatia)` ou `String(fatia)` |
| Função que só lê e aceita os dois | Receba `some Collection<Int>` ou `some StringProtocol` |

> [!sim] Fatie para dividir trabalho
>
> Algoritmos que cortam a lista ao meio, como a busca binária, ficam baratos com fatias, porque nenhum corte copia itens.

> [!atencao] Mudar a fatia cria uma cópia
>
> Se você fizer `var parte = horta[0...1]` e trocar um item de `parte`, a `horta` **não** muda. No momento da escrita, a fatia ganha a sua própria memória. Já `horta[0...1] = ["Tomilho"]` altera a lista original, e pode até mudar o tamanho dela.
