> [!definicao]
>
> O **encadeamento opcional** (`?.`) tenta seguir por um caminho e **para em silêncio** se encontrar uma falta. O **`??`** escolhe um **valor reserva** para quando faltar.

> [!analogia] De casa em casa
>
> Você quer o telefone do cunhado da vizinha. Pergunta à vizinha: ela está em casa? Se está, ela pergunta ao cunhado: ele tem telefone? Se **alguém no caminho** não atende, a pergunta morre ali, sem drama, e você volta sem nada. Aí entra o plano B: “se não conseguir, ligo para a portaria”.

```animacao
de-casa-em-casa-sw
```

## Seguir se der

```swift Horta.swift
struct Vaso {
    var planta: Planta?
}

struct Planta {
    var nome: String
    var ultimaRega: Rega?
}

struct Rega {
    var dia: Int
    var quem: String?
}
```

```swift main.swift
let cheio = Vaso(planta: Planta(nome: "Alecrim", ultimaRega: Rega(dia: 14, quem: "Bia")))
let vazio = Vaso(planta: nil)

print(cheio.planta?.nome as Any)
print(cheio.planta?.ultimaRega?.quem?.uppercased() as Any)
print(vazio.planta?.ultimaRega?.quem?.uppercased() as Any)
```

```text
Optional("Alecrim")
Optional("BIA")
nil
```

Leia o `?.` como “se houver”. Na última linha, a corrente parou no primeiro elo: não há planta. O resto nem foi tentado, e o resultado foi `nil`.

O resultado é **sempre** uma caixa. `nome` é `String`, mas `cheio.planta?.nome` é `String?`, porque a planta podia não estar lá.

Há um ponto a observar: três faltas diferentes, sem planta, sem rega e sem nome de quem regou, viram o mesmo `nil`. Se a diferença importa, abra passo a passo com [guard let](/conceitos/if-let-e-guard-let-em-swift).

## Fazer, se houver

A corrente também **muda** e **chama**:

```swift main.swift
var vaso = Vaso(planta: Planta(nome: "Salsa", ultimaRega: nil))
var outro = Vaso(planta: nil)

vaso.planta?.ultimaRega = Rega(dia: 20, quem: nil)
outro.planta?.ultimaRega = Rega(dia: 20, quem: nil)

print(vaso.planta?.ultimaRega?.dia as Any)
print(outro.planta?.ultimaRega?.dia as Any)
```

```text
Optional(20)
nil
```

Na segunda, a ordem foi ignorada sem aviso. É o comportamento pedido, e é também onde se perde uma tarde quando o esperado era que houvesse planta ali.

## O plano B

```swift main.swift
let vaso = Vaso(planta: Planta(nome: "Salsa", ultimaRega: Rega(dia: 20, quem: nil)))

let quem = vaso.planta?.ultimaRega?.quem ?? "alguém da casa"
print("Regada por \(quem)")

let porDia = ["seg": 2, "ter": 1]
print(porDia["qua"] ?? 0)
```

```text
Regada por alguém da casa
0
```

O tipo de `quem` é `String`, sem interrogação: com reserva, nunca falta. Vários podem ser encadeados: `apelido ?? nome ?? "Sem nome"`.

O lado direito só é calculado **se for preciso**. Um `?? carregarDoDisco()` não custa nada quando já existe valor.

## O plano B que esconde

```swift main.swift
let digitado = "2OO"
let ml = Int(digitado) ?? 0
print("Regando com \(ml) ml")
```

```text
Regando com 0 ml
```

A pessoa digitou a letra O no lugar do zero. O programa aceitou e regou com nada. Um reserva é bom quando ele é a **verdade** naquele caso, e ruim quando só faz o erro sumir.

| Falta de | Reserva honesto? |
| --- | --- |
| Contagem em um dicionário | `0`, sim |
| Nome para mostrar | `"Sem nome"`, sim |
| Número que a pessoa digitou | Não. Avise |
| Resposta do servidor | Não. Mostre o erro |

> [!sim] Ponha o ?? na borda
>
> Deixe o optional viver nas regras e escolha o reserva só na hora de **mostrar**. Se o `?? "Sem nome"` ficar no meio da conta, daqui a pouco o banco tem quarenta plantas chamadas “Sem nome”.

> [!atencao] Precedência do ??
>
> O `??` é resolvido **antes** de comparar e **depois** de somar. `a ?? 0 + 5` é `a ?? (0 + 5)`: com `a` igual a 10, dá **10**, e não 15. Na dúvida, parênteses: `(a ?? 0) + 5`.
