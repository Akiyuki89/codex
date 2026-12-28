> [!definicao]
>
> **`break`** encerra a repetição. **`continue`** abandona a volta atual e vai para a próxima. Um **rótulo** é um nome colado no laço, usado quando há um dentro do outro.

> [!analogia] Procurar a chave
>
> Você procura a chave de casa. Entra na cozinha e abre gaveta por gaveta. Gaveta trancada? **Pula** para a próxima. Achou a chave? Você não continua abrindo gavetas, e nem vai olhar o quarto: **a busca na casa inteira acabou**. Sair só da cozinha não bastaria.

```animacao
procurar-a-chave-sw
```

## Pular e parar

```swift main.swift
let vasos = ["Salsa", "", "Hortelã", "Cacto", "Alecrim"]

for planta in vasos {
    if planta.isEmpty { continue }
    if planta == "Cacto" { break }
    print("Regando", planta)
}
print("Fim")
```

```text
Regando Salsa
Regando Hortelã
Fim
```

O vaso vazio foi pulado. No cacto, o laço acabou, e o alecrim nem foi visto.

## Um laço dentro do outro

A horta tem prateleiras, e cada prateleira tem vasos. Queremos **o primeiro** vaso seco:

```swift main.swift
let prateleiras = [
    [55, 60],
    [48, 12, 50],
    [9, 70],
]

busca: for (andar, vasos) in prateleiras.enumerated() {
    for (posicao, umidade) in vasos.enumerated() {
        if umidade < 20 {
            print("Seco: andar \(andar), posição \(posicao)")
            break busca
        }
    }
}
```

```text
Seco: andar 1, posição 1
```

`busca:` é o rótulo. Sem ele, o `break` sairia só do laço de dentro, e o programa acharia também o vaso do último andar. O `continue` aceita rótulo do mesmo jeito: `continue busca` iria para a próxima **prateleira**.

## A pegadinha do switch

```swift main.swift
let ordens = ["regar", "parar", "adubar"]

for ordem in ordens {
    switch ordem {
    case "parar":
        break
    default:
        print("Fazendo:", ordem)
    }
}
```

```text
Fazendo: regar
Fazendo: adubar
```

O `adubar` saiu. O `break` encerrou **o switch**, e não o `for`. Para parar a repetição, dê nome a ela:

```swift main.swift
let ordens = ["regar", "parar", "adubar"]

fila: for ordem in ordens {
    switch ordem {
    case "parar":
        break fila
    default:
        print("Fazendo:", ordem)
    }
}
```

```text
Fazendo: regar
```

Dentro de um `switch`, o `break` sozinho tem um uso: dizer “neste caso, não faça nada”, porque um caso vazio não compila.

## fallthrough

Quem vem de C pode sentir falta de um caso que continua no seguinte. A palavra existe: `fallthrough`. É rara. Para dois casos com a mesma resposta, escreva `case "sol", "luz":`.

## Muitas vezes, uma função

```swift main.swift
func primeiroSeco(em prateleiras: [[Int]]) -> (andar: Int, posicao: Int)? {
    for (andar, vasos) in prateleiras.enumerated() {
        if let posicao = vasos.firstIndex(where: { $0 < 20 }) {
            return (andar, posicao)
        }
    }
    return nil
}

print(primeiroSeco(em: [[55, 60], [48, 12, 50]]) as Any)
```

```text
Optional((andar: 1, posicao: 1))
```

O `return` sai de quantos laços houver, e o nome da função conta o que se procura. Quando você pensar em usar um rótulo, tente isto primeiro.

> [!atencao] O defer roda na saída antecipada
>
> `break`, `continue` e `return` não pulam a limpeza. Um [defer](/conceitos/defer-em-swift) escrito dentro da volta é executado ao fim dela, qualquer que seja a porta de saída.
