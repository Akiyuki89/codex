> [!definicao]
>
> O **custo de cópia** é o trabalho de duplicar um valor quando ele é passado, guardado ou trocado de lugar. Uma `struct` é copiada **campo por campo**. De uma `class`, copia-se só o **endereço**. Nenhuma das duas é sempre mais barata: depende do que há **dentro** e de quantas vezes se copia.

> [!analogia] A sacola de muitas alças
>
> Uma sacola com uma alça passa de mão em mão num instante. Agora imagine uma com **seis alças**, e a regra de que quem recebe precisa segurar todas, e quem entrega precisa soltar todas. O peso é o mesmo. O que cansa é **pegar e largar** as alças. Se a sacola vai trocar de mão cem mil vezes, vale prender as seis numa argola só.

```animacao
sacola-de-muitas-alcas-sw
```

## O que há dentro de uma cópia

O **`MemoryLayout`** diz quantos bytes um tipo ocupa:

```swift main.swift
struct Leve { var id: Int; var ml: Int; var quando: Double }
struct Pesada { var nome: String, especie: String, vaso: String, nota: String, foto: String, dica: String; var ordem: Int }
final class Objeto { var nome = "", especie = "", vaso = "", nota = "", foto = "", dica = ""; var ordem = 0 }

print("Leve:  ", MemoryLayout<Leve>.size, "bytes")
print("Pesada:", MemoryLayout<Pesada>.size, "bytes")
print("Objeto:", MemoryLayout<Objeto>.size, "bytes, porque é só o endereço")
```

```text
Leve:   24 bytes
Pesada: 104 bytes
Objeto: 8 bytes, porque é só o endereço
```

104 bytes copiados são pouca coisa. O que pesa é outro detalhe: um texto comprido não mora na struct. Ela guarda a **referência** para um bloco à parte, e o Swift conta quantos usam esse bloco. Copiar `Pesada` é copiar 104 bytes **e somar 1 em até seis contadores**. Descartar é subtrair. Esses dois passos são o *retain* e o *release*, e aparecem com esses nomes no [Time Profiler](/conceitos/time-profiler-e-allocations-em-swift). São as alças.

## Medir o que dói: ordenar

Ordenar troca os elementos de lugar o tempo todo. Cem mil plantas, com seis textos cada:

```swift Medir.swift
import Foundation

func ms(_ nome: String, _ trabalho: () -> Int) {
    var resultado = 0
    let tempos = (0..<9).map { _ in ContinuousClock().measure { resultado &+= trabalho() } }.sorted()
    precondition(resultado != 0)                 // usa o resultado, para o compilador não apagar a conta
    print(nome, (tempos[4] / .milliseconds(1)).formatted(.number.precision(.fractionLength(2))), "ms")
}
```

```swift main.swift
struct Planta { var nome: String, especie: String, vaso: String, nota: String, foto: String, dica: String; var ordem: Int }

let quantas = 100_000
let plantas = (0..<quantas).map { numero in
    func texto(_ campo: String) -> String { "\(campo) da planta número \(numero)" }
    return Planta(nome: texto("nome"), especie: texto("espécie"), vaso: texto("vaso"), nota: texto("nota"),
                  foto: texto("foto"), dica: texto("dica"), ordem: 1 + numero * 7919 % quantas)
}

ms("ordenar as fichas:  ") { plantas.sorted { $0.ordem < $1.ordem }[0].ordem }

ms("ordenar as posições:") {
    let posicoes = plantas.indices.sorted { plantas[$0].ordem < plantas[$1].ordem }
    return plantas[posicoes[0]].ordem
}
```

```text
ordenar as fichas:   430.07 ms
ordenar as posições: 71.12 ms
```

É Swift com otimização no Linux (x86_64), e não um iPhone. O segundo ordena números inteiros, que não têm alça nenhuma, e só consulta as fichas. A lista ordenada de posições serve para a tela do mesmo jeito: `plantas[posicoes[linha]]`.

Antes de sair trocando código, repare na quantidade: **cem mil**. Com as 200 plantas de uma pessoa muito dedicada, os dois acabam antes de alguém piscar.

## O outro lado: criar e percorrer

Então classe é melhor? Vejamos criar e somar cem mil fichas leves:

```swift main.swift
struct Rega { let id: Int; let ml: Int }
final class RegaObjeto { let id: Int; let ml: Int; init(id: Int, ml: Int) { self.id = id; self.ml = ml } }

let quantas = 100_000
let fichas = (0..<quantas).map { Rega(id: $0, ml: 200) }
let objetos = (0..<quantas).map { RegaObjeto(id: $0, ml: 200) }.shuffled()   // espalhados na memória

ms("criar structs: ") { (0..<quantas).map { Rega(id: $0, ml: 200) }.count }
ms("criar objetos: ") { (0..<quantas).map { RegaObjeto(id: $0, ml: 200) }.count }

func somar(_ regas: [Rega]) -> Int { var total = 0; for rega in regas { total += rega.ml }; return total }
func somar(_ regas: [RegaObjeto]) -> Int { var total = 0; for rega in regas { total += rega.ml }; return total }
ms("somar structs: ") { somar(fichas) }
ms("somar objetos: ") { somar(objetos) }
```

```text
criar structs:  2.35 ms
criar objetos:  6.76 ms
somar structs:  0.02 ms
somar objetos:  0.14 ms
```

Dois motivos explicam a diferença:

- **Criar.** Cada objeto pede um pedaço de memória ao sistema e o devolve depois. As structs do array vão todas num bloco só.
- **Percorrer.** O processador lê a memória em blocos e adivinha que você vai querer os vizinhos. Structs estão lado a lado. Objetos estão onde couberam, e o array guarda só os endereços.

## Quando se preocupar

| Situação | Escolha |
| --- | --- |
| Modelo comum: planta, rega, pedido | `struct`, sem pensar em custo |
| Milhares de valores pequenos, percorridos muitas vezes | `struct`, e o ganho é grande |
| Struct com muitos textos, movida o tempo todo | Mover ids ou posições |
| Struct com muitos textos, que precisa mesmo viajar | Guardar os campos numa classe interna, com [cópia só quando muda](/conceitos/copia-so-quando-muda-em-swift) |
| Estado compartilhado por várias telas | `class`, por causa do [significado](/conceitos/struct-ou-classe-em-swift), e não da velocidade |

Outra saída é **separar** o que a lista usa do que só o detalhe usa. A linha mostra nome e data: carregue dois campos, e deixe nota, dica e foto para quando a pessoa abrir.

## O compilador já ajuda

Passar uma struct a uma função comum **não** copia as alças. A função recebe o valor **emprestado**, e quem chamou garante que ele continua vivo até o fim. As cópias que custam são as que **guardam**: pôr num array, numa propriedade, numa closure que escapa, trocar de lugar.

Quando um tipo não deve ser copiado **nunca**, dá para dizer isso com `~Copyable`, e o compilador recusa a cópia. É o assunto de [tipos que não podem ser copiados](/conceitos/tipos-que-nao-podem-ser-copiados-em-swift).

> [!sim] Decida pelo significado, ajuste pela medida
>
> Comece por `struct`. Se o Time Profiler mostrar `swift_retain` e `swift_release` no topo, com uma ordenação ou um laço logo acima, você achou a sacola de muitas alças.

> [!nao] Não troque para classe “para não copiar”
>
> Você ganha alguns contadores a menos, e perde a garantia de que ninguém muda o seu valor pelas costas. É um preço alto por um problema que talvez não exista.

> [!atencao] Array dentro de struct não multiplica a cópia
>
> Uma `Horta` com um array de 50 mil regas custa **uma** alça para copiar, e não 50 mil. O array inteiro é uma referência só, até alguém mudar.
