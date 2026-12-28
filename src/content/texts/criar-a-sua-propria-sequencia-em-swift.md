> [!definicao]
>
> Uma **sequência** é qualquer coisa que sabe entregar **um item de cada vez**. Quem faz a entrega é o **iterador**, com um único método: `next()`. Quando ele devolve `nil`, acabou.

> [!analogia] A máquina de senhas
>
> Na padaria, a máquina de senhas não tem um rolo com todos os números impressos. Ela guarda **só o último** e, a cada apertão, soma um e entrega. Ela poderia seguir para sempre. Quem decide quando parar é **quem aperta**. Um iterador é isso: a memória de onde está e um botão.

```animacao
maquina-de-senhas-sw
```

## Os dias de rega

A planta foi regada no dia 3 e bebe a cada 4 dias. Queremos percorrer as próximas datas até o fim do mês:

```swift Regas.swift
struct DiasDeRega: Sequence, IteratorProtocol {
    var dia: Int
    let intervalo: Int
    let ate: Int

    mutating func next() -> Int? {
        guard dia + intervalo <= ate else { return nil }
        dia += intervalo
        return dia
    }
}
```

```swift main.swift
let regas = DiasDeRega(dia: 3, intervalo: 4, ate: 30)

for dia in regas {
    print(dia, terminator: " ")
}
print()

print(regas.map { "dia \($0)" }.prefix(2))
print(regas.filter { $0 > 20 }, regas.reduce(0) { conta, _ in conta + 1 })
```

```text
7 11 15 19 23 27
["dia 7", "dia 11"]
[23, 27] 6
```

Escrevemos **um** método e ganhamos dezenas. Tudo o que você viu em [map, filter e reduce](/conceitos/map-filter-e-reduce-em-swift) foi escrito em cima do `next()`.

## O que o for faz por baixo

O `for in` é um atalho. Ele vira isto:

```swift main.swift
var iterador = DiasDeRega(dia: 3, intervalo: 4, ate: 12).makeIterator()

while let dia = iterador.next() {
    print("regar no dia", dia)
}
```

```text
regar no dia 7
regar no dia 11
```

Quando o tipo é a própria sequência **e** o próprio iterador, como aqui, o `makeIterator()` vem pronto e entrega uma cópia. Por isso o `for`, o `map` e o `filter` do exemplo anterior começaram todos do dia 3, sem um estragar o do outro.

## Sem criar tipo

```swift main.swift
let dias = sequence(first: 3) { $0 + 4 }
print(Array(dias.prefix(5)))

let metades = sequence(first: 100) { valor in valor > 5 ? valor / 2 : nil }
print(Array(metades))
```

```text
[3, 7, 11, 15, 19]
[100, 50, 25, 12, 6, 3]
```

A primeira **não tem fim**. O `prefix(5)` pede cinco e vai embora. Sem ele, `Array(dias)` tentaria montar uma lista infinita até o programa ser encerrado.

Existe também `stride(from:to:by:)`, que resolve o caso de somar sempre o mesmo passo.

## Sequence ou Collection

| | `Sequence` | `Collection` |
| --- | --- | --- |
| Promete | Entregar um por um | Ter começo, fim e posições |
| Dá para percorrer de novo? | Não é garantido | Sim |
| Tem `count` e `[posição]`? | Não | Sim |
| Exemplos | Linhas chegando da rede, a máquina de senhas | `Array`, `String`, `Set` |

Se os itens já estão guardados em algum lugar, você quer uma `Collection`. Muitas vezes, basta expor a lista interna, e nem precisa de tipo novo.

## Embrulhar uma lista

Um tipo que **contém** uma lista pode emprestar o iterador dela:

```swift main.swift
struct Horta: Sequence {
    private var plantas = ["Salsa", "Alecrim"]

    func makeIterator() -> some IteratorProtocol<String> {
        plantas.makeIterator()
    }
}

for planta in Horta() { print(planta) }
```

```text
Salsa
Alecrim
```

O `some IteratorProtocol<String>` esconde qual é o iterador de verdade, e deixa você trocar a lista por outra coisa depois. Veja [some e any](/conceitos/some-e-any-em-swift).

> [!sim] Comece pelo sequence(first:next:)
>
> Para um uso só, uma linha resolve. Crie o tipo quando ele tiver **nome** no assunto, como `DiasDeRega`, e aparecer em mais de um lugar.

> [!nao] Não percorra duas vezes sem saber
>
> `Sequence` não promete recomeçar. Uma sequência que lê linhas de um arquivo pode vir vazia na segunda volta. Precisa de duas passadas? Guarde em um `Array`.

> [!atencao] Existe a versão que espera
>
> Quando o próximo item **demora**, como mensagens que chegam da rede, o protocolo é outro: [AsyncSequence](/conceitos/asyncsequence-em-swift), percorrido com `for await`. O desenho é o mesmo, com um `next()` que pode esperar.
