> [!definicao]
>
> **Coleção** é um valor que guarda vários. No Swift, três dão conta de quase tudo: **`Array`**, uma lista em ordem; **`Set`**, um conjunto sem repetidos; e **`Dictionary`**, valores achados por uma **chave**.

> [!analogia] Trem, saco e agenda
>
> O **trem** tem vagões em ordem: o terceiro é o terceiro, e dois podem ser iguais. O **saco de bolinhas** só interessa pelo que tem dentro: você enfia a mão e pergunta “tem uma vermelha?”. A **agenda** é por nome: você não lê da primeira página até achar a Bia, vai direto no B. Três jeitos de guardar, para três perguntas diferentes.

```animacao
trem-saco-e-agenda-sw
```

## Array: em ordem

```swift main.swift
var horta = ["Salsa", "Hortelã", "Salsa"]

horta.append("Alecrim")
horta.insert("Coentro", at: 0)
horta[1] = "Salsinha"
horta.remove(at: 2)

print(horta)
print(horta.count, horta[0], horta.last ?? "vazia")
print(horta.contains("Alecrim"), horta.firstIndex(of: "Salsa") as Any)
```

```text
["Coentro", "Salsinha", "Salsa", "Alecrim"]
4 Coentro Alecrim
true Optional(2)
```

A posição começa no **zero**. Pedir uma que não existe [derruba o programa](/conceitos/ler-as-mensagens-do-compilador-em-swift). `first` e `last` são seguros: devolvem optional.

## Set: sem repetidos

```swift main.swift
var precisamDeSol: Set = ["Alecrim", "Manjericão", "Alecrim"]
let naVaranda: Set = ["Alecrim", "Hortelã"]

print(precisamDeSol.count)
print(precisamDeSol.contains("Hortelã"))
print(precisamDeSol.insert("Alecrim").inserted)

print(precisamDeSol.intersection(naVaranda))
print(precisamDeSol.union(naVaranda).sorted())
print(naVaranda.subtracting(precisamDeSol))
```

```text
2
false
false
["Alecrim"]
["Alecrim", "Hortelã", "Manjericão"]
["Hortelã"]
```

O segundo `Alecrim` nem entrou. As três contas do fim são as da escola: o que há **nos dois**, o que há **em qualquer um** e o que sobra tirando o outro.

## Dictionary: por chave

```swift main.swift
var intervalo = ["Alecrim": 4, "Salsa": 1]

intervalo["Hortelã"] = 1
intervalo["Alecrim"] = 5
intervalo["Salsa"] = nil

print(intervalo["Alecrim"] as Any)
print(intervalo["Cacto"] as Any)
print(intervalo["Cacto", default: 15])

for (planta, dias) in intervalo.sorted(by: { $0.key < $1.key }) {
    print(planta, dias)
}
```

```text
Optional(5)
nil
15
Alecrim 5
Hortelã 1
```

- Ler devolve [optional](/conceitos/o-que-e-um-optional-em-swift), porque a chave pode não existir.
- Escrever `nil` **apaga** a chave.
- `default:` lê com um reserva, e serve também para contar:

```swift main.swift
var regas: [String: Int] = [:]
for planta in ["Salsa", "Alecrim", "Salsa"] {
    regas[planta, default: 0] += 1
}
print(regas["Salsa"]!, regas["Alecrim"]!)
```

```text
2 1
```

## A ordem que ninguém prometeu

Percorra um `Set` ou um `Dictionary` duas vezes, em duas execuções do programa, e a ordem **pode mudar**. É de propósito: o Swift embaralha as chaves de um jeito novo a cada execução, para impedir um ataque que trava servidores com chaves escolhidas a dedo.

Se a ordem aparece na tela, **ordene** antes. O exemplo de cima fez isso.

## Qual usar

| Pergunta que você faz | Use |
| --- | --- |
| Qual é o terceiro? Em que ordem chegaram? | `Array` |
| Isto está aí? Sem repetir | `Set` |
| Qual é o valor **da** Hortelã? | `Dictionary` |
| Ordem **e** sem repetidos | `OrderedSet`, do pacote `swift-collections` |

E quanto custa cada pergunta, conforme a coleção cresce:

| Operação | `Array` | `Set` e `Dictionary` |
| --- | --- | --- |
| Ler pela posição ou pela chave | Direto | Direto |
| `contains` | Olha um por um | Direto, em média |
| Acrescentar no fim | Direto, em média | Direto, em média |
| Pôr ou tirar no começo | Empurra todos | Não se aplica |

> [!sim] Troque contains em lista por Set
>
> Dentro de um `for`, `lista.contains(x)` percorre a lista **a cada volta**. Com cinco mil itens dos dois lados, são até 25 milhões de olhadas. `let conjunto = Set(lista)` antes do laço resolve em uma linha.

> [!nao] Não guarde a posição de um item
>
> A planta de número 3 vira número 2 quando alguém apaga a primeira. Dê a cada item uma identidade própria, um `id`, e procure por ele.

> [!atencao] Copiar é barato
>
> `let copia = horta` não duplica cinco mil plantas na hora. As duas dividem a mesma memória até alguém **mudar** uma delas. A explicação está em [cópia só quando muda](/conceitos/copia-so-quando-muda-em-swift).
