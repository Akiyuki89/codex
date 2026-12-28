> [!definicao]
>
> Uma **repetição** (*loop*) executa o mesmo trecho várias vezes. **`for in`** repete **para cada item**. **`while`** repete **enquanto** algo for verdade. Um **intervalo** (*range*) é um pedaço de números com começo e fim.

> [!analogia] A pilha de louça
>
> Você olha a pia: oito pratos. Pega um, lava, põe no escorredor, pega o próximo. Ninguém escreve “lave o prato 1, lave o prato 2”. A ordem é uma só: **para cada prato, lave**. Já a panela queimada é diferente. Ali a ordem é **esfregue enquanto estiver suja**, e você não sabe quantas vezes serão.

```animacao
pilha-de-louca-sw
```

## Para cada item

```swift main.swift
let horta = ["Salsa", "Hortelã", "Alecrim"]

for planta in horta {
    print("Regando \(planta)")
}
```

```text
Regando Salsa
Regando Hortelã
Regando Alecrim
```

`planta` nasce a cada volta e vale só dentro das chaves. Não há contador para errar.

Precisa do número também? Use `enumerated()`:

```swift main.swift
let horta = ["Salsa", "Hortelã", "Alecrim"]

for (indice, planta) in horta.enumerated() {
    print("\(indice + 1)º vaso: \(planta)")
}
```

```text
1º vaso: Salsa
2º vaso: Hortelã
3º vaso: Alecrim
```

## Intervalos

```swift main.swift
for dia in 1...3 {
    print("Dia \(dia)", terminator: "  ")
}
print()

for posicao in 0..<3 {
    print("Posição \(posicao)", terminator: "  ")
}
print()

print((1...10).contains(10), (1..<10).contains(10))
```

```text
Dia 1  Dia 2  Dia 3
Posição 0  Posição 1  Posição 2
true false
```

- `1...3`: de 1 até 3, **com** o 3. Chama-se intervalo fechado.
- `0..<3`: de 0 até **antes** do 3. É o das posições de uma lista, que começam no zero.

O começo não pode ser maior que o fim. `5...1` compila e **derruba** o programa. Atenção quando o fim vem de uma conta, como `1...lista.count` com a lista vazia:

```swift main.swift
let vazia: [String] = []

for numero in 1...vazia.count {
    print(numero)
}
```

```text
Swift/ClosedRange.swift:411: Fatal error: Range requires lowerBound <= upperBound
```

Com `0..<vazia.count`, a repetição só não faria nada.

## Com passo

```swift main.swift
for hora in stride(from: 8, to: 20, by: 4) {
    print("Rega às \(hora)h")
}

for contagem in stride(from: 3, through: 0, by: -1) {
    print(contagem, terminator: " ")
}
print()
```

```text
Rega às 8h
Rega às 12h
Rega às 16h
3 2 1 0
```

`to` para antes do fim, e `through` pode chegar nele. Para só inverter, `(1...3).reversed()`.

## Enquanto

```swift main.swift
var umidade = 20
var copos = 0

while umidade < 60 {
    umidade += 15
    copos += 1
}
print("Foram \(copos) copos, umidade em \(umidade)%")
```

```text
Foram 3 copos, umidade em 65%
```

Quando não se sabe quantas voltas serão, use `while`. O cuidado é ter algo, dentro do laço, que aproxime do fim. Se ninguém mexer na `umidade`, o programa gira para sempre.

`repeat { } while` faz a pergunta **depois**, então roda pelo menos uma vez. Serve para menus e novas tentativas.

## Quando nem precisa repetir

| Você quer | Em vez do `for` |
| --- | --- |
| Uma lista nova a partir de outra | `map` |
| Só alguns itens | `filter` |
| Somar tudo | `reduce` |
| Saber se há algum | `contains(where:)` |

Todos em [map, filter e reduce](/conceitos/map-filter-e-reduce-em-swift). O `for` continua ótimo quando a volta **faz** alguma coisa, como escrever, salvar ou parar no meio.

> [!nao] Não mexa na lista que está percorrendo pelo número
>
> Apagar o item 2 enquanto o laço vai de 0 até o fim faz a lista encurtar, e a última posição deixa de existir: queda. Use `removeAll(where:)`.

> [!atencao] O for trabalha numa foto da lista
>
> Ao começar, `for planta in horta` guarda a lista daquele momento. Se o corpo do laço fizer `horta.append(...)`, as voltas **não** aumentam: a novidade não estava na foto. Não há queda nem repetição infinita. Isso vem do jeito como o Swift [copia listas](/conceitos/copia-so-quando-muda-em-swift).
