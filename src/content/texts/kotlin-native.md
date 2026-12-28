> [!definicao]
>
> O **Kotlin/Native** compila Kotlin direto para **código de máquina**, as instruções que o processador executa. Sai um programa ou uma biblioteca que roda **sozinho**, sem a **JVM**, a máquina virtual Java. É ele que leva o Kotlin ao iPhone.

> [!analogia] A marmita pronta
>
> Cozinhar no trabalho exige fogão, panela e gás **lá**. É a JVM: dá para fazer de tudo, e alguém precisa ter montado a cozinha. A **marmita** já vem pronta: abre e come, em qualquer mesa. Em troca, dá mais trabalho **na véspera**, e uma marmita feita para o micro-ondas não serve no fogareiro.

```animacao
marmita-pronta-kt
```

## Um programa pequeno

O Passeador ganhou uma ferramenta de terminal que mede a distância entre dois pontos do mapa. O `build.gradle.kts`:

```kotlin build.gradle.kts
plugins {
    kotlin("multiplatform") version "2.5.0"
}

kotlin {
    linuxX64 {
        binaries.executable {
            baseName = "passeador"
            entryPoint = "passeador.main"
        }
        compilations["main"].cinterops.create("distancia")
    }
}
```

E o programa:

```kotlin nativeMain/Main.kt
import distancia.Ponto
import distancia.metros
import kotlin.system.exitProcess
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
fun distancia(latA: Double, lonA: Double, latB: Double, lonB: Double): Double = memScoped {
    val a = cValue<Ponto> { lat = latA; lon = lonA }
    val b = cValue<Ponto> { lat = latB; lon = lonB }
    metros(a, b)
}

fun main(args: Array<String>) {
    val numeros = args.mapNotNull(String::toDoubleOrNull)
    if (numeros.size != 4) {
        println("uso: passeador lat1 lon1 lat2 lon2")
        exitProcess(2)
    }
    val (latA, lonA, latB, lonB) = numeros
    println("${distancia(latA, lonA, latB, lonB).toInt()} metros")
}
```

```bash Terminal
./gradlew linkReleaseExecutableLinuxX64
./build/bin/linuxX64/releaseExecutable/passeador.kexe -23.5614 -46.6559 -23.5600 -46.6540
```

```text
248 metros
```

O `.kexe` é um executável comum. Copie-o para outro Linux com o mesmo tipo de processador, e ele roda.

## A conta está em C

A função `metros` do exemplo não é Kotlin. Um arquivo `.def` diz ao compilador o que há do lado de lá. Normalmente ele aponta para uma biblioteca instalada. Aqui, traz o C dentro dele:

```c nativeInterop/cinterop/distancia.def
#include <math.h>

typedef struct { double lat; double lon; } Ponto;

static double metros(Ponto a, Ponto b) {
    const double rad = 3.14159265358979 / 180.0, raio = 6371000.0;
    double x = (b.lon - a.lon) * rad * cos((a.lat + b.lat) / 2 * rad);
    double y = (b.lat - a.lat) * rad;
    return sqrt(x * x + y * y) * raio;
}
```

A ferramenta **cinterop** lê isso e cria as declarações em Kotlin: o `Ponto` e a `metros`, com os tipos certos.

- **`cValue<Ponto> { }`** monta a estrutura no formato do C.
- **`memScoped { }`** marca um trecho em que a memória reservada para o C é **devolvida** ao sair. O coletor de lixo do Kotlin cuida dos objetos do Kotlin, e não dos do C.
- **`@OptIn(ExperimentalForeignApi::class)`** reconhece que essa parte ainda pode mudar.

Do mesmo jeito, sem escrever `.def` nenhum, há os do sistema: `platform.posix` no Linux e no Mac, `platform.UIKit` e `platform.Foundation` no iPhone.

## Quanto muda

O programa do [recibo](/conceitos/kotlin-multiplatform), compilado dos dois jeitos. Medimos numa máquina Linux, com o Java 25, rodando 20 vezes cada um e ficando com a mediana:

| | Nativo | Na JVM |
| --- | --- | --- |
| Do começo ao fim | 1,6 ms | 93 ms |
| Memória no pico | 4,5 MB | 57 MB |
| Arquivo | 0,7 MB | Alguns KB, **mais** o Java instalado |

A diferença é a **partida**. A JVM precisa acordar, carregar classes e só então começar. Num comando que dura um instante, isso é quase tudo. Num **servidor**, que fica ligado por semanas, a JVM costuma ganhar: ela observa o programa e recompila os trechos mais usados enquanto roda.

## O que tem de diferente

- **Bibliotecas**: só as feitas para vários alvos. Nada de `java.*`.
- **Memória**: há um coletor de lixo, que trabalha ao mesmo tempo que o programa, com pausas curtas.
- **Threads**: `Dispatchers.Default` e as coroutines funcionam como você conhece. Artigos antigos falam em “congelar” objetos com `freeze()`. Isso **acabou**.
- **Reflexão**: quase nada. Bibliotecas que inspecionam classes em tempo de execução não servem.
- **Compilar**: bem mais lento, principalmente a versão *release*, que otimiza. No dia a dia, use a *debug*.

## Onde compilar

| Para | Precisa de |
| --- | --- |
| Linux e Windows | Qualquer computador de 64 bits com processador x86 |
| iPhone e Mac, o programa final | Um Mac com processador da Apple |
| iPhone e Mac, só conferir os tipos | Qualquer um, se não houver cinterop |

Na primeira vez, o Gradle baixa o compilador e as ferramentas de cada sistema. Aqui, ocuparam 1,8 GB. No servidor de testes, guarde a pasta `~/.konan` entre uma execução e outra.

> [!nao] Nativo para ficar “mais rápido”
>
> Trocar um servidor da JVM por nativo pode deixá-lo **mais lento** em trabalho contínuo. O ganho está em abrir rápido, gastar pouca memória e não exigir Java. Meça o seu caso antes de trocar.

> [!atencao] Onde ele cabe bem
>
> Ferramenta de terminal, extensão de outro programa, função que acorda e dorme, aparelho pequeno com Linux. E, claro, o iPhone. Para o Android, continue no caminho normal: lá, o Kotlin da JVM é o de casa.
