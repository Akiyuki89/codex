> [!definicao]
>
> Uma **propriedade** é um valor que pertence a um tipo. Ela pode ser **armazenada**, e ocupa memória, ou **calculada**, e é uma conta com cara de campo. Os **observadores** `willSet` e `didSet` são trechos que rodam quando o valor de uma armazenada é trocado.

> [!analogia] A caixa-d'água
>
> A água **guardada** na caixa é uma propriedade armazenada. O número “está em 60%”, ninguém guarda: é uma **conta** feita quando alguém pergunta. A **boia** percebe que o nível mudou e fecha o registro na hora. Ela é o observador: não guarda água nem responde perguntas, só **reage à mudança**.

```animacao
caixa-d-agua-sw
```

## Calculada: a conta com cara de campo

```swift main.swift
struct Vaso {
    var capacidade: Double
    var agua: Double

    var porcento: Int { Int(agua / capacidade * 100) }
    var estaSeco: Bool { porcento < 20 }
}

var vaso = Vaso(capacidade: 5, agua: 3)
print(vaso.porcento, vaso.estaSeco)

vaso.agua = 0.5
print(vaso.porcento, vaso.estaSeco)
```

```text
60 false
10 true
```

Quem lê escreve `vaso.porcento`, sem parênteses, e não sabe que há conta. O número nunca fica velho, porque **não está guardado**. Se `porcento` fosse um campo comum, alguém esqueceria de atualizá-lo.

Ela também pode aceitar um valor, com `get` e `set`:

```swift main.swift
struct Temperatura {
    var celsius: Double

    var fahrenheit: Double {
        get { celsius * 9 / 5 + 32 }
        set { celsius = (newValue - 32) * 5 / 9 }
    }
}

var estufa = Temperatura(celsius: 25)
print(estufa.fahrenheit)

estufa.fahrenheit = 50
print(estufa.celsius)
```

```text
77.0
10.0
```

`newValue` é o valor que veio do lado direito do `=`. Guarda-se **um** número só, e o outro é outra forma de vê-lo. Se guardasse os dois, um dia eles discordariam.

## Observadores: reagir à troca

```swift main.swift
struct Vaso {
    var umidade: Int {
        willSet { print("de \(umidade) vai para \(newValue)") }
        didSet {
            if umidade > 100 { umidade = 100 }
            if oldValue < 20, umidade >= 20 { print("saiu da seca") }
        }
    }
}

var salsa = Vaso(umidade: 10)
salsa.umidade = 60
salsa.umidade = 250
print(salsa.umidade)
```

```text
de 10 vai para 60
saiu da seca
de 60 vai para 250
100
```

- `willSet` roda **antes**, com o que vem em `newValue`.
- `didSet` roda **depois**, com o que havia em `oldValue`. É o mais usado.
- Trocar o valor **dentro** do próprio `didSet`, como no limite de 100, não o dispara de novo.
- Criar o vaso com 10 não escreveu nada: o `init` está **preenchendo**, e não trocando.

## lazy: só quando pedirem

```swift main.swift
struct Relatorio {
    let plantas: [String]

    lazy var texto: String = {
        print("(montando)")
        return plantas.sorted().joined(separator: ", ")
    }()
}

var relatorio = Relatorio(plantas: ["Salsa", "Alecrim"])
print("criado")
print(relatorio.texto)
print(relatorio.texto)
```

```text
criado
(montando)
Alecrim, Salsa
Alecrim, Salsa
```

A montagem aconteceu **uma vez**, na primeira leitura. Se ninguém pedir o texto, ela nunca acontece. O preço: precisa ser `var`, e a **leitura** passa a contar como mudança. Uma instância em `let` não consegue ler um campo `lazy`.

## Qual usar

| Você quer | Use |
| --- | --- |
| Guardar um dado | Armazenada |
| Algo que sai de outros campos, com conta barata | Calculada |
| Reagir a uma troca: salvar, limitar, avisar | `didSet` |
| Uma conta cara, que talvez ninguém peça | `lazy var` |
| Uma conta que recebe argumentos ou demora | Método |

> [!sim] Prefira calcular a guardar em dobro
>
> Todo valor que pode ser deduzido de outro é uma chance de os dois se desencontrarem. Guarde só quando a conta for cara **e** você tiver medido.

> [!nao] Não esconda trabalho num campo
>
> Quem lê `planta.fotos` espera algo instantâneo. Se ali dentro há leitura de disco ou busca na rede, faça um método, com um nome que avise, como `carregarFotos()`.

> [!atencao] O didSet dispara mais do que parece
>
> Numa lista com `didSet`, cada `append` dispara uma vez, porque mudar **um item** de um valor é trocar o valor inteiro. Mil inclusões num `for` são mil gravações, se o `didSet` salvar no disco. E ele roda mesmo quando o valor novo é **igual** ao antigo. Compare com `oldValue` antes de agir.
