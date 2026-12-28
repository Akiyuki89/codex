> [!definicao]
>
> O **construtor**, escrito **`init`**, é o trecho que roda quando você cria uma instância. O trabalho dele é um só: deixar **todos os campos preenchidos**. O Swift não permite uma ficha pela metade.

> [!analogia] A mesa posta
>
> Num bom restaurante, você só senta quando a mesa está **posta**: prato, talher, copo, guardanapo. O garçom não diz “sente aí, o garfo chega depois”. O `init` é o garçom. Ele pode tirar coisas do armário, conferir e até **recusar** a reserva. Mas, quando chama você, não falta nada.

```animacao
mesa-posta-sw
```

## O que vem pronto

Numa struct, o construtor com todos os campos aparece sozinho:

```swift main.swift
struct Vaso {
    var cor: String
    var litros = 5
    var planta: String?
}

print(Vaso(cor: "azul"))
print(Vaso(cor: "verde", litros: 8, planta: "Salsa"))
```

```text
Vaso(cor: "azul", litros: 5, planta: nil)
Vaso(cor: "verde", litros: 8, planta: Optional("Salsa"))
```

Só é preciso dizer o que não tem valor padrão. Uma `var` optional já nasce com `nil`.

## Escrever o seu

Você escreve um `init` quando criar exige **conta** ou **conferência**:

```swift main.swift
struct Vaso {
    let cor: String
    let litros: Double

    init(cor: String, diametro: Double, altura: Double) {
        let raio = diametro / 2
        self.cor = cor.lowercased()
        self.litros = Double.pi * raio * raio * altura / 1000
    }
}

let vaso = Vaso(cor: "Azul", diametro: 20, altura: 18)
print(vaso.cor, vaso.litros)
```

```text
azul 5.654866776461628
```

Não há `func` nem retorno. `self` é **a própria ficha**: `self.cor` é o campo, e `cor` sozinho é o parâmetro. Quando os nomes não se repetem, o `self.` pode sumir.

Esqueceu um campo, não compila:

```swift main.swift
struct Vaso {
    let cor: String
    let litros: Double

    init(cor: String) {
        self.cor = cor
    }
}
```

```text
main.swift:7:5: error: return from initializer without initializing all stored properties
1 | struct Vaso {
2 |     let cor: String
3 |     let litros: Double
  |         `- note: 'self.litros' not initialized
4 |
5 |     init(cor: String) {
6 |         self.cor = cor
7 |     }
  |     `- error: return from initializer without initializing all stored properties
8 | }
9 |
```

## O pronto desaparece

Ao escrever um `init` **dentro** da struct, o construtor de graça some. O Swift supõe que você quer controlar a entrada. Para ficar com os dois, ponha o seu em uma [extensão](/conceitos/extensions-em-swift):

```swift main.swift
struct Vaso {
    var cor: String
    var litros: Int
}

extension Vaso {
    init(copiando outro: Vaso, cor: String) {
        self.init(cor: cor, litros: outro.litros)
    }
}

let azul = Vaso(cor: "azul", litros: 5)
print(Vaso(copiando: azul, cor: "branco"))
```

```text
Vaso(cor: "branco", litros: 5)
```

Um `init` pode chamar outro com `self.init(...)`. Assim, a regra mora em um lugar só.

## Em classes

Classe não ganha construtor com todos os campos: você escreve, ou dá um valor padrão a cada um. E há dois tipos de `init`:

- O **principal** (*designated*) preenche os campos **da classe** e, se houver mãe, chama o dela.
- O **de conveniência** (`convenience`) é um atalho, que acaba chamando um principal.

```swift main.swift
class Planta {
    let nome: String
    init(nome: String) { self.nome = nome }
    convenience init() { self.init(nome: "Sem nome") }
}

class Erva: Planta {
    let uso: String

    init(nome: String, uso: String) {
        self.uso = uso
        super.init(nome: nome)
    }
}

print(Planta().nome)
print(Erva(nome: "Hortelã", uso: "chá").uso)
```

```text
Sem nome
chá
```

Repare na ordem dentro de `Erva`: **primeiro os campos dela, depois o `super.init`**. O contrário não compila:

```swift main.swift
class Planta {
    let nome: String
    init(nome: String) { self.nome = nome }
}

class Erva: Planta {
    var uso: String

    init(nome: String, uso: String) {
        super.init(nome: nome)
        self.uso = uso
    }
}
```

```text
main.swift:10:15: error: property 'self.uso' not initialized at super.init call
 8 |
 9 |     init(nome: String, uso: String) {
10 |         super.init(nome: nome)
   |               `- error: property 'self.uso' not initialized at super.init call
11 |         self.uso = uso
12 |     }
```

Parece capricho. Só que o construtor da mãe pode chamar um método que a filha [substituiu](/conceitos/heranca-e-final-em-swift), e esse método leria um campo ainda vazio.

## Quando não dá para criar

| Situação | Escreva |
| --- | --- |
| Pode não dar, e basta saber que não deu | `init?`, que devolve [nil](/conceitos/conversoes-que-podem-falhar-em-swift) |
| Pode não dar, e quem chama precisa do motivo | `init(...) throws`, que [lança um erro](/conceitos/throws-try-e-catch-em-swift) |
| O dado errado seria um erro seu | [`precondition`](/conceitos/precondition-assert-e-fatalerror-em-swift) |

> [!sim] Recuse na entrada
>
> Se o construtor não deixa nascer um vaso de -3 litros, nenhuma tela precisa conferir isso de novo.

> [!nao] Não trabalhe pesado no init
>
> Ler arquivo, chamar o servidor ou começar um relógio ali torna o tipo lento de criar e difícil de testar. O construtor **guarda** o que recebeu. O trabalho fica em um método. No SwiftUI isso pesa em dobro, porque as telas são recriadas o tempo todo.

> [!atencao] Campo private muda o pronto
>
> Se um campo sem valor padrão é `private`, o construtor de graça também vira `private`, e o resto do código deixa de conseguir criar a struct. A mensagem fala em `inaccessible due to 'private' protection level`. A saída é escrever o seu `init`.
