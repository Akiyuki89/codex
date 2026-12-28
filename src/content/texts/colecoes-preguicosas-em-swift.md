> [!definicao]
>
> Uma coleção **preguiçosa** (`lazy`) não faz a conta de todos os itens na hora. Ela **anota** o que fazer e só trabalha quando alguém pede um item, e **só** naquele item.

> [!analogia] O pastel frito na hora
>
> Uma barraca pode fritar os duzentos pastéis de manhã. Se aparecerem cinco clientes, foram 195 à toa. A outra deixa a massa pronta e frita **quando o cliente pede**. Quem pede três, espera três. O detalhe: se alguém voltar e pedir de novo, ela frita **outra vez**. Não ficou nenhum guardado.

```animacao
pastel-na-hora-sw
```

## Ver a diferença

A função avisa cada vez que trabalha. Queremos só a primeira foto grande:

```swift main.swift
func medir(_ foto: Int) -> Int {
    print("medindo", foto, terminator: "; ")
    return foto * 100
}

let fotos = [1, 2, 3, 4, 5]

let normal = fotos.map(medir).first { $0 > 150 }
print("->", normal!)

let preguicosa = fotos.lazy.map(medir).first { $0 > 150 }
print("->", preguicosa!)
```

```text
medindo 1; medindo 2; medindo 3; medindo 4; medindo 5; -> 200
medindo 1; medindo 2; -> 200
```

A comum mediu as cinco fotos e depois procurou. A preguiçosa mediu uma, perguntou, mediu a segunda, serviu e **parou**.

## Sem listas no meio

`fotos.filter { … }.map { … }` cria uma lista depois do `filter` e outra depois do `map`. Com `lazy`, cada item atravessa as duas etapas de uma vez, e nenhuma lista temporária nasce:

```swift main.swift
let regas = 1...1_000_000

let soma = regas.lazy
    .filter { $0.isMultiple(of: 250_000) }
    .map { $0 / 1000 }
    .reduce(0, +)

print(soma)
```

```text
2500
```

## Não fica guardado

```swift main.swift
var contas = 0
let dobrados = [10, 20, 30].lazy.map { valor in
    contas += 1
    return valor * 2
}

_ = dobrados.first
_ = dobrados.first
print("contas feitas:", contas)

let fixos = Array(dobrados)
_ = fixos.first
_ = fixos.last
print("contas feitas:", contas)
```

```text
contas feitas: 2
contas feitas: 5
```

Pediu duas vezes, calculou duas vezes. O `Array(…)` trabalha nos três itens e **guarda**. Dali em diante, ler é de graça.

## Quando vale

| Situação | lazy? |
| --- | --- |
| Quer só o primeiro que serve, ou os dez primeiros | Sim |
| Etapas encadeadas em uma lista enorme, e o fim é uma soma | Sim |
| Vai usar o resultado inteiro várias vezes | Não |
| Lista de cem itens | Não faz diferença |
| A closure tem efeito, como escrever ou salvar | Não: você não sabe quando nem quantas vezes roda |

> [!nao] Não espalhe lazy para “acelerar”
>
> Em listas pequenas, ele não ajuda, e às vezes atrapalha. O texto fica mais difícil, e o tipo resultante é comprido: `LazyMapSequence<LazyFilterSequence<…>>`. Meça antes, no [modo release](/conceitos/medir-em-aparelho-antigo-e-em-modo-release-em-swift).

## Outros preguiçosos

A mesma ideia aparece com outros nomes. `lazy var` é uma [propriedade](/conceitos/propriedades-e-observadores-em-swift) calculada no primeiro uso, e **essa** fica guardada. `LazyVStack`, no SwiftUI, só monta as linhas que estão perto de aparecer na [tela](/conceitos/listas-longas-e-lazyvstack-em-swift).

> [!sim] Feche com Array ao guardar
>
> Uma coleção preguiçosa guardada numa propriedade carrega junto a lista original **e** a closure, e repete a conta a cada leitura. Ao guardar ou devolver de uma função, `Array(…)` deixa tudo resolvido.

> [!atencao] O tipo pode tirar a preguiça sem avisar
>
> Se você escreve `let primeiros: [Int] = fotos.lazy.map(medir)`, o compilador escolhe a versão que devolve um `Array` de verdade, e **todas** as contas são feitas. A anotação de tipo mudou o comportamento. Deixe o tipo livre, ou feche de propósito com `Array(…)`.
