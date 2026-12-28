> [!definicao]
>
> Um **valor padrão** é o que a função usa quando você **não diz nada** sobre aquele parâmetro. Um **parâmetro variável** (*variadic*) aceita **quantos valores você quiser**, separados por vírgula.

> [!analogia] O ciclo normal da lavadora
>
> A máquina de lavar tem quinze botões. Quase todo dia, você põe a roupa e aperta **ligar**. Ela usa o ciclo normal, água fria, centrifugação média. Alguém escolheu isso por você, pensando no caso mais comum. No dia do cobertor, você gira o botão **daquilo que muda**, e o resto fica como estava.

```animacao
ciclo-normal-sw
```

## Valor padrão

```swift main.swift
func regar(_ planta: String, ml: Int = 200, devagar: Bool = false) {
    print("\(planta): \(ml) ml", devagar ? "bem devagar" : "de uma vez")
}

regar("Alecrim")
regar("Samambaia", ml: 400)
regar("Suculenta", ml: 50, devagar: true)
regar("Orquídea", devagar: true)
```

```text
Alecrim: 200 ml de uma vez
Samambaia: 400 ml de uma vez
Suculenta: 50 ml bem devagar
Orquídea: 200 ml bem devagar
```

Uma função, quatro jeitos de chamar. Olhe a última linha: ela pulou o `ml`. Os rótulos deixam claro qual parâmetro foi dito.

Sem isso, você escreveria quatro funções de nome igual, cada uma chamando a outra.

## Quando o padrão é calculado

O valor pode ser uma conta ou uma chamada. Ele é feito **de novo a cada uso**:

```swift main.swift
func mlDaEstacao() -> Int {
    print("  (consultando a estação do ano)")
    return 200
}

func regar(_ planta: String, ml: Int = mlDaEstacao()) {
    print("\(planta): \(ml) ml")
}

regar("Salsa")
regar("Alecrim", ml: 80)
regar("Hortelã")
```

```text
  (consultando a estação do ano)
Salsa: 200 ml
Alecrim: 80 ml
  (consultando a estação do ano)
Hortelã: 200 ml
```

Com o `ml` dito, a consulta nem aconteceu. Sem ele, aconteceu duas vezes, uma por chamada.

Quem conhece Python repara na diferença: lá, o padrão é criado uma vez e dividido entre as chamadas. Aqui, um `criadaEm: Date = .now` pega a hora de **cada** chamada.

## Quantos valores quiser

```swift main.swift
func plantar(_ nomes: String..., em lugar: String) {
    print("\(nomes.count) em \(lugar): \(nomes.joined(separator: ", "))")
}

plantar("Salsa", "Hortelã", "Alecrim", em: "varanda")
plantar(em: "sala")
```

```text
3 em varanda: Salsa, Hortelã, Alecrim
0 em sala:
```

Do lado de dentro, `nomes` é uma **lista** comum, que pode vir vazia. O `print` do próprio Swift é assim, e por isso aceita vários valores.

A limitação que incomoda: uma lista pronta não entra ali.

```swift main.swift
func plantar(_ nomes: String..., em lugar: String) {
    print(nomes.count, lugar)
}

let compra = ["Salsa", "Hortelã"]
plantar(compra, em: "varanda")
```

```text
main.swift:6:9: error: cannot pass array of type '[String]' as variadic arguments of type 'String'
4 |
5 | let compra = ["Salsa", "Hortelã"]
6 | plantar(compra, em: "varanda")
  |         `- error: cannot pass array of type '[String]' as variadic arguments of type 'String'
7 |
```

O Swift não tem um sinal para “abrir” a lista em vários argumentos. O costume é escrever a versão que recebe **lista** e, se valer a pena, uma variável que chama aquela.

## Qual usar

| Situação | Use |
| --- | --- |
| Existe um valor que serve quase sempre | Valor padrão |
| A ausência tem significado próprio | [Optional](/conceitos/o-que-e-um-optional-em-swift) com padrão `nil` |
| Quem chama digita os itens ali mesmo | Parâmetro variável |
| Os itens já estão numa lista | `[Tipo]` |
| Mais de quatro parâmetros com padrão | Uma struct de configuração |

> [!sim] O padrão deve ser o caso seguro
>
> Se esquecer o parâmetro pode apagar dados, ele não merece padrão. `apagar(definitivo: Bool = true)` é um acidente esperando a hora.

> [!atencao] O padrão mora em quem chama
>
> O compilador escreve o valor padrão **no ponto da chamada**, como se você o tivesse digitado. Dentro de um aplicativo, isso não se nota. Numa biblioteca distribuída já compilada, mudar o padrão de 200 para 250 só vale para quem **recompilar**.
