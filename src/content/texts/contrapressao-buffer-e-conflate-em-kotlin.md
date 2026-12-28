> [!definicao]
>
> **Contrapressão** (*backpressure*) é o que acontece quando quem produz é **mais rápido** que quem consome. Há três respostas possíveis: **fazer esperar**, **guardar** ou **descartar**.

> [!analogia] A pia que enche
>
> A torneira despeja mais do que o ralo leva. Você pode **fechar um pouco a torneira**: ninguém perde água, e tudo fica mais lento. Pode usar uma **pia maior**: ganha tempo, até ela encher. Ou deixar **transbordar**: água nova entra, água velha vai para o chão. As três são certas, dependendo do que é a água.

```animacao
pia-que-enche-kt
```

## O comum: um espera o outro

```kotlin Fonte.kt
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow

fun leituras(): Flow<Int> = flow {
    for (n in 1..5) {
        delay(100)
        emit(n)
    }
}

suspend fun desenhar(n: Int) {
    delay(240)
    println("desenhei $n")
}
```

```kotlin Main.kt
import kotlin.time.measureTime
import kotlinx.coroutines.flow.buffer
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val emFila = measureTime { leituras().collect { desenhar(it) } }
    val comBuffer = measureTime { leituras().buffer().collect { desenhar(it) } }
    println("em fila: ${emFila.inWholeMilliseconds / 100 * 100} ms")
    println("com buffer foi mais rápido: ${comBuffer < emFila}")
}
```

```text
desenhei 1
desenhei 2
desenhei 3
desenhei 4
desenhei 5
desenhei 1
desenhei 2
desenhei 3
desenhei 4
desenhei 5
em fila: 1700 ms
com buffer foi mais rápido: true
```

No primeiro, cada leitura custa 100 + 240: o sensor **fica parado** enquanto se desenha. É seguro, e nada se perde.

Com **`buffer()`**, o sensor continua lendo enquanto a tela desenha. As leituras prontas aguardam numa fila de 64 lugares. Encheu, ele volta a esperar.

## conflate: só o mais novo

```kotlin Main.kt
import kotlinx.coroutines.flow.conflate
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    leituras().conflate().collect { desenhar(it) }
}
```

```text
desenhei 1
desenhei 3
desenhei 5
```

Enquanto a tela desenhava o 1, chegaram outros. **`conflate`** guardou só o último e jogou fora os do meio. Para a posição de um cão no mapa, é perfeito: ninguém quer ver onde ele **estava**.

## collectLatest: largue e recomece

```kotlin Main.kt
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val busca = flow {
        emit("r"); delay(50)
        emit("re"); delay(50)
        emit("rex")
    }
    busca.collectLatest { texto ->
        println("buscando $texto")
        delay(200)
        println("resultado de $texto")
    }
}
```

```text
buscando r
buscando re
buscando rex
resultado de rex
```

Chegou um valor novo? O trabalho do anterior é **cancelado** no meio. Só “rex” foi até o fim. O `conflate` termina o que começou. O `collectLatest`, não.

## Escolha

| Pode perder valores? | Quer | Use |
| --- | --- | --- |
| Não | O mais seguro | Nada, o padrão |
| Não | Mais velocidade | `buffer()` |
| Sim | Terminar cada um, pulando os do meio | `conflate()` |
| Sim | Só o último importa, até no meio | `collectLatest { }` |

Pagamento, mensagem e etapa de sincronização **não** se perdem. Posição, progresso e texto de busca, sim.

## Os extremos da fila

`buffer(capacity = 10, onBufferOverflow = BufferOverflow.DROP_OLDEST)` diz o tamanho **e** o que fazer quando enche:

- `SUSPEND`: o produtor espera. É o padrão.
- `DROP_OLDEST`: joga fora o mais velho.
- `DROP_LATEST`: joga fora o que acabou de chegar.

> [!nao] Buffer sem limite
>
> `buffer(Channel.UNLIMITED)` só adia o problema. Se a produção é sempre maior que o consumo, a fila cresce até a memória acabar, e o erro aparece longe da causa.

> [!atencao] O StateFlow já faz conflate
>
> Ele guarda só o valor de agora, então pular os do meio é da natureza dele. Pôr `conflate()` num `StateFlow` não teria efeito, e o compilador nem deixa. Pelo mesmo motivo, não use `StateFlow` para uma sequência em que **cada** item conta.
