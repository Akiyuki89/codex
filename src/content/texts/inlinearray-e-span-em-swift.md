> [!definicao]
>
> **`InlineArray`** é uma lista de **tamanho fixo**, com os itens **dentro do próprio valor**, sem ir ao heap. **`Span`** é uma **janela de leitura**: vê os itens de outra coleção no lugar, sem copiar e sem poder guardar.

> [!analogia] A cartela e a lupa
>
> Uma **cartela** de comprimidos tem sete furos, um por dia da semana. Não cabem oito, e ela não precisa de caixa: tudo está ali. Isso é o `InlineArray`. Uma **lupa** não tem comprimidos. Ela mostra os que estão na cartela, e só serve **enquanto a cartela está na mesa**. Isso é o `Span`.

```animacao
cartela-e-lupa-sw
```

## A lista de sete

Os ml de cada dia da semana são sempre sete:

```swift main.swift
var semana: InlineArray<7, Int> = [200, 0, 150, 0, 200, 0, 100]
semana[1] = 80

var total = 0
for dia in semana.indices { total += semana[dia] }
print(semana.count, "dias,", total, "ml")

let zerada = InlineArray<7, Int>(repeating: 0)
let curta: [7 of Int] = [1, 2, 3, 4, 5, 6, 7]
print(zerada[0], curta[6])
print(MemoryLayout<InlineArray<7, Int>>.size, MemoryLayout<[Int]>.size)
```

```text
7 dias, 730 ml
0 7
56 8
```

`[7 of Int]` é o jeito curto de escrever o mesmo tipo. A última linha mostra a diferença para o `Array`. O `InlineArray` tem 56 bytes, sete números de 8, **ali mesmo**. O `Array` tem 8, que são o endereço de um conteúdo em outro lugar.

O tamanho é parte do tipo, e o compilador conta:

```swift main.swift
let semana: [7 of Int] = [200, 0, 150]
```

```text
main.swift:1:26: error: expected '7' elements in inline array literal, but got '3'
1 | let semana: [7 of Int] = [200, 0, 150]
  |                          `- error: expected '7' elements in inline array literal, but got '3'
2 |
```

Não há `append` nem `remove`. Uma lista que cresce é um `Array`.

## Quanto muda

A medida abaixo criou um milhão de structs com sete números cada, e depois somou tudo. Foi feita em modo release, num computador com Linux (valor do meio de cinco rodadas):

| | Campo `[Int]` | Campo `InlineArray<7, Int>` |
| --- | --- | --- |
| Criar | cerca de 50 a 60 ms | cerca de 10 ms |
| Somar | cerca de 9 ms | cerca de 5 ms |

O ganho grande foi ao **criar**: um milhão de visitas ao heap que não aconteceram. Num aplicativo com cinquenta plantas, você não veria diferença. Em pontos de um gráfico, áudio ou pixels, veria.

O outro lado: copiar um `InlineArray` copia **tudo**, sempre. Ele não tem a [cópia só quando muda](/conceitos/copia-so-quando-muda-em-swift). Com milhares de itens, fica pior do que a lista comum.

## Span: ler sem copiar

Uma função que só lê pode receber a janela, e servir para `Array` e `InlineArray`:

```swift main.swift
func maior(_ valores: Span<Int>) -> Int {
    var maior = valores[0]
    for i in valores.indices where valores[i] > maior { maior = valores[i] }
    return maior
}

let mes = [120, 80, 340, 90]
let semana: [7 of Int] = [200, 0, 150, 0, 200, 0, 100]

print(maior(mes.span), maior(semana.span))
print(maior(mes.span.extracting(0..<2)))
```

```text
340 200
120
```

Nada foi copiado: a função olhou os números onde eles estavam. O `extracting` faz uma janela menor. Diferente da [fatia](/conceitos/fatias-de-colecoes-em-swift), a contagem **recomeça do zero**.

Para alterar os itens por uma janela, existe o `MutableSpan`, pela propriedade `mutableSpan`.

## A janela não foge

É aqui que o `Span` troca um perigo antigo por um erro de compilação. Mudar o dono com a janela aberta não passa:

```swift main.swift
func perigo() {
    var regas = [200, 150]
    let janela = regas.span
    regas.append(300)
    print(janela[0])
}
```

```text
main.swift:4:5: error: overlapping accesses to 'regas', but modification requires exclusive access; consider copying to a local variable [#ExclusivityViolation]
1 | func perigo() {
2 |     var regas = [200, 150]
3 |     let janela = regas.span
  |                  `- note: conflicting access is here
4 |     regas.append(300)
  |     `- error: overlapping accesses to 'regas', but modification requires exclusive access; consider copying to a local variable [#ExclusivityViolation]
5 |     print(janela[0])
6 | }

[#ExclusivityViolation]: <https://docs.swift.org/compiler/documentation/diagnostics/exclusivity-violation>
```

O `append` poderia mudar a lista de lugar, e a janela ficaria olhando para um espaço já devolvido. Pelo mesmo motivo, um `Span` não pode ser guardado em uma propriedade comum nem levado por uma [closure que escapa](/conceitos/closures-que-escapam-em-swift).

Antes dele, a ferramenta era o `withUnsafeBufferPointer`, com “inseguro” no nome por bons motivos: nada impedia de guardar o ponteiro e usá-lo depois.

## Versões

| Tipo | Num aplicativo, a partir de |
| --- | --- |
| `Span` | iOS 12.2 |
| `InlineArray` | iOS 26 |

## Qual usar

| Situação | Use |
| --- | --- |
| Lista comum, que cresce | `Array` |
| Poucos itens, número fixo, criados aos milhares | `InlineArray` |
| Função que só lê memória contígua, em trecho medido | `Span` no parâmetro |
| Pedaço de lista para guardar | `Array(lista[2...4])` |

> [!sim] Meça antes
>
> Troque depois que o [Time Profiler](/conceitos/time-profiler-e-allocations-em-swift) mostrar tempo em reservar memória. Antes disso, `Array` é mais simples e tem todos os métodos.

> [!atencao] Fora do limite ainda derruba
>
> Os colchetes dos dois conferem a posição, como no `Array`. O tamanho fixo ajuda o compilador, mas um índice que vem de uma conta só é conhecido com o programa rodando. Percorra com `indices` e o erro nem tem como acontecer.
