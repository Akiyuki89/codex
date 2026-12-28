> [!definicao]
>
> **Cópia só quando muda** (*copy on write*) é o acordo que deixa as coleções do Swift serem **valores** sem custar caro. Ao copiar, as duas **dividem** o mesmo conteúdo. Só quando uma delas vai **escrever** é que o conteúdo é duplicado.

> [!analogia] A apostila dividida
>
> Dois colegas de quarto têm a mesma apostila para estudar. Comprar duas seria desperdício: **os dois leem a mesma**. No dia em que um quer **rabiscar**, ele tira uma xerox e rabisca na dele. O outro nem percebe. Se morasse sozinho, rabiscaria direto, sem xerox nenhuma.

```animacao
apostila-dividida-sw
```

## Ver acontecer

O programa abaixo pergunta o endereço do conteúdo de cada lista:

```swift main.swift
func endereco(_ lista: [Int]) -> UnsafePointer<Int>? {
    lista.withUnsafeBufferPointer { $0.baseAddress }
}

var original = Array(1...1_000)
var copia = original
print("dividem?", endereco(original) == endereco(copia))

copia[0] = 99
print("dividem?", endereco(original) == endereco(copia))
print(original[0], copia[0])

let antes = endereco(copia)
copia[1] = 98
print("mudou de lugar de novo?", endereco(copia) != antes)
```

```text
dividem? true
dividem? false
1 99
mudou de lugar de novo? false
```

Três momentos:

1. **Copiou, nada foi duplicado.** O mesmo endereço nas duas.
2. **Escreveu, duplicou.** Agora cada uma tem o seu, e a original ficou intacta.
3. **Escreveu de novo, não duplicou.** Só `copia` usa aquele conteúdo, então a mudança foi feita no lugar.

A pergunta que o Swift faz antes de cada escrita é “**sou o único** que usa isto?”. A resposta vem da [contagem de referências](/conceitos/contagem-automatica-de-referencias-arc-em-swift) do conteúdo.

## A cópia que ninguém pediu

O mecanismo tem um ponto cego. Se você segura uma segunda referência **sem precisar**, cada escrita paga uma cópia inteira:

```swift main.swift
struct Horta {
    var alturas = Array(repeating: 0, count: 100_000)

    mutating func comFoto(_ voltas: Int) -> Int {
        var mudancas = 0
        for i in 0..<voltas {
            let antes = alturas
            alturas[i] = i
            if antes[i] != alturas[i] { mudancas += 1 }
        }
        return mudancas
    }

    mutating func direto(_ voltas: Int) -> Int {
        var mudancas = 0
        for i in 0..<voltas {
            let antes = alturas[i]
            alturas[i] = i
            if antes != alturas[i] { mudancas += 1 }
        }
        return mudancas
    }
}

let relogio = ContinuousClock()
var a = Horta(), b = Horta()
var contas = [0, 0]

let lenta = relogio.measure { contas[0] = a.comFoto(500) }
let rapida = relogio.measure { contas[1] = b.direto(500) }
print("mesmo resultado?", contas[0] == contas[1])
print("a primeira leva mais de 100 vezes o tempo?", lenta > rapida * 100)
```

```text
mesmo resultado? true
a primeira leva mais de 100 vezes o tempo? true
```

As duas contam mudanças. A primeira guarda a **lista** de antes, e a segunda guarda só o **número** de antes. A linha `let antes = alturas` fez o conteúdo ter dois donos na hora de escrever: 500 cópias de cem mil números. No nosso ensaio, foram cerca de 20 milésimos de segundo contra 0,01, e compilar em modo release não ajudou. No aplicativo, isso aparece disfarçado: uma lista guardada para comparar “o antes e o depois” dentro de um laço.

## Nas suas structs

Uma struct sua copia os campos dela, um por um. Se um campo é `Array` ou `String`, **ele** já traz a economia. É por isso que quase nunca é preciso fazer nada.

O caso raro é uma struct que embrulha uma **classe** com muito conteúdo. Aí você escreve a pergunta à mão:

```swift main.swift
final class Pixels {
    var valores: [Int]
    init(_ valores: [Int]) { self.valores = valores }
}

struct Imagem {
    private var pixels = Pixels([1, 2, 3])
    var valores: [Int] { pixels.valores }

    mutating func pintar(_ posicao: Int, _ cor: Int) {
        if !isKnownUniquelyReferenced(&pixels) {
            print("(dividida: copiando)")
            pixels = Pixels(pixels.valores)
        }
        pixels.valores[posicao] = cor
    }
}

var a = Imagem()
a.pintar(0, 9)
var b = a
b.pintar(0, 7)
b.pintar(1, 7)
print(a.valores, b.valores)
```

```text
(dividida: copiando)
[9, 2, 3] [7, 7, 3]
```

`isKnownUniquelyReferenced` é a pergunta “sou o único?”. A primeira pintura não copiou, a segunda copiou uma vez, e a terceira já não precisou. Sem essa conferência, pintar `b` mudaria `a`, e a struct **mentiria** sobre ser um valor.

| Ação | Custo |
| --- | --- |
| `let copia = lista` | Quase zero |
| Passar a lista a uma função que só lê | Quase zero |
| Escrever, sendo o único dono | Quase zero |
| Escrever, com outro dono vivo | **Uma cópia inteira** |

> [!sim] Altere no lugar
>
> `horta.plantas[i].regar()` mexe direto. Já `var p = horta.plantas; p[i].regar(); horta.plantas = p` cria dois donos e copia a lista toda.

> [!nao] Não troque por classe por medo de cópia
>
> “Minha lista tem dez mil itens, vou pôr numa classe” resolve um custo que não existe e cria um objeto que todos podem mudar.

> [!atencao] A cópia é rasa
>
> Copiar uma lista de **objetos** duplica os endereços, e não os objetos. As duas listas são independentes: acrescentar em uma não afeta a outra. Os objetos continuam os mesmos, e mudar um deles aparece nas duas.
