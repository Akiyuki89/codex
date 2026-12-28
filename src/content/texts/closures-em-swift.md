> [!definicao]
>
> Uma **closure** é um **bloco de código sem nome** que pode ser guardado, entregue a uma função e executado depois. Ela leva junto as variáveis do lugar onde foi escrita.

> [!analogia] A marmita com bilhete
>
> Você deixa uma marmita para a sua irmã, com um bilhete: “três minutos no micro-ondas, depois ponha o molho”. Quem executa é **ela**, na hora que quiser. O molho **já vai dentro** da sacola, porque na casa dela não tem. O bilhete é o código. O molho é o que a closure carrega de onde nasceu.

```animacao
marmita-com-bilhete-sw
```

## Do comprido ao curto

Queremos as plantas com menos de 30 de umidade. O `filter` percorre a lista e pergunta, item por item, “este fica?”. A pergunta é uma closure:

```swift main.swift
let umidades = [55, 12, 48, 9, 70]

let a = umidades.filter({ (valor: Int) -> Bool in return valor < 30 })
let b = umidades.filter({ valor in valor < 30 })
let c = umidades.filter { valor in valor < 30 }
let d = umidades.filter { $0 < 30 }

print(a, b == a, c == a, d == a)
```

```text
[12, 9] true true true
```

As quatro linhas são **a mesma coisa**:

1. A forma completa. Entre a chave e o `in`, os parâmetros e o retorno. Depois do `in`, o trabalho.
2. O `filter` já disse que entra um `Int` e sai um `Bool`. Os tipos podem sumir, e o `return` também.
3. A closure é o **último argumento**, então pode sair dos parênteses. É a *trailing closure*.
4. `$0` é “o primeiro parâmetro”. Não precisa de nome, nem de `in`.

> [!sim] Use nome quando passar de uma linha
>
> `$0` é ótimo em `$0 < 30`. Num bloco de cinco linhas, ou com `$0`, `$1` e outro bloco dentro, ninguém sabe mais quem é quem.

## Guardar e chamar

```swift main.swift
let dobrar: (Int) -> Int = { $0 * 2 }
let avisar = { print("Hora de regar") }

print(dobrar(100))
avisar()
```

```text
200
Hora de regar
```

O tipo é o mesmo de uma função. Os parênteses no fim é que mandam **executar**. `avisar` sozinho é o bilhete, e `avisar()` é seguir o bilhete.

## Funções que recebem closures

```swift main.swift
func paraCada(_ plantas: [String], fazer acao: (String) -> Void) {
    for planta in plantas {
        acao(planta)
    }
}

paraCada(["Salsa", "Alecrim"]) { planta in
    print("Regando", planta)
}
```

```text
Regando Salsa
Regando Alecrim
```

`Void` quer dizer “não devolve nada”. A função cuida do **como percorrer**. Quem chama decide o **que fazer**.

Quando há duas closures, a primeira fica sem rótulo e as outras levam o delas:

```swift main.swift
func conferir(_ umidade: Int, seco: () -> Void, umido: () -> Void) {
    if umidade < 30 { seco() } else { umido() }
}

conferir(12) {
    print("Regar")
} umido: {
    print("Deixar quieto")
}
```

```text
Regar
```

O botão do SwiftUI é escrito assim: `Button { salvar() } label: { Text("Salvar") }`.

## Ela lembra

```swift main.swift
func criarContador(de planta: String) -> () -> Int {
    var regas = 0
    return {
        regas += 1
        print("\(planta): \(regas)")
        return regas
    }
}

let alecrim = criarContador(de: "Alecrim")
let salsa = criarContador(de: "Salsa")

_ = alecrim()
_ = alecrim()
_ = salsa()
```

```text
Alecrim: 1
Alecrim: 2
Salsa: 1
```

A função `criarContador` já terminou, e a variável `regas` continua viva, **dentro** da closure. Cada chamada criou a sua. Isso se chama **captura**.

A closure guarda a **variável**, e não uma foto do valor:

```swift main.swift
var quantidade = 200
let regar = { print("Regando com \(quantidade) ml") }
let fotografada = { [quantidade] in print("Combinado: \(quantidade) ml") }

quantidade = 350
regar()
fotografada()
```

```text
Regando com 350 ml
Combinado: 200 ml
```

Os colchetes são a **lista de captura**: “guarde o valor de agora”. Ela fica importante quando a closure guarda um objeto, assunto de [closures que prendem objetos](/conceitos/closures-que-prendem-objetos-em-swift).

> [!nao] Não encadeie seis blocos
>
> Closure dentro de closure dentro de closure empurra o código para a direita até ninguém entender. Para esperar respostas em sequência, hoje se usa [async e await](/conceitos/funcoes-assincronas-em-swift). Para o resto, dê nome a uma função.

> [!atencao] Uma função pronta também serve
>
> Onde cabe uma closure, cabe o nome de uma função com o mesmo formato. `textos.map(Int.init)` converte cada texto usando o próprio construtor do `Int`. E `numeros.reduce(0, +)` funciona porque o `+` é uma função.
