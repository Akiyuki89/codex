> [!definicao]
>
> **Alocar** é reservar um pedaço da memória para um objeto novo. Em Kotlin, você quase nunca pensa nisso, e nunca precisa devolver: o **coletor de lixo** (*garbage collector*, ou **GC**) recolhe sozinho o que ninguém usa mais. Só que recolher também gasta processador. Quando há lixo demais, a conta aparece na tela.

> [!analogia] Os copos descartáveis da festa
>
> Na festa, cada gole usa um copo **novo**. Pegar um copo é instantâneo, e ninguém reclama. Mas a lixeira enche a cada dez minutos, e alguém **para** de servir para trocar o saco. Com copos de verdade, a festa anda sem interrupção. Num café da manhã para dois, tanto faz: a lixeira nem chega à metade.

```animacao
copos-descartaveis-kt
```

## Quantos bytes tem uma linha

Contamos os bytes reservados por algumas linhas comuns, sobre uma lista de 100 passeios:

```kotlin Alocar.kt
bytesDe("filter, map e sum") { passeios.filter { it.feito }.map { it.minutos }.sum() }
bytesDe("a mesma conta com asSequence") { passeios.asSequence().filter { it.feito }.map { it.minutos }.sum() }
bytesDe("sumOf, uma passada") { passeios.sumOf { if (it.feito) it.minutos else 0 } }
```

A `bytesDe` é nossa: lê o contador da máquina virtual antes e depois de repetir o bloco, e tira a média.

| A linha | Bytes por vez |
| --- | --- |
| `filter`, `map` e `sum` | 1.952 |
| O mesmo com `asSequence()` | 80 |
| `sumOf`, numa passada | 16 |
| `List<Int>` com 1.000 minutos | 20.040 |
| `IntArray` com 1.000 minutos | 4.016 |
| Juntar 100 textos com `+=` | 38.744 |
| Juntar com `buildString` | 3.136 |

Medimos na máquina virtual de um computador com Linux, com o código já aquecido. No Android a máquina virtual é outra, a **ART**, e os números mudam. A **ordem** entre eles é o que interessa.

## De onde vêm

**Listas do meio do caminho.** `filter` cria uma lista, `map` cria outra, e as duas vão para o lixo quando `sum` termina. Uma [sequência](/conceitos/sequences-em-kotlin) passa um item por vez e dispensa as duas.

**Números na caixa.** `List<Int>` não guarda números. Guarda **endereços** de objetos, cada um com um número dentro. Isso se chama *boxing*, pôr na caixa. Um [`IntArray`](/conceitos/arrays-em-kotlin) guarda os números mesmo, lado a lado:

```kotlin Conta.kt
fun main() {
    val quantos = 1_000
    println("IntArray: ${16 + quantos * 4} bytes")
    println("List<Int>: até ${24 + 16 + quantos * 4 + quantos * 16} bytes")
}
```

```text
IntArray: 4016 bytes
List<Int>: até 20040 bytes
```

É a mesma conta da tabela. São 4 bytes por número no `IntArray`. Na lista são 4 do endereço e 16 da caixa, mais os cabeçalhos dos objetos.

**Texto somado.** Um `String` nunca muda. Então `s += "x"` cria um texto **novo**, com tudo o que já havia copiado. Em cem voltas, são cem textos, cada um maior que o anterior.

**Lambda que carrega algo.** Uma que usa uma variável de fora costuma virar um objeto a cada vez. As funções [`inline`](/conceitos/inline-e-reified-em-kotlin), como `filter`, `let` e `forEach`, escapam disso.

## O que o coletor faz hoje

No Android, ele evoluiu muito, e conselhos antigos perderam a força:

- **É concorrente.** Desde o Android 8, faz quase tudo **ao mesmo tempo** que o seu código. Resta uma pausa curta, que não cresce com a memória.
- **É por gerações.** Do Android 10 em diante, olha primeiro os objetos **novos**. A maioria morre logo, e recolher os que mal nasceram é muito barato.

Então criar um objeto num clique não é problema. Crie à vontade. O que ainda atrapalha é a **enxurrada**: milhares por segundo, no meio de uma rolagem. O coletor passa a rodar sem parar e disputa o processador com o [quadro](/conceitos/os-16-milissegundos-de-cada-quadro-em-kotlin).

**Onde vale a pena olhar**

```fluxo
Está num desenho, numa medida ou numa animação?
O Profiler mostra o coletor rodando nessa hora?
Descubra qual classe mais aparece
Troque só essa e meça de novo
```

No [Profiler](/conceitos/android-studio-profiler), a tarefa que acompanha as alocações diz qual classe foi criada, quantas vezes e por qual função.

## No desenho, crie uma vez

O caso mais comum do Android é este. O bloco de `Canvas` roda **a cada quadro** de uma animação:

```kotlin Trilha.kt
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke

@Composable
fun Trilha(pontos: List<Offset>) {
    Spacer(
        Modifier.fillMaxSize().drawWithCache {
            val caminho = Path().apply {
                pontos.forEachIndexed { i, p -> if (i == 0) moveTo(p.x, p.y) else lineTo(p.x, p.y) }
            }
            val traco = Stroke(width = 8f)
            onDrawBehind { drawPath(caminho, Color.Blue, style = traco) }
        },
    )
}
```

O **`drawWithCache`** separa os dois momentos. O que está fora de `onDrawBehind` é criado quando o **tamanho** muda. O que está dentro roda sempre, e aqui não cria nada.

> [!nao] Reaproveitar objetos à mão
>
> Guardar objetos usados numa piscina, para não criar outros, já foi conselho comum. Hoje quase sempre atrapalha: eles envelhecem, saem da geração barata e carregam restos do uso anterior. Fica para coisas **caras** de verdade, como um `Bitmap` grande.

> [!atencao] `System.gc()`
>
> Chamá-lo não conserta nada. É um pedido, que pode vir na pior hora e custar mais que o lixo que recolhe. Se a memória só cai com ele, há um [vazamento](/conceitos/vazamentos-com-leakcanary-em-kotlin) ou um cache sem limite.
