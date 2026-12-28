> [!definicao]
>
> Um **property wrapper** é um tipo que **embrulha uma propriedade**. Ele guarda o valor e decide o que acontece ao ler e ao escrever. Você o aplica com um **arroba**: `@Limitado var umidade = 20`.

> [!analogia] A capinha do celular
>
> O celular é o mesmo, com ou sem **capinha**. Você liga, desliga e fala do mesmo jeito. Só que agora, quando cai, há uma borracha no caminho. E a capinha serve em **qualquer** aparelho daquele tamanho: ninguém precisou abrir o celular para pôr proteção. Algumas ainda trazem um bolso extra atrás.

```animacao
capinha-do-celular-sw
```

## O problema

A umidade fica entre 0 e 100. A luz, entre 0 e 10. A regra “não passe do limite” ia ser escrita em cada `didSet`. Escreva uma vez:

```swift Limitado.swift
@propertyWrapper
struct Limitado {
    private var valor: Int
    private let faixa: ClosedRange<Int>

    init(wrappedValue: Int, _ faixa: ClosedRange<Int>) {
        self.faixa = faixa
        self.valor = min(max(wrappedValue, faixa.lowerBound), faixa.upperBound)
    }

    var wrappedValue: Int {
        get { valor }
        set { valor = min(max(newValue, faixa.lowerBound), faixa.upperBound) }
    }

    var projectedValue: Bool { valor == faixa.upperBound }
}
```

E use em quantos campos quiser:

```swift main.swift
struct Vaso {
    @Limitado(0...100) var umidade = 20
    @Limitado(0...10) var luz = 5
}

var salsa = Vaso()
salsa.umidade += 300
salsa.luz = -4

print(salsa.umidade, salsa.luz)
print(salsa.$umidade)
```

```text
100 0
true
```

Quem usa `salsa.umidade` vê um `Int` comum. A proteção fica por baixo.

## O que o compilador faz

O arroba é um atalho. A linha `@Limitado(0...100) var umidade = 20` vira, mais ou menos, isto:

```swift Equivalente.swift
struct Vaso {
    private var _umidade = Limitado(wrappedValue: 20, 0...100)

    var umidade: Int {
        get { _umidade.wrappedValue }
        set { _umidade.wrappedValue = newValue }
    }
}
```

São três nomes para lembrar:

| Você escreve | Recebe |
| --- | --- |
| `umidade` | O valor de sempre, o `wrappedValue` |
| `$umidade` | A segunda face, o `projectedValue`. Aqui, “está no máximo?” |
| `_umidade` | O próprio embrulho, visível só dentro do tipo |

O que o cifrão devolve depende de **quem escreveu** o embrulho. Não há um significado fixo.

## Os do SwiftUI

```swift TelaDaRega.swift
struct TelaDaRega: View {
    @State private var ml = 200
    @AppStorage("devagar") private var devagar = false

    var body: some View {
        Stepper("\(ml) ml", value: $ml, step: 50)
        Toggle("Devagar", isOn: $devagar)
    }
}
```

- `@State` guarda o valor **fora** da struct da tela, e avisa para redesenhar quando ele muda.
- `@AppStorage` lê e grava nas [preferências](/conceitos/userdefaults-em-swift) do aparelho.
- Em `@State`, o `$` entrega um **`Binding`**: um caminho de ida e volta para o controle ler e mudar o valor. É por isso que `Stepper` pede `$ml`, e não `ml`. O assunto está em [State e Binding](/conceitos/state-e-binding-em-swift).

## Uma versão genérica

O embrulho pode servir para qualquer tipo. Este conta as trocas:

```swift main.swift
@propertyWrapper
struct Contado<Valor> {
    private(set) var projectedValue = 0
    var wrappedValue: Valor {
        didSet { projectedValue += 1 }
    }

    init(wrappedValue: Valor) { self.wrappedValue = wrappedValue }
}

struct Planta {
    @Contado var nome = "Salsa"
}

var planta = Planta()
planta.nome = "Salsinha"
planta.nome = "Salsa crespa"
print(planta.nome, planta.$nome)
```

```text
Salsa crespa 2
```

> [!sim] Bom para regra de guardar e ler
>
> Limitar, gravar, contar, limpar espaços. Se a regra se repete em três ou mais campos e não depende dos **outros** campos, o embrulho compensa.

> [!nao] Não esconda uma decisão importante
>
> `@Sincronizado var plantas` parece um campo e fala com o servidor. Quem lê não imagina a espera nem o erro, e o embrulho não tem como avisar que falhou.

> [!atencao] Arroba nem sempre é embrulho
>
> `@Observable`, `@Model` e `@Test` são [macros](/conceitos/macros-em-swift): escrevem código novo na compilação. `@MainActor` e `@escaping` são instruções ao compilador. O sinal é o mesmo, e a mágica é outra. No Xcode, `⌘` com clique em cima do nome mostra a declaração.
