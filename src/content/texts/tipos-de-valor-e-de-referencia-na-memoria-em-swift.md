> [!definicao]
>
> Todo valor ocupa um lugar na **memória**. Um **tipo de valor** (struct, enum) fica **dentro** da variável. Um **tipo de referência** (classe) fica em outro lugar, e a variável guarda só o **endereço**.

> [!analogia] O bolso e o guarda-volumes
>
> Na rodoviária, as chaves e o dinheiro vão **no bolso**. Pegar é imediato, e quando você vai embora o bolso vai junto. A mala grande vai para o **guarda-volumes**, e no bolso fica só a **ficha com o número**. Duas pessoas podem ter fichas do mesmo armário. Mexer na mala exige ir até lá, e alguém precisa saber quando ele pode ser esvaziado.

```animacao
bolso-e-guarda-volumes-sw
```

## Dois lugares

| | Pilha (*stack*) | Heap |
| --- | --- | --- |
| Reservar | Avançar um marcador | Procurar um espaço livre |
| Liberar | Sozinha, no fim da função | Quando ninguém mais usa |
| Tamanho | Conhecido na compilação | Qualquer um |
| Quem vai para lá, em geral | Variáveis locais de tipos de valor | Objetos de classe, conteúdo de `Array` e `String` |

“Em geral” é de propósito. O compilador pode mudar de ideia. Uma struct guardada dentro de um objeto vai para o heap junto com ele. Uma struct capturada por uma [closure que escapa](/conceitos/closures-que-escapam-em-swift) também. O que o Swift **garante** é o comportamento, cópia ou objeto dividido, e não o endereço.

## O endereço à vista

```swift main.swift
struct Vaso { var ml = 200 }
final class Regador { var ml = 200 }

let v1 = Vaso(), r1 = Regador()
var v2 = v1
let r2 = r1

v2.ml = 50
r2.ml = 50

print("vasos:", v1.ml, v2.ml)
print("regadores:", r1.ml, r2.ml)
print("mesmo regador?", ObjectIdentifier(r1) == ObjectIdentifier(r2))
```

```text
vasos: 200 50
regadores: 50 50
mesmo regador? true
```

`v1` e `v2` são **duas** caixas com um número dentro. `r1` e `r2` são **duas fichas** para o mesmo armário. O `ObjectIdentifier` é o número do armário: serve para comparar, e é o que o `===` faz.

## Quantos bytes

```swift main.swift
struct Planta {
    var nome: String
    var altura: Int
    var seca: Bool
}

final class Ficha {
    var nome = "Salsa"
    var altura = 15
    var fotos = [1, 2, 3]
}

print("Int", MemoryLayout<Int>.size, "| Bool", MemoryLayout<Bool>.size)
print("String", MemoryLayout<String>.size, "| [Int]", MemoryLayout<[Int]>.size)
print("Planta", MemoryLayout<Planta>.size, "| ocupa numa lista:", MemoryLayout<Planta>.stride)
print("Ficha", MemoryLayout<Ficha>.size)
```

```text
Int 8 | Bool 1
String 16 | [Int] 8
Planta 25 | ocupa numa lista: 32
Ficha 8
```

Leia com calma, porque há três surpresas:

- **`Planta` tem 25 bytes**: 16 do texto, 8 da altura e 1 do sim ou não. Numa lista, cada uma ocupa 32, porque a próxima precisa começar num endereço redondo.
- **`Ficha` tem 8**, com três campos ou com trinta. O que se mede é o **endereço**.
- **`[Int]` também tem 8**, com três itens ou com um milhão. A lista é um valor por fora e, por dentro, guarda o endereço do conteúdo. É por isso que passar uma lista adiante é barato. Veja [cópia só quando muda](/conceitos/copia-so-quando-muda-em-swift).

A `String` tem 16 e um truque: textos de até 15 bytes cabem **ali dentro**, sem ir ao heap.

## A ordem dos campos

```swift main.swift
struct Espalhada { var seca = false; var altura = 1; var viva = true }
struct Arrumada { var altura = 1; var seca = false; var viva = true }

print(MemoryLayout<Espalhada>.size, MemoryLayout<Arrumada>.size)
```

```text
17 10
```

Os mesmos três campos. Na primeira, o `Int` precisa começar num múltiplo de 8, e sobram sete bytes vazios depois do primeiro `Bool`. Para cem plantas, tanto faz. Para um milhão de pontos de um mapa, pôr os maiores primeiro economiza.

## Por que isso importa num aplicativo

- **Listas longas.** Uma lista de structs fica **em fila** na memória. Uma lista de objetos é uma fila de endereços, e cada um aponta para um canto. Percorrer a primeira costuma ser mais rápido.
- **Muitos objetos pequenos.** Cada `class` criada passa pelo heap. Criar cem mil por segundo aparece na medição.
- **Quem segura quem.** O que está no heap precisa de alguém contando os usos. É a [contagem de referências](/conceitos/contagem-automatica-de-referencias-arc-em-swift).

> [!sim] Escolha pelo significado, confira com o instrumento
>
> Decida entre struct e classe pela [pergunta da cópia](/conceitos/struct-ou-classe-em-swift). Se uma tela engasgar, abra o [Instruments](/conceitos/instruments-em-swift) e veja se o tempo está mesmo em reservar memória.

> [!nao] Não decore “struct vai na pilha, classe vai no heap”
>
> A frase ajuda no primeiro dia e engana no segundo. Uma struct com cinco textos longos e duas listas usa o heap sete vezes.

> [!atencao] Struct grande também pesa
>
> Copiar uma struct copia **todos** os campos dela. Com textos e listas dentro, cada cópia ainda soma um na conta de cada um. Uma struct de trinta campos passada de função em função pode custar mais do que um endereço de 8 bytes.
