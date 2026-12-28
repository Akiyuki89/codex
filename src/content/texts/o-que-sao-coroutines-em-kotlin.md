> [!definicao]
>
> Uma **coroutine** (corrotina) é um trabalho que consegue **pausar no meio e continuar depois**, sem prender ninguém enquanto espera. Com elas, o programa cuida de várias coisas demoradas ao mesmo tempo, e o código continua com a cara de uma lista de passos.

> [!analogia] O cozinheiro com várias panelas
>
> O arroz leva vinte minutos. O cozinheiro **não fica olhando** a panela. Põe o arroz no fogo, corta a salada, mexe o molho, e volta ao arroz quando ele apita. É **uma pessoa só**, e três pratos avançam. Contratar um cozinheiro para cada panela também funcionaria, e a cozinha não caberia tanta gente.

```animacao
cozinheiro-e-panelas-kt
```

## O problema: esperar parado

Um aplicativo passa boa parte do tempo **esperando**: a internet responder, o disco ler, o GPS achar o satélite. Quem desenha a tela é uma única linha de trabalho, a **thread principal**. Se ela para e espera dois segundos pela internet, durante dois segundos nada se mexe: o botão não afunda, a lista não rola. Depois de alguns segundos assim, o Android oferece **fechar o aplicativo**.

As coroutines resolvem isso: a espera deixa a thread **livre**.

## Pôr no projeto

A linguagem traz a base. O dia a dia está numa biblioteca da própria JetBrains:

```kotlin build.gradle.kts
dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.11.0")
}
```

No Android, use `kotlinx-coroutines-android`, que traz esta e mais a ligação com a tela.

## Duas panelas, um cozinheiro

```kotlin Main.kt
import kotlinx.coroutines.*

fun main() = runBlocking<Unit> {
    launch {
        println("arroz no fogo")
        delay(200)
        println("arroz pronto")
    }
    launch {
        println("molho no fogo")
        delay(100)
        println("molho pronto")
    }
    println("cortando a salada")
}
```

```text
cortando a salada
arroz no fogo
molho no fogo
molho pronto
arroz pronto
```

O `*` no `import` traz tudo daquele pacote, de uma vez.

Leia com calma, porque a ordem é a lição:

- **`launch`** começa uma coroutine e **segue em frente**, sem esperar por ela. Por isso a salada saiu primeiro.
- **`delay(200)`** é uma espera de 200 milésimos de segundo que **não prende** a thread. Aqui ela faz o papel da internet.
- Enquanto o arroz esperava, o molho começou. E, por ser mais rápido, terminou antes.
- **`runBlocking`** é a porta entre o programa comum e as coroutines. Ele [só serve em poucos lugares](/conceitos/runblocking-e-quando-usar-em-kotlin).

Tudo isso aconteceu em **uma** thread.

## Quanto se ganha

```kotlin Main.kt
import kotlin.time.measureTime
import kotlinx.coroutines.*

suspend fun buscarCaes(): Int { delay(1000); return 12 }
suspend fun buscarPasseios(): Int { delay(1000); return 40 }

fun main() = runBlocking {
    val umPorVez = measureTime {
        println(buscarCaes() + buscarPasseios())
    }
    val juntos = measureTime {
        val caes = async { buscarCaes() }
        val passeios = async { buscarPasseios() }
        println(caes.await() + passeios.await())
    }
    println("um por vez: ${umPorVez.inWholeSeconds} s")
    println("juntos: ${juntos.inWholeSeconds} s")
}
```

```text
52
52
um por vez: 2 s
juntos: 1 s
```

O resultado é o mesmo, na metade do tempo. As duas buscas **esperaram juntas**.

> [!nao] Conta pesada não fica mais rápida sozinha
>
> Coroutine ajuda quando o tempo vai embora **esperando**. Se o trabalho é calcular sem parar, como aplicar um filtro numa foto, ninguém está esperando nada. Aí é preciso mandar a conta para outra thread, com um [dispatcher](/conceitos/dispatchers-em-kotlin).

## As palavras que você vai encontrar

| Palavra | O que é |
| --- | --- |
| [`suspend`](/conceitos/funcoes-suspend-em-kotlin) | Marca a função que pode pausar |
| [`launch` e `async`](/conceitos/launch-async-e-await-em-kotlin) | Começam uma coroutine |
| [`CoroutineScope`](/conceitos/coroutinescope-e-contexto-em-kotlin) | Diz até quando ela pode viver |
| [`Dispatcher`](/conceitos/dispatchers-em-kotlin) | Escolhe em que thread ela trabalha |
| [`Flow`](/conceitos/flow-em-kotlin) | Vários valores que chegam com o tempo |

> [!atencao] Antes disso havia o callback
>
> O jeito antigo era: “busque os cães e, quando terminar, chame esta função”. Dentro dela, outra busca, com outra função dentro. Com quatro passos, o código anda para a direita até sumir da tela, e o tratamento de erro se repete em cada nível. Com coroutines, são quatro linhas, uma embaixo da outra, num `try` só.
