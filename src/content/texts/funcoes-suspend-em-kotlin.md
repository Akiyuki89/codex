> [!definicao]
>
> **`suspend`** antes de `fun` diz: “esta função pode **pausar** no meio”. Quando ela pausa, a thread fica livre. Quando o que faltava chega, ela continua **da mesma linha**, com as mesmas variáveis.

> [!analogia] O marcador no livro
>
> Você está lendo e o telefone toca. Põe o **marcador** na página, fecha o livro e atende. Uma hora depois, abre no marcador e continua da mesma frase. Ninguém recomeça do capítulo 1. E, enquanto o livro estava fechado, a poltrona pôde ser usada por outra pessoa.

```animacao
marcador-no-livro-kt
```

## Escrever e chamar

```kotlin Main.kt
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking

suspend fun buscarTutor(cao: String): String {
    delay(100)
    return if (cao == "Rex") "Ana" else "Beto"
}

suspend fun buscarTelefone(tutor: String): String {
    delay(100)
    return "telefone de $tutor"
}

fun main() = runBlocking {
    val tutor = buscarTutor("Rex")
    val telefone = buscarTelefone(tutor)
    println(telefone)
}
```

```text
telefone de Ana
```

Sem função dentro de função e sem “quando terminar, faça”. A segunda linha **precisa** da resposta da primeira, e espera por ela.

## De onde se pode chamar

```kotlin Main.kt
import kotlinx.coroutines.delay

suspend fun buscarTutor(): String {
    delay(100)
    return "Ana"
}

fun aoTocarNoBotao() {
    println(buscarTutor())
}
```

```text
Main.kt:9:13: error: suspend function 'suspend fun buscarTutor(): String' can only be called from a coroutine or another suspend function.
    println(buscarTutor())
            ^^^^^^^^^^^
```

É o erro mais comum de quem começa. Uma função comum não sabe pausar, então não pode chamar quem pausa. Há duas saídas:

- marcar a sua função com `suspend` também, e deixar a decisão para quem chama;
- começar uma coroutine ali, com [launch](/conceitos/launch-async-e-await-em-kotlin), se houver um [escopo](/conceitos/coroutinescope-e-contexto-em-kotlin).

## O que a palavra não faz

> [!nao] suspend não manda para outra thread
>
> Esta função trava a tela do mesmo jeito: `suspend fun ler() = arquivo.readText()`. Ela tem a palavra, e **não pausa** em lugar nenhum. O compilador não reclama. Quem escolhe a thread é o [dispatcher](/conceitos/dispatchers-em-kotlin).

> [!nao] suspend não faz em paralelo
>
> Duas chamadas, uma embaixo da outra, rodam **em sequência**. Para esperar as duas juntas, use [async](/conceitos/launch-async-e-await-em-kotlin).

## O combinado: segura para a tela

O Android tem uma regra de boa vizinhança: toda função `suspend` deve ser **segura para a thread principal** (*main-safe*). Quem chama não precisa saber se há disco ou rede lá dentro. A própria função se vira:

```kotlin Main.kt
import kotlin.io.path.createTempFile
import kotlin.io.path.readText
import kotlin.io.path.writeText
import java.nio.file.Path
import kotlinx.coroutines.*

suspend fun lerRota(arquivo: Path): String = withContext(Dispatchers.IO) {
    arquivo.readText()
}

fun main() = runBlocking {
    val arquivo = createTempFile()
    arquivo.writeText("Praça, Parque, Lago")
    println(lerRota(arquivo))
}
```

```text
Praça, Parque, Lago
```

## Por dentro

O compilador transforma a função numa **máquina de etapas**. Cada chamada que pode pausar vira uma fronteira:

**Uma função, três etapas**

```fluxo
etapa 0 | pede o tutor e pausa
etapa 1 | recebe o tutor, pede o telefone e pausa
etapa 2 | recebe o telefone e devolve
```

E ele acrescenta um parâmetro escondido, a **`Continuation`**: o marcador do livro. Nela ficam o número da etapa e as variáveis. Ao pausar, a função **termina de verdade** e devolve a thread. Para continuar, alguém chama a mesma função de novo, com o marcador na mão, e ela pula para a etapa certa.

É por isso que uma função comum não consegue chamá-la: não teria o que pôr no parâmetro escondido.

## Transformar um callback em suspend

Bibliotecas antigas avisam por callback. `suspendCancellableCoroutine` faz a ponte:

```kotlin Main.kt
import kotlin.concurrent.thread
import kotlin.coroutines.resume
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.suspendCancellableCoroutine

fun localizarAntigo(aoAchar: (String) -> Unit): Thread = thread {
    Thread.sleep(50)
    aoAchar("Parque")
}

suspend fun localizar(): String = suspendCancellableCoroutine { marcador ->
    val busca = localizarAntigo { lugar -> marcador.resume(lugar) }
    marcador.invokeOnCancellation { busca.interrupt() }
}

fun main() = runBlocking {
    println("Rex está no ${localizar()}")
}
```

```text
Rex está no Parque
```

O bloco recebe o marcador. Quando a resposta chega, `resume` continua a coroutine com ela. `invokeOnCancellation` desliga a busca se ninguém mais quiser o resultado. Para **vários** valores, em vez de um, existe o [callbackFlow](/conceitos/callbackflow-em-kotlin).

> [!atencao] Procure antes de escrever a ponte
>
> Room, Retrofit, DataStore e quase tudo do Android moderno já têm funções `suspend` prontas. A ponte é para aquela biblioteca que ninguém atualiza.
