> [!definicao]
>
> Medir desempenho é rodar o aplicativo **nas condições de quem usa**: a versão final (**release**), num aparelho **comum ou fraco**, várias vezes. Um número tirado da versão de depuração, no celular novo do desenvolvedor, uma vez só, não diz nada, nem para o bem nem para o mal.

> [!analogia] O guarda-chuva no temporal
>
> Todo guarda-chuva funciona **dentro da loja**. Para saber se presta, abra na **rua**, com **vento** e chuva de lado. E não uma vez: uma rajada fraca aprova qualquer um. Quem testa dez vezes, no pior dia, sabe o que está comprando. Quem testa na loja só sabe que ele abre.

```animacao
guarda-chuva-no-temporal-kt
```

## Por que a versão de depuração engana

A versão **debug** é feita para ser inspecionada. Para isso, o Android desliga várias otimizações, e o Compose roda com verificações a mais. Ela não tem o [R8](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin), que enxuga o código, nem o [Baseline Profile](/conceitos/baseline-profiles-em-kotlin), que o prepara antes. Uma lista que soluça em debug pode estar lisa na loja, e você passaria a tarde consertando o que não quebrou.

O bom meio-termo é uma versão **igual à final**, mas assinada com a chave de depuração, para instalar pelo cabo:

```kotlin app/build.gradle.kts
android {
    buildTypes {
        release {
            optimization {
                enable = true
            }
        }
        create("medicao") {
            initWith(getByName("release"))
            signingConfig = signingConfigs.getByName("debug")
            matchingFallbacks += "release"
        }
    }
}
```

`matchingFallbacks` diz o que usar dos outros módulos, que não têm o tipo `medicao`.

As ferramentas de medir precisam de licença para olhar dentro dela. É a marca **`profileable`**, no manifesto:

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application>
        <profileable android:shell="true" />
    </application>
</manifest>
```

Ela deixa **medir** sem ligar o modo de depuração. São coisas diferentes: `debuggable` abre tudo e pesa. `profileable` só permite observar.

## Uma medida não é medida

Este programa faz a mesma conta 3.000 vezes: o resumo de minutos por cão.

```kotlin Aquecer.kt
import kotlin.time.measureTime

class Passeio(val cao: String, val inicio: Int, val minutos: Int)

fun resumo(passeios: List<Passeio>): String =
    passeios.filter { it.minutos >= 20 }
        .groupBy { it.cao }
        .map { (cao, dele) -> "$cao: ${dele.sumOf { it.minutos }} min" }
        .sorted()
        .joinToString("\n")

fun main() {
    val passeios = List(2_000) { Passeio("cão ${it % 50}", it, 10 + it % 60) }
    val tempos = List(3_000) { measureTime { resumo(passeios) }.inWholeMicroseconds }

    println("1ª vez: ${tempos.first()} µs")
    println("mediana das 100 primeiras: ${tempos.take(100).sorted()[50]} µs")
    println("mediana das 100 últimas: ${tempos.takeLast(100).sorted()[50]} µs")
    println("a pior das últimas 1000: ${tempos.takeLast(1000).max()} µs")
}
```

Rodamos três vezes, na JVM de um computador com Linux. Num celular os números são outros, e o **formato** é o mesmo:

| | 1ª rodada | 2ª | 3ª |
| --- | --- | --- | --- |
| Primeira vez | 21.415 µs | 26.160 µs | 22.712 µs |
| Mediana das 100 primeiras | 128 µs | 128 µs | 104 µs |
| Mediana das 100 últimas | 25 µs | 24 µs | 22 µs |
| A pior das últimas mil | 909 µs | 1.073 µs | 919 µs |

A mesma conta custou de 22 a 26.160 microssegundos. Qual é “o” tempo dela? Depende da pergunta:

- **A primeira** é cara porque o código ainda está sendo carregado. É a que importa ao **abrir** o aplicativo.
- **As últimas** já foram compiladas pela máquina virtual. São as que importam numa **rolagem** longa.
- **A pior** apareceu com tudo aquecido. Alguém dividiu o processador, ou o [coletor de lixo](/conceitos/alocacoes-e-coletor-de-lixo-em-kotlin) passou. É ela que vira soluço.

## Mediana e percentis

A **média** se deixa levar por um valor absurdo. Prefira duas outras contas. A **mediana** (P50) é o valor do meio: metade foi melhor, metade foi pior. O **P90** é o valor que só um em cada dez passa.

```kotlin Percentil.kt
import kotlin.math.ceil

fun List<Double>.percentil(p: Int): Double = sorted()[(ceil(size * p / 100.0).toInt() - 1).coerceAtLeast(0)]

fun main() {
    val antes = listOf(9.0, 8.0, 9.5, 8.5, 9.0, 8.0, 61.0, 9.0, 8.5, 34.0)
    val depois = listOf(11.0, 10.5, 11.5, 11.0, 10.0, 11.0, 12.0, 11.5, 10.5, 12.5)

    for ((nome, quadros) in listOf("antes" to antes, "depois" to depois)) {
        println("%-7s média %4.1f  P50 %4.1f  P90 %4.1f".format(nome, quadros.average(), quadros.percentil(50), quadros.percentil(90)))
    }
}
```

```text
antes   média 16,5  P50  9,0  P90 34,0
depois  média 11,2  P50 11,0  P90 12,0
```

Olhando só o P50, a mudança **piorou**: de 9 para 11. Mas o P90 caiu de 34 para 12, abaixo do prazo de um [quadro](/conceitos/os-16-milissegundos-de-cada-quadro-em-kotlin). Os dois soluços sumiram, e é isso que a pessoa sente.

## O aparelho certo

| Condição | Por quê |
| --- | --- |
| Aparelho físico, não emulador | O emulador usa o processador do seu computador |
| Do nível do seu público | O Play Console mostra quais modelos usam o seu aplicativo |
| Bateria acima da metade, fora do modo de economia | Com pouca bateria, o processador anda devagar |
| Frio | Quente, ele também reduz a velocidade |
| Com dados de verdade | Uma agenda com três passeios nunca engasga |

Não tem um aparelho fraco? Um modelo de entrada de três anos atrás, comprado usado, costuma ser a melhor ferramenta de desempenho do time.

## A ordem de trabalho

**Antes de mexer**

```fluxo
Escolha uma situação: abrir a agenda, rolar o histórico
Meça dez vezes e anote P50 e P90
Forme uma suspeita com o Profiler
Mude uma coisa só
Meça igual e compare
```

Se não melhorou, **desfaça**. Código de desempenho é mais difícil de ler, e só vale quando o número prova.

> [!nao] Otimizar pelo palpite
>
> “Esse `map` deve ser lento” quase sempre erra o alvo. O gargalo costuma ser uma leitura de disco esquecida ou uma imagem gigante. Primeiro o número, depois a opinião.

> [!atencao] Escreva a condição junto do número
>
> “320 ms” não quer dizer nada daqui a três meses. Anote **onde** e **como**: abertura a frio, versão 2.4, nome do aparelho, mediana de dez. Sem isso, ninguém consegue repetir nem comparar.
